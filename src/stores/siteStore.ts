import { defineStore } from 'pinia';
import { ref } from 'vue';
import { DEFAULT_MEMBERS, DEFAULT_SITE_CONTENT } from '@/data/defaultContent';
import { api } from '@/services/api';
import type { Member, SiteContent } from '@/types/content';

const MUTATION_KEY = 'lst_last_mutation_ts';
const MUTATION_BYPASS_MS = 10 * 60 * 1000; // 10 minutes (covers 5-min Edge CDN TTL for admin preview)

export const useSiteStore = defineStore('site', () => {
  const content = ref<SiteContent>(structuredClone(DEFAULT_SITE_CONTENT));
  const highCommand = ref<Member[]>(DEFAULT_MEMBERS.filter((m) => m.is_high_command).slice(0, 4));
  const loaded = ref(false);
  const loading = ref(false);
  const contentFresh = ref(false);
  const joinModalOpen = ref(false);

  let inFlight: Promise<void> | null = null;

  function markMutated() {
    if (typeof window === 'undefined') return;
    try {
      sessionStorage.setItem(MUTATION_KEY, String(Date.now()));
    } catch {
      // Ignore storage quota errors
    }
  }

  function hasRecentMutation(): boolean {
    if (typeof window === 'undefined') return false;
    try {
      const ts = Number(sessionStorage.getItem(MUTATION_KEY) ?? 0);
      return ts > 0 && Date.now() - ts < MUTATION_BYPASS_MS;
    } catch {
      return false;
    }
  }

  async function fetchHomeData(force = false): Promise<void> {
    if (loaded.value && !force) return;
    if (inFlight && !force) return inFlight;

    loading.value = true;
    inFlight = (async () => {
      try {
        const fresh = force || hasRecentMutation();
        const data = await api.getBootstrap(fresh);
        // Bootstrap masks private fields, so it must never replace what the admin loaded: saving would erase them.
        if (!contentFresh.value) content.value = data.content;
        highCommand.value = data.highCommand;
        loaded.value = true;
      } catch (err) {
        console.warn('[siteStore] Using default content fallback:', err);
      } finally {
        loading.value = false;
        inFlight = null;
      }
    })();

    return inFlight;
  }

  async function loadFreshContent(force = false): Promise<void> {
    if (contentFresh.value && !force) return;
    content.value = await api.getContent(true);
    contentFresh.value = true;
    loaded.value = true;
  }

  async function saveContent(updated: SiteContent): Promise<SiteContent> {
    const saved = await api.updateContent(updated);
    content.value = saved;
    loaded.value = true;
    contentFresh.value = true;
    markMutated();
    return saved;
  }

  function syncHighCommandFromList(allMembers: Member[]) {
    highCommand.value = [...allMembers]
      .filter((m) => m.is_high_command)
      .sort((a, b) => a.display_order - b.display_order || a.id - b.id)
      .slice(0, 4);
  }

  async function refreshHighCommand() {
    try {
      const res = await api.getMembers({
        highCommand: true,
        includeDivisions: false,
        fresh: true,
        limit: 4,
        page: 1,
      });
      highCommand.value = res.items;
    } catch (err) {
      console.warn('[siteStore] Failed to refresh high command:', err);
    }
  }

  function openJoinModal() {
    joinModalOpen.value = true;
  }

  function closeJoinModal() {
    joinModalOpen.value = false;
  }

  return {
    content,
    highCommand,
    loaded,
    loading,
    contentFresh,
    loadFreshContent,
    joinModalOpen,
    markMutated,
    hasRecentMutation,
    fetchHomeData,
    saveContent,
    syncHighCommandFromList,
    refreshHighCommand,
    openJoinModal,
    closeJoinModal,
  };
});
