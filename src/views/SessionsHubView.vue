<template>
  <div class="container hub-container">
    <!-- Active Session Resume Banner (Dynamically shown if session credentials exist) -->
    <div v-if="activeSessionName" class="active-session-banner" role="region" aria-label="Active Session Detection">
      <div class="banner-content">
        <SessionBadge variant="emerald" :pulse="true">Active Session Found</SessionBadge>
        <div class="banner-info">
          <span class="banner-title">You have an active session in progress:</span>
          <span class="banner-session-name">{{ activeSessionName }}</span>
        </div>
      </div>
      <div class="banner-actions">
        <button type="button" class="btn btn-ghost btn-sm" @click="clearSession">Clear Saved</button>
        <router-link to="/sessions/data" class="btn btn-primary btn-sm">
          <span>Resume Active Session</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </router-link>
      </div>
    </div>

    <!-- Page Header -->
    <div class="hub-header">
      <SessionBadge variant="cyan">TRANSFER HUB</SessionBadge>
      <h1 class="hub-title">Create or Join a Session</h1>
      <p class="hub-subtitle">
        Create a temporary session to share files and notes, or enter credentials to join an active session created on another device.
      </p>
    </div>

    <!-- Main Pathway Choice Cards -->
    <div class="pathway-grid">
      <!-- Option 1: Create Session -->
      <div class="pathway-card primary-card">
        <div class="card-header">
          <div class="card-icon cyan-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="16"></line>
              <line x1="8" y1="12" x2="16" y2="12"></line>
            </svg>
          </div>
          <SessionBadge variant="cyan">New Transfer</SessionBadge>
        </div>

        <div class="card-body">
          <h2 class="card-title">Create New Session</h2>
          <p class="card-desc">
            Set up a short-lived workspace with a name, password, and custom duration. Perfect when starting a transfer from your device.
          </p>

          <ul class="feature-list">
            <li>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-emerald)" stroke-width="2" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Custom session name & password</span>
            </li>
            <li>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-emerald)" stroke-width="2" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Choice of 15, 30, or 60 minute duration</span>
            </li>
            <li>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-emerald)" stroke-width="2" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Automatic purge upon expiration</span>
            </li>
          </ul>
        </div>

        <div class="card-footer">
          <router-link to="/sessions/create" class="btn btn-primary btn-lg full-width">
            <span>Create New Session</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
          </router-link>
        </div>
      </div>

      <!-- Option 2: Join Session -->
      <div class="pathway-card">
        <div class="card-header">
          <div class="card-icon emerald-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
              <polyline points="10 17 15 12 10 7"></polyline>
              <line x1="15" y1="12" x2="3" y2="12"></line>
            </svg>
          </div>
          <SessionBadge variant="emerald">Receive / Access</SessionBadge>
        </div>

        <div class="card-body">
          <h2 class="card-title">Join Existing Session</h2>
          <p class="card-desc">
            Enter the name and password of an active session to access uploaded files and copy text notes instantly on this device.
          </p>

          <ul class="feature-list">
            <li>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-emerald)" stroke-width="2" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Instant access with session credentials</span>
            </li>
            <li>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-emerald)" stroke-width="2" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Read notes & download files</span>
            </li>
            <li>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-emerald)" stroke-width="2" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>No login or persistent browser cookies</span>
            </li>
          </ul>
        </div>

        <div class="card-footer">
          <router-link to="/sessions/join" class="btn btn-secondary btn-lg full-width">
            <span>Join Existing Session</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
          </router-link>
        </div>
      </div>
    </div>

    <!-- Ephemerality Reassurance Box -->
    <div class="info-callout">
      <div class="callout-icon">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-cyan)" stroke-width="2" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
      </div>
      <div class="callout-text">
        <strong>Privacy Guarantee:</strong> Session data lives strictly within its configured duration (up to 60 minutes). Once expired, a server-side cleanup task expunges all files from storage and deletes database records permanently.
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import SessionBadge from '../components/SessionBadge.vue';
import { sessionService } from '../services';
import { useSeo, webApplicationSchema, breadcrumbSchema } from '../composables/useSeo';

