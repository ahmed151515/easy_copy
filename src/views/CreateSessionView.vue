<template>
  <div class="container form-page-container">
    <router-link to="/sessions" class="back-link">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <line x1="19" y1="12" x2="5" y2="12"></line>
        <polyline points="12 19 5 12 12 5"></polyline>
      </svg>
      <span>Back to Transfer Hub</span>
    </router-link>

    <div class="form-card tactical-border-container laser-corners">
      <div class="form-header">
        <SessionBadge variant="cyan" :pulse="true">NEW TEMPORARY SESSION</SessionBadge>
        <h1 class="form-title">Create a Session</h1>
        <p class="form-subtitle">
          Configure a short-lived workspace. Expired sessions self-destruct along with all stored files and text notes.
        </p>
      </div>

      <form class="session-form" novalidate @submit.prevent="handleSubmit">
        <!-- Session Name -->
        <FormInput
          id="session-name"
          name="session_name"
          type="text"
          label="Session Name"
          placeholder="e.g. library-notes-88"
          :minlength="1"
          :maxlength="50"
          :required="true"
          helpText="Pick a unique name (1–50 characters) to share with your target device."
          :error="nameError"
          v-model="sessionName"
        />

        <!-- Session Password -->
        <FormInput
          id="session-password"
          name="session_password"
          type="password"
          label="Password"
          placeholder="Minimum 5 characters"
          :minlength="5"
          :required="true"
          helpText="Used alongside the name to access data from another device."
          :error="passwordError"
          v-model="sessionPassword"
        />

        <!-- Password Notice -->
        <div class="notice-warning-box" role="note" aria-label="Important Notice">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-rose)" stroke-width="2" aria-hidden="true">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
            <line x1="12" y1="9" x2="12" y2="13"></line>
            <line x1="12" y1="17" x2="12.01" y2="17"></line>
          </svg>
          <div>
            <strong>Important Notice:</strong> Please use a simple, temporary password. <em>Do not use your real or personal passwords</em>.
          </div>
        </div>

        <!-- Session Duration Selector -->
        <div class="form-group">
          <label class="form-label">
            <span>Session Lifespan</span>
            <span class="required-star" aria-hidden="true">*</span>
          </label>
          <div class="duration-grid" role="radiogroup" aria-label="Select Session Lifespan">
            <label :class="['duration-card', duration === '15m' ? 'selected' : '']">
              <input type="radio" name="duration" value="15m" class="sr-only" v-model="duration" />
              <div class="duration-card-inner">
                <span class="duration-time">15m</span>
                <span class="duration-title">15 Minutes</span>
                <span class="duration-sub">Quick Transfer</span>
              </div>
            </label>

            <label :class="['duration-card', duration === '30m' ? 'selected' : '']">
              <input type="radio" name="duration" value="30m" class="sr-only" v-model="duration" />
              <div class="duration-card-inner">
                <span class="duration-time">30m</span>
                <span class="duration-title">30 Minutes</span>
                <span class="duration-sub">Recommended</span>
              </div>
            </label>

            <label :class="['duration-card', duration === '60m' ? 'selected' : '']">
              <input type="radio" name="duration" value="60m" class="sr-only" v-model="duration" />
              <div class="duration-card-inner">
                <span class="duration-time">60m</span>
                <span class="duration-title">60 Minutes</span>
                <span class="duration-sub">Extended Task</span>
              </div>
            </label>
          </div>
          <span class="field-help">Data auto-purges permanently once this duration passes.</span>
        </div>

        <!-- Submit Button -->
        <div class="form-actions">
          <button type="submit" class="btn btn-primary btn-lg full-width" :disabled="isLoading">
            <span>{{ isLoading ? 'Creating Session...' : 'Create Session & Continue' }}</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import FormInput from '../components/FormInput.vue';
import SessionBadge from '../components/SessionBadge.vue';
import { sessionService } from '../services';
import type { SessionDuration } from '../services/sessionService';
import { showError, parseEdgeError } from '../services/errorDialog';
import { useSeo, webApplicationSchema, breadcrumbSchema } from '../composables/useSeo';

