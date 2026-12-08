<template>
  <div>
    <!-- Hero Section -->
    <section class="hero-section">
      <div class="container hero-container">
        <div class="hero-content">
          <h1 class="hero-title">
            Cross-Device Transfers.<br />
            <span class="title-accent">Zero Accounts.</span> Zero Footprint.
          </h1>

          <p class="hero-subtitle">
            Need to send a note or file to a shared, work, or library computer? Create a temporary session, set a password, and transfer data easily. Expired sessions self-destruct automatically.
          </p>

          <div class="hero-actions">
            <router-link to="/sessions/create" class="btn btn-primary btn-lg">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="16"></line>
                <line x1="8" y1="12" x2="16" y2="12"></line>
              </svg>
              <span>Create New Session</span>
            </router-link>
            <router-link to="/sessions/join" class="btn btn-secondary btn-lg">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
                <polyline points="10 17 15 12 10 7"></polyline>
                <line x1="15" y1="12" x2="3" y2="12"></line>
              </svg>
              <span>Join Session</span>
            </router-link>
          </div>

          <p class="hero-decision-help">
            No active session yet? <strong>Create New Session</strong>. Already have session credentials? <strong>Join Session</strong>.
          </p>

          <div class="hero-trust-row">
            <div class="trust-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" stroke-width="2" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>No email or auth required</span>
            </div>
            <div class="trust-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" stroke-width="2" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Auto-purged after 15, 30, or 60 minutes</span>
            </div>
            <div class="trust-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" stroke-width="2" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Browser requests flow through server-side functions</span>
            </div>
          </div>

          <div class="hero-proof-strip" aria-label="Trust details">
            <span><strong>Session auth:</strong> Name + password required</span>
            <span><strong>Password handling:</strong> Server-side bcrypt hashing</span>
            <span><strong>Storage policy:</strong> Expired sessions and contents are purged</span>
          </div>
        </div>

        <!-- Preview Card -->
        <div class="hero-preview">
          <div class="preview-card">
            <div class="preview-header">
              <div class="preview-session-info">
                <span class="preview-label">Example session</span>
                <span class="preview-session-name">library-laptop-99</span>
              </div>
              <div class="preview-timer-badge">
                <span class="preview-timer">15:00 demo</span>
              </div>
            </div>

            <div class="preview-body">
              <div class="preview-item preview-note">
                <div class="preview-item-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
                </div>
                <div class="preview-item-meta">
                  <span class="preview-item-title">WiFi Password & Access Code</span>
                  <span class="preview-item-sub">Note • Updated 1m ago</span>
                </div>
                <SessionBadge variant="emerald">Ready</SessionBadge>
              </div>

              <div class="preview-item preview-file">
                <div class="preview-item-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                </div>
                <div class="preview-item-meta">
                  <span class="preview-item-title">presentation_draft_v2.pdf</span>
                  <span class="preview-item-sub">File • 3.2 MB</span>
                </div>
                <SessionBadge variant="cyan">Download</SessionBadge>
              </div>
            </div>

            <div class="preview-footer">
              <div class="preview-status">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-warning)" stroke-width="2" aria-hidden="true"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                <span>Session auto-deletes permanently on expiry</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- How It Works Section -->
    <section class="how-section" aria-labelledby="how-title">
      <div class="container">
        <div class="section-header how-header">
          <h2 class="section-title" id="how-title">How Easy Copy Works</h2>
          <p class="section-subtitle">Fast handoff in three steps, with a built-in expiry window.</p>
        </div>

        <ol class="how-steps">
          <li class="how-step">
            <span class="how-step-number" aria-hidden="true">1</span>
            <div>
              <h3>Create a temporary session</h3>
              <p>Set a session name, password, and time limit (15, 30, or 60 minutes).</p>
            </div>
          </li>
          <li class="how-step">
            <span class="how-step-number" aria-hidden="true">2</span>
            <div>
              <h3>Open it on the other device</h3>
              <p>Use the same name and password to join and transfer files or notes.</p>
            </div>
          </li>
          <li class="how-step">
            <span class="how-step-number" aria-hidden="true">3</span>
            <div>
              <h3>Let it expire automatically</h3>
              <p>When the timer ends, cleanup removes the session data and stored items.</p>
            </div>
          </li>
        </ol>
      </div>
    </section>

    <!-- Features Grid Section -->
    <section class="features-section">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">Built for the Moment You Don't Want to Log In</h2>
          <p class="section-subtitle">
            Easy Copy fills the gap between instant transfer convenience and personal account logins.
          </p>
        </div>

        <div class="features-grid">
          <div class="feature-item">
            <div class="feature-heading">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
              <h3 class="feature-title">No Account Needed</h3>
            </div>
            <p class="feature-desc">
              Skip email verification, password managers, and multi-factor prompts. Pick a session name and password, then access it instantly on any device.
            </p>
          </div>

          <div class="feature-item">
            <div class="feature-heading">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
              <h3 class="feature-title">Bounded Lifespan</h3>
            </div>
            <p class="feature-desc">
              Choose between 15, 30, or 60 minute timers. Once time runs out, a background cleanup job permanently purges all files, text notes, and database records.
            </p>
          </div>

          <div class="feature-item">
            <div class="feature-heading">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              </svg>
              <h3 class="feature-title">No Direct Browser DB Login</h3>
            </div>
            <p class="feature-desc">
              The browser does not use direct database credentials. Requests pass through server-side functions that validate session access before reading or writing data.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Resource Limits Section -->
    <section class="limits-section">
      <div class="container">
        <div class="limits-card">
          <div class="limits-header">
            <h3 class="limits-title">Modest Limits, Maximum Privacy</h3>
            <p class="limits-subtitle">Designed specifically for quick, lightweight handoffs across computers.</p>
          </div>

          <div class="limits-grid">
            <div class="limit-stat">
              <span class="stat-number">100MB</span>
              <span class="stat-label">Storage per session</span>
              <span class="stat-sub">Up to 50MB per file</span>
            </div>
            <div class="limit-divider"></div>
            <div class="limit-stat">
              <span class="stat-number">5</span>
              <span class="stat-label">Notes per session</span>
              <span class="stat-sub">Rich text support</span>
            </div>
            <div class="limit-divider"></div>
            <div class="limit-stat">
              <span class="stat-number">60m</span>
              <span class="stat-label">Maximum duration</span>
              <span class="stat-sub">Choose 15, 30, or 60m</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Call to Action Banner -->
    <section class="cta-section">
      <div class="container">
        <div class="cta-card">
          <div class="cta-content">
            <h2 class="cta-title">Ready to Transfer a File or Note?</h2>
            <p class="cta-desc">Start a temporary session now or join an active session using your session credentials.</p>
          </div>
          <div class="cta-buttons">
            <router-link to="/sessions/create" class="btn btn-primary btn-lg">Create New Session</router-link>
            <router-link to="/sessions/join" class="btn btn-secondary btn-lg">Join Existing Session</router-link>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import SessionBadge from '../components/SessionBadge.vue';