useSeo({
  title: 'Transfer Hub — Create or Join a Session',
  suppressSuffix: true,
  description:
    'Start a new temporary session or join an existing one. Fast, private cross-device file and note handoff with no account required.',
  canonicalPath: '/sessions',
  jsonLd: [
    webApplicationSchema,
    breadcrumbSchema([
      { name: 'Easy Copy', path: '/' },
      { name: 'Transfer Hub', path: '/sessions' },
    ]),
  ],
});

const activeSessionName = ref('');

onMounted(async () => {
  if (sessionService.hasToken()) {
    const { session_name } = sessionService.getCredentials();
    activeSessionName.value = session_name || 'Active Session';

    // Verify stored token with backend
    const { data, error } = await sessionService.get();
    if (error || !data || !data.session) {
      sessionService.clearSession();
      activeSessionName.value = '';
    } else {
      activeSessionName.value = data.session.name;
    }
  }
});

function clearSession() {
  sessionService.clearSession();
  activeSessionName.value = '';
}
</script>

<style scoped>
.hub-container {
  padding: 3rem 1.5rem 4rem;
  max-width: 960px;
}

.active-session-banner {
  background: linear-gradient(90deg, rgba(16, 185, 129, 0.12) 0%, rgba(18, 18, 21, 0.95) 100%);
  border: 1px solid rgba(16, 185, 129, 0.4);
  border-radius: var(--radius-lg);
  padding: 1rem 1.5rem;
  margin-bottom: 2.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  box-shadow: 0 4px 20px rgba(16, 185, 129, 0.1);
}

@media (min-width: 640px) {
  .active-session-banner {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

.banner-content {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

@media (min-width: 640px) {
  .banner-content {
    flex-direction: row;
    align-items: center;
    gap: 1rem;
  }
}

.banner-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.925rem;
}

.banner-title {
  color: var(--text-secondary);
}

.banner-session-name {
  font-family: var(--font-mono);
  font-weight: 700;
  color: var(--text-primary);
}

.banner-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.hub-header {
  text-align: center;
  max-width: 620px;
  margin: 0 auto 3rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.hub-title {
  font-size: 2.25rem;
  font-weight: 800;
  letter-spacing: -0.025em;
}

.hub-subtitle {
  font-size: 1.05rem;
  color: var(--text-secondary);
  line-height: 1.55;
}

.pathway-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.75rem;
  margin-bottom: 3rem;
}

@media (min-width: 768px) {
  .pathway-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

.pathway-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 2rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 1.75rem;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

.primary-card {
  border-color: rgba(6, 182, 212, 0.4);
  background: radial-gradient(circle at 100% 0%, var(--accent-cyan-glow) 0%, var(--bg-surface) 60%);
}

.pathway-card:hover {
  border-color: var(--border-hover);
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}

.primary-card:hover {
  border-color: var(--accent-cyan);
  box-shadow: var(--shadow-lg), var(--shadow-glow);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-icon {
  width: 46px;
  height: 46px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
}

.cyan-icon {
  background: var(--accent-cyan-glow);
  color: var(--accent-cyan);
  border: 1px solid rgba(6, 182, 212, 0.3);
}

.emerald-icon {
  background: var(--accent-emerald-glow);
  color: var(--accent-emerald);
  border: 1px solid rgba(16, 185, 129, 0.3);
}

.card-body {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.card-title {
  font-size: 1.4rem;
  font-weight: 700;
}

.card-desc {
  font-size: 0.95rem;
  color: var(--text-secondary);
  line-height: 1.55;
}

.feature-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  margin-top: 0.5rem;
}

.feature-list li {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.full-width {
  width: 100%;
}

.info-callout {
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  padding: 1.25rem 1.5rem;
  display: flex;
  align-items: flex-start;
  gap: 1rem;
}

.callout-icon {
  margin-top: 0.1rem;
  flex-shrink: 0;
}

.callout-text {
  font-size: 0.875rem;
  color: var(--text-secondary);
  line-height: 1.5;
}

.callout-text strong {
  color: var(--text-primary);
}
</style>
