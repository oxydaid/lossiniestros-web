import { defineStore } from 'pinia';
import { ref } from 'vue';
import { api } from '@/services/api';

export const useAuthStore = defineStore('auth', () => {
  const authenticated = ref(false);
  const checked = ref(false);
  const storageMode = ref<{ database: string; blob: string } | null>(null);

  async function checkSession(force = false): Promise<boolean> {
    if (checked.value && !force) return authenticated.value;
    try {
      const res = await api.getSession();
      authenticated.value = res.authenticated;
      storageMode.value = res.storageMode ?? null;
    } catch {
      authenticated.value = false;
    } finally {
      checked.value = true;
    }
    return authenticated.value;
  }

  async function login(password: string): Promise<void> {
    await api.login(password);
    authenticated.value = true;
    checked.value = true;
    await checkSession(true);
  }

  async function logout(): Promise<void> {
    await api.logout();
    authenticated.value = false;
  }

  return {
    authenticated,
    checked,
    storageMode,
    checkSession,
    login,
    logout,
  };
});