import { useSeo, webApplicationSchema, homeFaqSchema } from '../composables/useSeo';

useSeo({
  title: 'Easy Copy — Zero-Login Ephemeral File & Note Transfers',
  suppressSuffix: true,
  description:
    'Transfer files and notes between devices in seconds — no account, no login, no install. Create a temporary session, share the credentials, and let it auto-expire.',
  canonicalPath: '/',
  jsonLd: [webApplicationSchema, homeFaqSchema],
});
</script>

<style scoped>
.hero-section {
  padding: 3.5rem 0 2.5rem;
  position: relative;
}

@media (min-width: 960px) {
  .hero-section {
    padding: 4.5rem 0 3.5rem;
  }
}

.hero-container {
  display: grid;
  grid-template-columns: 1fr;
  gap: 3rem;
  align-items: center;
}

@media (min-width: 960px) {
  .hero-container {
    grid-template-columns: 1.15fr 0.85fr;
  }
}

.hero-content {
  display: flex;
  flex-direction: column;
  gap: 1.35rem;
}

.hero-title {
  font-size: 2.25rem;
  font-weight: 600;
  letter-spacing: -0.025em;
  line-height: 1.15;
}

@media (min-width: 640px) {
  .hero-title {
    font-size: 2.85rem;
  }
}

.title-accent {
  color: var(--accent-primary);
}

.hero-subtitle {
  font-size: 1.05rem;
  line-height: 1.65;
  color: var(--text-secondary);
  max-width: 560px;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 0.25rem;
}

.hero-decision-help {
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.hero-decision-help strong {
  color: var(--text-primary);
  font-weight: 600;
}

.hero-trust-row {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem 1.25rem;
  margin-top: 0.5rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--border-subtle);
}

.trust-item {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.85rem;
  color: var(--text-secondary);
}

.hero-proof-strip {
  display: grid;
  gap: 0.5rem;
  margin-top: 0.25rem;
  padding: 0.9rem 1rem;
  background-color: var(--bg-surface-subtle);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  font-size: 0.84rem;
  color: var(--text-secondary);
}

.hero-proof-strip strong {
  color: var(--text-primary);
  font-weight: 600;
}

.preview-card {
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 1.35rem;
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}

.preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 0.9rem;
  border-bottom: 1px solid var(--border-subtle);
}

.preview-session-info {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.preview-label {
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--text-muted);
}

.preview-session-name {
  font-family: var(--font-mono);
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-primary);
}

.preview-timer-badge {
  display: flex;
  align-items: center;
  background-color: var(--accent-primary-tint);
  border: 1px solid var(--accent-primary-border);
  padding: 0.25rem 0.65rem;
  border-radius: var(--radius-full);
}

.preview-timer {
  font-family: var(--font-mono);
  font-weight: 600;
  font-size: 0.78rem;
  color: var(--accent-primary);
}

.how-section {
  padding: 2.5rem 0 2rem;
}

.how-header {
  margin-bottom: 1.75rem;
}

.how-steps {
  list-style: none;
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
  padding: 0;
}

@media (min-width: 860px) {
  .how-steps {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.how-step {
  display: flex;
  gap: 0.85rem;
  padding: 1.25rem;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
}

.how-step-number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.65rem;
  height: 1.65rem;
  border-radius: var(--radius-full);
  background-color: var(--bg-surface-subtle);
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
  font-family: var(--font-mono);
  font-size: 0.78rem;
  font-weight: 600;
  flex: 0 0 auto;
}

.how-step h3 {
  font-size: 0.98rem;
  font-weight: 600;
  margin-bottom: 0.35rem;
}

.how-step p {
  font-size: 0.88rem;
  line-height: 1.55;
  color: var(--text-secondary);
}

.preview-body {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.preview-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 0.9rem;
  background-color: var(--bg-root);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  gap: 0.75rem;
}

.preview-item-icon {
  width: 30px;
  height: 30px;
  border-radius: var(--radius-sm);
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.preview-item-meta {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  flex: 1;
  min-width: 0;
}

.preview-item-title {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.preview-item-sub {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.preview-footer {
  padding-top: 0.25rem;
}

.preview-status {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.78rem;
  color: var(--text-secondary);
}

.features-section {
  padding: 3rem 0 3.5rem;
  border-top: 1px solid var(--border-subtle);
}

.section-header {
  max-width: 620px;
  margin-bottom: 2.25rem;
}

.section-title {
  font-size: 1.65rem;
  font-weight: 600;
  margin-bottom: 0.6rem;
  letter-spacing: -0.02em;
}

.section-subtitle {
  font-size: 1rem;
  color: var(--text-secondary);
}

.features-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2rem;
}

@media (min-width: 768px) {
  .features-grid {
    grid-template-columns: repeat(3, 1fr);
    gap: 2.25rem;
  }
}

.feature-item {
  padding-top: 1.25rem;
  border-top: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.feature-heading {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.feature-title {
  font-size: 1.08rem;
  font-weight: 600;
}

.feature-desc {
  font-size: 0.92rem;
  color: var(--text-secondary);
  line-height: 1.6;
}

.limits-section {
  padding: 1.5rem 0;
}

.limits-card {
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 2rem 1.75rem;
  text-align: center;
}

.limits-header {
  margin-bottom: 1.75rem;
}

.limits-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 0.35rem;
}

.limits-subtitle {
  font-size: 0.925rem;
  color: var(--text-muted);
}

.limits-grid {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  align-items: center;
  justify-content: center;
}

@media (min-width: 640px) {
  .limits-grid {
    flex-direction: row;
    gap: 2.5rem;
  }
}

.limit-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2rem;
}

.stat-number {
  font-family: var(--font-mono);
  font-size: 1.85rem;
  font-weight: 600;
  color: var(--accent-primary);
}

.stat-label {
  font-weight: 500;
  font-size: 0.92rem;
  color: var(--text-primary);
}

.stat-sub {
  font-size: 0.8rem;
  color: var(--text-muted);
}

.limit-divider {
  width: 100%;
  height: 1px;
  background-color: var(--border-subtle);
}

@media (min-width: 640px) {
  .limit-divider {
    width: 1px;
    height: 44px;
  }
}

.cta-section {
  padding: 2.25rem 0 3.5rem;
}

.cta-card {
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 2.25rem 1.75rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  align-items: center;
  text-align: center;
}

@media (min-width: 768px) {
  .cta-card {
    flex-direction: row;
    justify-content: space-between;
    text-align: left;
    padding: 2.5rem 2.75rem;
  }
}

.cta-title {
  font-size: 1.45rem;
  font-weight: 600;
  margin-bottom: 0.4rem;
}

.cta-desc {
  font-size: 0.95rem;
  color: var(--text-secondary);
  max-width: 480px;
}

.cta-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  justify-content: center;
}
</style>
