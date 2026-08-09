<template>
  <div class="app-layout">
    <!-- Tactical Quantum Canvas Background -->
    <QuantumCanvas />

    <!-- Site Header -->
    <header class="site-header">
      <div class="container header-container">
        <router-link to="/" class="brand-logo" aria-label="Easy Copy Home">
          <div class="logo-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="8" y="8" width="12" height="12" rx="2"></rect>
              <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"></path>
            </svg>
          </div>
          <span class="logo-text">Easy<span class="logo-highlight">Copy</span></span>
        </router-link>

        <nav class="header-nav">
          <div v-if="!hasActiveSession" class="nav-unauth-actions">
            <router-link to="/sessions/join" class="btn btn-ghost btn-sm">Join Session</router-link>
            <router-link to="/sessions/create" class="btn btn-secondary btn-sm">Create Session</router-link>
          </div>
          <div v-else class="nav-auth-actions">
            <router-link to="/sessions/data" class="btn btn-ghost btn-sm" style="margin-right: 0.5rem;">
              <span>Active Session</span>
            </router-link>
            <button type="button" class="btn btn-secondary btn-sm" title="Log out of active session" @click="handleLogout">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" style="margin-right: 0.25rem;">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
              <span>Log Out</span>
            </button>
          </div>
        </nav>
      </div>
    </header>

    <!-- Main View Slot -->
    <main id="main-content">
      <slot />
    </main>

    <!-- App Footer -->
    <footer class="site-footer">
      <div class="container footer-container">
        <div class="footer-brand">
          <div class="footer-logo">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <rect x="8" y="8" width="12" height="12" rx="2"></rect>
              <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"></path>
            </svg>
            <span>Easy Copy</span>
          </div>
          <p class="footer-tagline">Zero-login, zero-trace temporary session transfers.</p>
        </div>

        <div class="footer-meta">
          <div class="footer-badge">
            <span class="dot-indicator" aria-hidden="true"></span>
            <span>Auto-Expunging Storage</span>
          </div>
          <p class="footer-copyright">&copy; {{ new Date().getFullYear() }} Easy Copy. All data self-destructs upon session expiry.</p>
        </div>
      </div>
    </footer>

    <!-- App-Wide Global Error Modal Dialog -->
    <ErrorDialog />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import QuantumCanvas from '../components/QuantumCanvas.vue';
import ErrorDialog from '../components/ErrorDialog.vue';
import { sessionService } from '../services';

const router = useRouter();
const route = useRoute();
const hasActiveSession = ref(false);

function checkAuthStatus() {
  const { session_name, session_pass } = sessionService.getCredentials();
  hasActiveSession.value = Boolean(session_name && session_pass);
}

onMounted(() => {
  checkAuthStatus();
});

watch(
  () => route.path,
  () => {
    checkAuthStatus();
  }
);

function handleLogout() {
  sessionService.removeCredentials();
  hasActiveSession.value = false;
  router.push('/sessions');
}
</script>

<style scoped>
.app-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.site-header {
  height: 72px;
  border-bottom: 1px solid var(--border-subtle);
  background: var(--bg-glass);
  backdrop-filter: blur(8px);
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  align-items: center;
}

.header-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
}

@media (max-width: 400px) {
  .site-header {
    height: auto;
  }

  .header-container {
    justify-content: center;
    padding: 0.35rem 1rem;
  }

.header-nav,
  .nav-unauth-actions {
    flex-wrap: wrap;
    justify-content: center;
  }
}

.brand-logo {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  font-weight: 700;
  font-size: 1.15rem;
  color: var(--text-primary);
  text-decoration: none;
}

.logo-icon {
  width: 34px;
  height: 34px;
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--accent-cyan);
}

.logo-highlight {
  color: var(--accent-cyan);
}

.header-nav {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.nav-unauth-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.nav-auth-actions {
  display: flex;
  align-items: center;
}

main#main-content {
  flex: 1;
}

.site-footer {
  border-top: 1px solid var(--border-subtle);
  background-color: var(--bg-surface);
  padding: 2.5rem 0;
  margin-top: 4rem;
}

.footer-container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

@media (min-width: 640px) {
  .footer-container {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
  }
}

.footer-brand {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.footer-logo {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: var(--text-primary);
  font-size: 0.95rem;
}

.footer-tagline {
  font-size: 0.85rem;
  color: var(--text-muted);
}

.footer-meta {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  align-items: flex-start;
}

@media (min-width: 640px) {
  .footer-meta {
    align-items: flex-end;
  }
}

.footer-badge {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--accent-emerald);
}

.footer-copyright {
  font-size: 0.8rem;
  color: var(--text-muted);
}
</style>
