import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '@/views/HomeView.vue';
import { useAuthStore } from '@/stores/authStore';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/members',
      name: 'members',
      component: () => import('@/views/MembersView.vue'),
    },
    {
      path: '/structure',
      name: 'structure',
      component: () => import('@/views/StructureView.vue'),
    },
    {
      path: '/gallery',
      name: 'gallery',
      component: () => import('@/views/GalleryView.vue'),
    },
    {
      path: '/ssrp',
      name: 'ssrp',
      component: () => import('@/views/SsrpListView.vue'),
    },
    {
      path: '/ssrp/:id(\\d+)',
      name: 'ssrp-story',
      component: () => import('@/views/SsrpStoryView.vue'),
    },
    {
      path: '/rules',
      name: 'rules',
      component: () => import('@/views/RulesView.vue'),
    },
    {
      path: '/admin/login',
      name: 'admin-login',
      component: () => import('@/views/AdminLoginView.vue'),
    },
    {
      path: '/admin',
      component: () => import('@/views/AdminDashboardView.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: 'admin',
          redirect: '/admin/content',
        },
        {
          path: 'content',
          name: 'admin-content',
          component: () => import('@/components/admin/ContentEditorTab.vue'),
          meta: { title: 'Konten & Gambar' },
        },
        {
          path: 'members',
          name: 'admin-members',
          component: () => import('@/components/admin/MembersCrudTab.vue'),
          meta: { title: 'Manajemen Anggota' },
        },
        {
          path: 'organization',
          name: 'admin-organization',
          component: () => import('@/components/admin/DivisionsRanksCrudTab.vue'),
          meta: { title: 'Divisi & Jabatan' },
        },
        {
          path: 'gallery',
          name: 'admin-gallery',
          component: () => import('@/components/admin/GalleryCrudTab.vue'),
          meta: { title: 'Galeri Foto' },
        },
        {
          path: 'ssrp',
          name: 'admin-ssrp',
          component: () => import('@/components/admin/SsrpCrudTab.vue'),
          meta: { title: 'Cerita SSRP' },
        },
        {
          path: 'recruitment',
          name: 'admin-recruitment',
          component: () => import('@/components/admin/RecruitmentCrudTab.vue'),
          meta: { title: 'Pelamar Rekrutmen' },
        },
        {
          path: 'seo',
          name: 'admin-seo',
          component: () => import('@/components/admin/SeoSettingsTab.vue'),
          meta: { title: 'SEO & Open Graph' },
        },
        {
          path: 'backup',
          name: 'admin-backup',
          component: () => import('@/components/admin/BackupRestoreTab.vue'),
          meta: { title: 'Backup & Migrasi' },
        },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition;
    if (to.hash) {
      return {
        el: to.hash,
        behavior: 'smooth',
        top: 90,
      };
    }
    return { top: 0 };
  },
});

router.beforeEach(async (to) => {
  if (to.matched.some((record) => record.meta.requiresAuth)) {
    const auth = useAuthStore();
    const ok = await auth.checkSession();
    if (!ok) {
      return { name: 'admin-login', query: { redirect: to.fullPath } };
    }
  }
  return true;
});

export default router;
