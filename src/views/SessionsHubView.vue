<template>
  <div class="container hub-container">
    <!-- Active Session Resume Banner (Dynamically shown if session credentials exist) -->
    <div v-if="activeSessionName" class="active-session-banner" role="region" aria-label="Active Session Detection">
      <div class="banner-content">
        <SessionBadge variant="emerald">Active Session</SessionBadge>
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
          <div class="card-title-row">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="16"></line>
              <line x1="8" y1="12" x2="16" y2="12"></line>
            </svg>
            <h2 class="card-title">Create New Session</h2>
          </div>
          <SessionBadge variant="cyan">New Transfer</SessionBadge>
        </div>

        <div class="card-body">
          <p class="card-desc">
            Set up a short-lived workspace with a name, password, and custom duration. Perfect when starting a transfer from your device.
          </p>

          <ul class="feature-list">
            <li>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" stroke-width="2" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Custom session name & password</span>
            </li>
            <li>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" stroke-width="2" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Choice of 15, 30, or 60 minute duration</span>
            </li>
            <li>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" stroke-width="2" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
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
          <div class="card-title-row">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
              <polyline points="10 17 15 12 10 7"></polyline>
              <line x1="15" y1="12" x2="3" y2="12"></line>
            </svg>
            <h2 class="card-title">Join Existing Session</h2>
          </div>
          <SessionBadge variant="emerald">Receive / Access</SessionBadge>
        </div>

        <div class="card-body">
          <p class="card-desc">
            Enter the name and password of an active session to access uploaded files and copy text notes instantly on this device.
          </p>

          <ul class="feature-list">
            <li>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" stroke-width="2" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Instant access with session credentials</span>
            </li>
            <li>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" stroke-width="2" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Read notes & download files</span>
            </li>
            <li>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" stroke-width="2" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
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
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" stroke-width="2" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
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
  padding: 2.5rem 1.5rem 3.5rem;
  max-width: 920px;
}

.active-session-banner {
  background-color: var(--accent-primary-tint);
  border: 1px solid var(--accent-primary-border);
  border-radius: var(--radius-lg);
  padding: 1rem 1.25rem;
  margin-bottom: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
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
    gap: 0.85rem;
  }
}

.banner-info {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.9rem;
}

.banner-title {
  color: var(--text-secondary);
}

.banner-session-name {
  font-family: var(--font-mono);
  font-weight: 600;
  color: var(--text-primary);
}

.banner-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.hub-header {
  max-width: 600px;
  margin-bottom: 2rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.hub-title {
  font-size: 2rem;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.hub-subtitle {
  font-size: 1rem;
  color: var(--text-secondary);
  line-height: 1.55;
}

.pathway-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

@media (min-width: 768px) {
  .pathway-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

.pathway-card {
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 1.75rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 1.5rem;
  transition: border-color 0.15s ease;
}

.primary-card {
  border-color: var(--accent-primary-border);
}

.pathway-card:hover {
  border-color: var(--border-hover);
}

.primary-card:hover {
  border-color: var(--accent-primary);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.card-title-row {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.card-body {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.card-title {
  font-size: 1.2rem;
  font-weight: 600;
}

.card-desc {
  font-size: 0.9375rem;
  color: var(--text-secondary);
  line-height: 1.55;
}

.feature-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  margin-top: 0.25rem;
}

.feature-list li {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.full-width {
  width: 100%;
}

.info-callout {
  background-color: var(--bg-surface-subtle);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  padding: 1rem 1.25rem;
  display: flex;
  align-items: flex-start;
  gap: 0.85rem;
}

.callout-icon {
  margin-top: 0.1rem;
  flex-shrink: 0;
}

.callout-text {
  font-size: 0.875rem;
  color: var(--text-secondary);
  line-height: 1.55;
}

.callout-text strong {
  color: var(--text-primary);
  font-weight: 600;
}
</style>
