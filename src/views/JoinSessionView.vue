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
        <SessionBadge variant="emerald" :pulse="true">JOIN ACTIVE SESSION</SessionBadge>
        <h1 class="form-title">Join a Session</h1>
        <p class="form-subtitle">
          Enter the session name and password created on the host device to access shared text notes and files.
        </p>
      </div>

      <form class="session-form" novalidate @submit.prevent="handleSubmit">
        <!-- Session Name -->
        <FormInput
          id="session-name"
          name="session_name"
          type="text"
          label="Session Name"
          placeholder="Enter session name"
          :minlength="1"
          :maxlength="50"
          :required="true"
          :error="nameError"
          v-model="sessionName"
        />

        <!-- Session Password -->
        <FormInput
          id="session-password"
          name="session_password"
          type="password"
          label="Password"
          placeholder="Enter session password"
          :required="true"
          :error="passwordError"
          v-model="sessionPassword"
        />

        <!-- Submit Button -->
        <div class="form-actions">
          <button type="submit" class="btn btn-primary btn-lg full-width" :disabled="isLoading">
            <span>{{ isLoading ? 'Verifying Credentials...' : 'Verify Credentials & Join' }}</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
              <polyline points="10 17 15 12 10 7"></polyline>
              <line x1="15" y1="12" x2="3" y2="12"></line>
            </svg>
          </button>
        </div>
      </form>

      <div class="form-footer-tip">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-emerald)" stroke-width="2" aria-hidden="true">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="16" x2="12" y2="12"></line>
          <line x1="12" y1="8" x2="12.01" y2="8"></line>
        </svg>
        <span>This login is stored for this tab only.</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import FormInput from '../components/FormInput.vue';
import SessionBadge from '../components/SessionBadge.vue';
import { sessionService } from '../services';
import { showError, parseEdgeError } from '../services/errorDialog';
import { useSeo, webApplicationSchema, breadcrumbSchema } from '../composables/useSeo';

useSeo({
  title: 'Join a Session',
  description:
    'Join an existing temporary session by entering the session name and password. Access notes and files instantly without account registration.',
  canonicalPath: '/sessions/join',
  jsonLd: [
    webApplicationSchema,
    breadcrumbSchema([
      { name: 'Easy Copy', path: '/' },
      { name: 'Transfer Hub', path: '/sessions' },
      { name: 'Join Session', path: '/sessions/join' },
    ]),
  ],
});

const router = useRouter();
const sessionName = ref('');
const sessionPassword = ref('');
const isLoading = ref(false);
const nameError = ref('');
const passwordError = ref('');

watch(sessionName, () => { nameError.value = ''; });
watch(sessionPassword, () => { passwordError.value = ''; });

onMounted(() => {
  const { session_name: existingName } = sessionService.getCredentials();
  if (existingName) sessionName.value = existingName;
});

async function handleSubmit() {
  const name = sessionName.value.trim();
  const password = sessionPassword.value;

  nameError.value = '';
  passwordError.value = '';

  if (!name) {
    nameError.value = 'Please enter a session name.';
  }

  if (!password) {
    passwordError.value = 'Please enter the session password.';
  } else if (password.length < 5) {
    passwordError.value = 'Password must be at least 5 characters long.';
  }

  if (nameError.value || passwordError.value) {
    return;
  }

  isLoading.value = true;

  try {
    const { data, error } = await sessionService.join(name, password);

    if (error) {
      sessionService.clearSession();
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
    sessionService.clearSession();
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

.form-actions {
  margin-top: 0.5rem;
}

.full-width {
  width: 100%;
}

.form-footer-tip {
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
  font-size: 0.78rem;
  color: var(--text-secondary);
  line-height: 1.4;
  padding-top: 1rem;
  border-top: 1px solid var(--border-subtle);
}
</style>
