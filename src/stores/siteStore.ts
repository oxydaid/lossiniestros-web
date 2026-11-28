import { defineStore } from 'pinia';
import { ref } from 'vue';
import { DEFAULT_MEMBERS, DEFAULT_SITE_CONTENT } from '@/data/defaultContent';
import { api } from '@/services/api';
import type { Member, SiteContent } from '@/types/content';

export const useSiteStore = defineStore('site', () => {
  const content = ref<SiteContent>(structuredClone(DEFAULT_SITE_CONTENT));
  const highCommand = ref<Member[]>(DEFAULT_MEMBERS.filter((m) => m.is_high_command).slice(0, 4));
  const loaded = ref(false);
  const loading = ref(false);
  const joinModalOpen = ref(false);

  async function fetchHomeData(force = false) {
    if (loaded.value && !force) return;
    loading.value = true;
    try {
      const [fetchedContent, hcResult] = await Promise.all([
        api.getContent(),
        api.getMembers({ highCommand: true, limit: 4, page: 1 }),
      ]);
      content.value = fetchedContent;
      highCommand.value = hcResult.items;
      loaded.value = true;
    } catch (err) {
      console.warn('[siteStore] Using default content fallback:', err);
    } finally {
      loading.value = false;
    }
  }

  async function saveContent(updated: SiteContent): Promise<SiteContent> {
    const saved = await api.updateContent(updated);
    content.value = saved;
    loaded.value = true;
    return saved;
  }

  async function refreshHighCommand() {
    try {
      const res = await api.getMembers({ highCommand: true, limit: 4, page: 1 });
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
    joinModalOpen,
    fetchHomeData,
    saveContent,
    refreshHighCommand,
    openJoinModal,
    closeJoinModal,
  };
});