useSeo({
  title: 'Create a Session',
  description:
    'Create a temporary workspace with custom name, password, and duration (15, 30, or 60 min). Automatically expunges data on expiration.',
  canonicalPath: '/sessions/create',
  jsonLd: [
    webApplicationSchema,
    breadcrumbSchema([
      { name: 'Easy Copy', path: '/' },
      { name: 'Transfer Hub', path: '/sessions' },
      { name: 'Create Session', path: '/sessions/create' },
    ]),
  ],
});

const router = useRouter();
const sessionName = ref('');
const sessionPassword = ref('');
const duration = ref<SessionDuration>('30m');
const isLoading = ref(false);
const nameError = ref('');
const passwordError = ref('');

watch(sessionName, () => { nameError.value = ''; });
watch(sessionPassword, () => { passwordError.value = ''; });

async function handleSubmit() {
  const name = sessionName.value.trim();
  const password = sessionPassword.value;

  nameError.value = '';
  passwordError.value = '';

  if (!name || name.length < 1 || name.length > 50) {
    nameError.value = 'Session name must be between 1 and 50 characters.';
  }

  if (!password || password.length < 5) {
    passwordError.value = 'Password must be at least 5 characters long.';
  }

  if (nameError.value || passwordError.value) {
    return;
  }

  isLoading.value = true;

  try {
    const { data, error } = await sessionService.post(name, password, duration.value);

    if (error) {
      const errorMsg = await parseEdgeError(error);
      showError(errorMsg);
      isLoading.value = false;
      return;
    }

    const resData = data as { session?: { id: string; name: string; created_at: string; end_at: string }; token?: string } | null;
    if (resData?.token) {
      sessionService.setSession(resData.session?.name || name, resData.token);
    }
    router.push('/sessions/data');
  } catch (err: unknown) {
    console.error('[CreateSession] Error:', err);
    const msg = await parseEdgeError(err);
    showError(msg);
    isLoading.value = false;
  }
}
</script>

<style scoped>
.form-page-container {
  padding: 2.5rem 1.5rem 4rem;
  max-width: 540px;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-secondary);
  transition: color 0.15s ease;
  width: fit-content;
  min-height: 44px;
  padding: 0 0.5rem;
  margin-left: -0.5rem;
}

.back-link:hover {
  color: var(--accent-cyan);
}

.form-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 2.25rem 2rem;
  box-shadow: var(--shadow-lg);
  display: flex;
  flex-direction: column;
  gap: 1.75rem;
}

.form-header {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
}

.form-title {
  font-size: 1.85rem;
  font-weight: 800;
  letter-spacing: -0.025em;
}

.form-subtitle {
  font-size: 0.925rem;
  color: var(--text-secondary);
  line-height: 1.5;
}

.session-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.duration-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.75rem;
}

@media (max-width: 420px) {
  .duration-grid {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }

  .duration-card-inner {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding: 0.25rem 0.75rem;
  }

  .duration-card-inner .duration-time {
    font-size: 1.1rem;
  }
}

.duration-card {
  background: var(--bg-root);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  padding: 0.85rem 0.5rem;
  cursor: pointer;
  text-align: center;
  transition: border-color 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease;
}

.duration-card:hover {
  border-color: var(--border-hover);
}

.duration-card:focus-within {
  border-color: var(--accent-cyan);
  outline: 2px solid var(--accent-cyan);
  outline-offset: 2px;
  box-shadow: 0 0 12px var(--accent-cyan-glow);
}

.duration-card.selected {
  border-color: var(--accent-cyan);
  background: var(--accent-cyan-glow);
  box-shadow: 0 0 12px var(--accent-cyan-glow);
}

.duration-card-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2rem;
}

.duration-time {
  font-family: var(--font-mono);
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--accent-cyan);
}

.duration-title {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-primary);
}

.duration-sub {
  font-size: 0.68rem;
  color: var(--text-muted);
}

.form-actions {
  margin-top: 0.5rem;
}

.full-width {
  width: 100%;
}

.notice-warning-box {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
  background: var(--accent-rose-glow);
  border: 1px solid rgba(239, 68, 68, 0.25);
  border-radius: var(--radius-md);
  padding: 0.75rem 0.9rem;
  margin-top: -0.25rem;
  font-size: 0.8rem;
  line-height: 1.45;
  color: var(--accent-rose-light);
}

.notice-warning-box svg {
  flex-shrink: 0;
  margin-top: 0.1rem;
}

.notice-warning-box strong {
  color: var(--accent-rose);
  font-weight: 700;
}
</style>
