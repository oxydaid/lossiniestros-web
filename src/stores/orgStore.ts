import { defineStore } from 'pinia';
import { ref } from 'vue';
import { api } from '@/services/api';
import type { DivisionItem, RankItem } from '@/types/content';

export const useOrgStore = defineStore('org', () => {
  const divisions = ref<DivisionItem[]>([]);
  const ranks = ref<RankItem[]>([]);
  const loaded = ref(false);
  const loading = ref(false);

  let inFlight: Promise<void> | null = null;

  async function ensureLoaded(force = false): Promise<void> {
    if (loaded.value && !force) return;
    if (inFlight && !force) return inFlight;

    loading.value = true;
    inFlight = (async () => {
      try {
        const [dRes, rRes] = await Promise.all([api.getDivisions(true), api.getRanks(true)]);
        divisions.value = dRes.items;
        ranks.value = rRes.items;
        loaded.value = true;
      } finally {
        loading.value = false;
        inFlight = null;
      }
    })();

    return inFlight;
  }

  function upsertDivision(item: DivisionItem) {
    const exists = divisions.value.some((d) => d.id === item.id);
    const next = exists
      ? divisions.value.map((d) => (d.id === item.id ? item : d))
      : [...divisions.value, item];
    divisions.value = next.sort((a, b) => a.display_order - b.display_order || a.id - b.id);
  }

  function removeDivision(id: number) {
    divisions.value = divisions.value.filter((d) => d.id !== id);
  }

  function upsertRank(item: RankItem) {
    const exists = ranks.value.some((r) => r.id === item.id);
    const next = exists
      ? ranks.value.map((r) => (r.id === item.id ? item : r))
      : [...ranks.value, item];
    ranks.value = next.sort((a, b) => a.hierarchy_level - b.hierarchy_level || a.id - b.id);
  }

  function removeRank(id: number) {
    ranks.value = ranks.value.filter((r) => r.id !== id);
  }

  return {
    divisions,
    ranks,
    loaded,
    loading,
    ensureLoaded,
    upsertDivision,
    removeDivision,
    upsertRank,
    removeRank,
  };
});
