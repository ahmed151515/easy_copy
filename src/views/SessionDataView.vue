<template>
  <div class="container session-data-container">
    <!-- Active Session Header Bar -->
    <header class="session-header-bar">
      <div class="session-info">
        <SessionBadge variant="emerald">Live Session</SessionBadge>
        <h1 class="session-name-title">{{ currentSessionName || 'Loading session...' }}</h1>
      </div>

      <div class="session-timer-box">
        <span class="timer-label">Session expires in</span>
        <div :class="['timer-digits', isLowTime ? 'timer-digits--low' : '']">{{ formattedTimeRemaining }}</div>
      </div>

      <div class="header-actions">
        <button type="button" class="btn btn-danger btn-sm" title="Permanently end session & purge all data" @click="confirmEndSession">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M18.36 6.64a9 9 0 1 1-12.73 0"></path>
            <line x1="12" y1="2" x2="12" y2="12"></line>
          </svg>
          <span>End Session</span>
        </button>
      </div>
    </header>

    <!-- Low Time Warning -->
    <div v-if="isLowTime && !isExpired" class="low-time-banner" role="status" aria-live="polite">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-warning)" stroke-width="2" aria-hidden="true"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
      <span><strong>Last chance:</strong> copy or download anything you need — this session auto-purges when the timer ends.</span>
    </div>

    <!-- Session Expired (Purge Confirmation) -->
    <div v-if="isExpired" class="expired-state" role="status">
      <div class="expired-card">
        <SessionBadge variant="emerald">Session Purged</SessionBadge>
        <h2 class="expired-title">Everything has been purged. Nothing remains.</h2>
        <p class="expired-desc">
          The session expired on schedule. All files, notes, and database records were permanently deleted.
          Easy Copy stores no account, no history, and no trace of this transfer.
        </p>
        <div class="expired-actions">
          <router-link to="/sessions" class="btn btn-primary btn-lg">Back to Transfer Hub</router-link>
        </div>
      </div>
    </div>

    <!-- Main Workspace Grid -->
    <div v-else class="workspace-grid">
      <!-- LEFT COLUMN: NOTES MANAGEMENT -->
      <section class="workspace-pane" aria-labelledby="notes-pane-title">
        <div class="pane-header">
          <div class="pane-title-group">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" stroke-width="2" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
            <h2 id="notes-pane-title">Text Notes</h2>
            <span class="capacity-pill">{{ currentNotes.length }} of 5 used</span>
          </div>
          <div class="pane-actions">
            <button type="button" class="btn btn-primary btn-sm" :title="currentNotes.length >= 5 ? '5-note limit reached — delete a note to add more' : 'Create a new note'" :disabled="currentNotes.length >= 5" @click="openCreateNoteModal">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              <span>+ Add Note</span>
            </button>
            <span v-if="currentNotes.length >= 5" class="limit-hint">5-note limit reached</span>
          </div>
        </div>

        <!-- Notes List -->
        <div class="items-list">
          <div v-if="currentNotes.length === 0" class="empty-state">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="1.5" aria-hidden="true" style="margin-bottom: 0.5rem;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
            <p>No notes created yet.</p>
            <small>Click "+ Add Note" above to write and share notes across devices.</small>
          </div>

          <div v-else class="table-container">
            <table class="data-table">
              <thead>
                <tr>
                  <th style="width: 50%;">Title</th>
                  <th style="width: 30%;">Created At</th>
                  <th class="action-col" style="width: 20%;"></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="note in currentNotes" :key="note.id" :data-id="note.id">
                  <td class="title-cell">
                    <span class="item-title-text" dir="auto">{{ note.title }}</span>
                  </td>
                  <td class="item-time" dir="ltr">{{ formatDate(note.created_at) }}</td>
                  <td class="action-col">
                    <button type="button" class="btn btn-secondary btn-xs view-note-btn" @click="openEditNoteModal(note.id)">View</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- RIGHT COLUMN: FILE TRANSFERS -->
      <section class="workspace-pane" aria-labelledby="files-pane-title">
        <div class="pane-header">
          <div class="pane-title-group">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" stroke-width="2" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
            <h2 id="files-pane-title">Shared Files</h2>
            <span class="capacity-pill pill-emerald">{{ formatBytes(totalFilesSize) }} of 100 MB used</span>
          </div>
          <div class="pane-actions">
            <button type="button" class="btn btn-primary btn-sm" :title="totalFilesSize >= 100 * 1024 * 1024 ? '100 MB storage limit reached — delete a file to upload more' : 'Upload a new file'" :disabled="totalFilesSize >= 100 * 1024 * 1024 || isUploadingFile" @click="triggerFileInput">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
              <span>{{ isUploadingFile ? 'Uploading...' : '+ Upload File' }}</span>
            </button>
            <span v-if="totalFilesSize >= 100 * 1024 * 1024" class="limit-hint">100 MB limit reached</span>
          </div>
        </div>

        <input type="file" ref="fileInputRef" class="sr-only" @change="onFileSelected" />

        <!-- Upload Progress -->
        <div v-if="isUploadingFile" class="upload-progress" role="progressbar" aria-label="Upload progress" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="uploadProgress">
          <div class="upload-file-info">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" stroke-width="2" aria-hidden="true"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path><polyline points="13 2 13 9 20 9"></polyline></svg>
            <div class="upload-file-details">
              <span class="upload-file-name">{{ uploadingFileName }}</span>
              <span class="upload-file-size">{{ formatBytes(uploadingFileSize) }}</span>
            </div>
          </div>
          <div class="upload-percentage-row">
            <div class="upload-progress-track">
              <div class="upload-progress-fill" :style="{ transform: `scaleX(${uploadProgress / 100})` }"></div>
            </div>
            <span class="upload-progress-label">{{ uploadProgress }}%</span>
          </div>
        </div>

        <!-- Files List -->
        <div class="items-list">
          <div v-if="currentFiles.length === 0" class="empty-state">
            <p>No files uploaded yet.</p>
            <small>Upload images or documents to access them from your other device.</small>
          </div>

          <div v-else class="table-container">
            <table class="data-table">
              <thead>
                <tr>
                  <th style="width: 45%;">Name</th>
                  <th style="width: 20%;">Size</th>
                  <th style="width: 20%;">Created At</th>
                  <th class="action-col" style="width: 15%;"></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="file in currentFiles" :key="file.id" :data-id="file.id">
                  <td class="title-cell">
                    <div class="file-icon-title">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" stroke-width="2"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path><polyline points="13 2 13 9 20 9"></polyline></svg>
                      <span class="item-title-text" dir="auto">{{ file.name }}</span>
                    </div>
                  </td>
                  <td class="file-size" dir="ltr">{{ formatBytes(file.size) }}</td>
                  <td class="item-time" dir="ltr">{{ formatDate(file.created_at) }}</td>
                  <td class="action-col">
                    <div class="btn-group-sm" style="display: flex; gap: 0.25rem;">
                      <button type="button" class="btn btn-secondary btn-xs download-file-btn" :disabled="downloadingFileId === file.id" title="Download" @click="downloadFile(file.id, file.name)">
                        <span>{{ downloadingFileId === file.id ? 'Fetching...' : '' }}</span>
                        <svg v-if="downloadingFileId !== file.id" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                      </button>
                      <button type="button" class="btn btn-danger-subtle btn-xs delete-file-btn" title="Delete" @click="deleteFile(file.id)">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>

    <!-- Unified Note Composer & Editor Modal Dialog -->
    <dialog ref="noteModalRef" class="note-dialog" aria-labelledby="note-dialog-title" @click="onModalBackdropClick($event, noteModalRef)">
      <div class="dialog-card">
        <div class="dialog-header">
          <h3 id="note-dialog-title" class="dialog-title">{{ modalMode === 'create' ? 'Create New Note' : 'View / Edit Note' }}</h3>
          <button type="button" class="dialog-close-btn" aria-label="Close note dialog" @click="closeNoteModal">&times;</button>
        </div>

        <form class="modal-form" @submit.prevent="handleNoteModalSubmit">
          <div class="form-group-sm">
            <label for="modal-note-title-input" class="form-label-sm">Title</label>
            <input
              type="text"
              id="modal-note-title-input"
              class="form-input form-input-sm"
              placeholder="Note Title (e.g. WiFi Code, Links)"
              maxlength="100"
              required
              v-model="modalNoteTitle"
            />
          </div>

          <div class="form-group-sm">
            <label for="modal-note-text-input" class="form-label-sm">Content</label>
            <textarea
              id="modal-note-text-input"
              class="form-input form-textarea-modal"
              placeholder="Type or paste your note content here..."
              rows="6"
              required
              v-model="modalNoteText"
            ></textarea>
          </div>

          <div class="dialog-footer">
            <!-- Create Action Button -->
            <button v-if="modalMode === 'create'" type="submit" class="btn btn-primary btn-sm" :disabled="isSavingNote">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              <span>{{ isSavingNote ? 'Creating...' : 'Create Note' }}</span>
            </button>

            <!-- Save Changes Button (Edit Mode) -->
            <button v-if="modalMode === 'edit'" type="button" class="btn btn-primary btn-sm" :disabled="isSavingNote" @click="saveNoteEdits">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
              <span>{{ isSavingNote ? 'Saving...' : 'Save Changes' }}</span>
            </button>

            <!-- Copy Button (Edit Mode) -->
            <button v-if="modalMode === 'edit'" type="button" class="btn btn-secondary btn-sm" @click="copyNoteContent">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
              <span>{{ copyBtnText }}</span>
            </button>

            <!-- Delete Button (Edit Mode) -->
            <button v-if="modalMode === 'edit'" type="button" class="btn btn-danger btn-sm" :disabled="isDeletingNote" @click="deleteActiveNote">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              <span>Delete Note</span>
            </button>
          </div>
        </form>
      </div>
    </dialog>

    <!-- Custom Confirm Dialog -->
    <dialog ref="confirmDialogRef" class="note-dialog" aria-labelledby="confirm-dialog-title" @click="onModalBackdropClick($event, confirmDialogRef)" @cancel="handleConfirmCancelled">
      <div class="dialog-card confirm-dialog-card">
        <div class="dialog-header confirm-dialog-header">
          <div class="confirm-icon-box">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-warning)" stroke-width="2" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
          </div>
          <h3 id="confirm-dialog-title" class="dialog-title confirm-dialog-title">{{ confirmTitle }}</h3>
        </div>
        <div class="confirm-dialog-body">
          {{ confirmMessage }}
        </div>
        <div class="dialog-footer confirm-dialog-footer">
          <button type="button" class="btn btn-secondary btn-sm" @click="handleConfirmResponse(false)">Cancel</button>
          <button type="button" class="btn btn-primary btn-sm" @click="handleConfirmResponse(true)">Confirm</button>
        </div>
      </div>
    </dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import SessionBadge from '../components/SessionBadge.vue';
import { sessionService, noteService, fileService } from '../services';
import { showError, parseEdgeError } from '../services/errorDialog';
import { useSeo } from '../composables/useSeo';

useSeo({
  title: 'Active Session',
  description: 'Easy Copy active session workspace.',
  noindex: true,
});

const router = useRouter();

// Auth Check
const { session_name: sessionName } = sessionService.getCredentials();

if (!sessionService.hasToken()) {
  router.push('/sessions');
}

// Reactive Data
const currentSessionName = ref(sessionName || '');
const currentNotes = ref<any[]>([]);
const currentFiles = ref<any[]>([]);
const formattedTimeRemaining = ref('00:00');
const isLowTime = ref(false);
const isExpired = ref(false);

const totalFilesSize = computed(() =>
  currentFiles.value.reduce((sum, file) => sum + (file.size || 0), 0)
);

let timerInterval: any = null;

// File Upload / Download States
const fileInputRef = ref<HTMLInputElement | null>(null);
const isUploadingFile = ref(false);
const uploadProgress = ref(0);
const uploadingFileName = ref('');
const uploadingFileSize = ref(0);
const downloadingFileId = ref<string | null>(null);

// Modal Dialog Refs
const noteModalRef = ref<HTMLDialogElement | null>(null);
const confirmDialogRef = ref<HTMLDialogElement | null>(null);

// Note Modal State
const modalMode = ref<'create' | 'edit'>('create');
const activeModalNoteId = ref<string | null>(null);
const modalNoteTitle = ref('');
const modalNoteText = ref('');
const isSavingNote = ref(false);
const isDeletingNote = ref(false);
const copyBtnText = ref('Copy Content');

// Confirm Modal Promise Resolver State
const confirmTitle = ref('Confirm Action');
const confirmMessage = ref('Are you sure you want to proceed?');
let confirmResolver: ((value: boolean) => void) | null = null;

function customConfirm(message: string, title: string = 'Confirm Action'): Promise<boolean> {
  return new Promise((resolve) => {
    confirmMessage.value = message;
    confirmTitle.value = title;
    confirmResolver = resolve;
    if (confirmDialogRef.value) {
      confirmDialogRef.value.showModal();
    } else {
      resolve(window.confirm(message));
    }
  });
}

function handleConfirmResponse(response: boolean) {
  if (confirmDialogRef.value) {
    confirmDialogRef.value.close();
  }
  if (confirmResolver) {
    confirmResolver(response);
    confirmResolver = null;
  }
}

function handleConfirmCancelled() {
  handleConfirmResponse(false);
}

function onModalBackdropClick(event: MouseEvent, dialogEl: HTMLDialogElement | null) {
  if (dialogEl && event.target === dialogEl) {
    if (dialogEl === confirmDialogRef.value) {
      handleConfirmResponse(false);
    } else {
      dialogEl.close();
    }
  }
}

// Lifecycle Hooks
onMounted(() => {
  loadWorkspaceData();
});

onUnmounted(() => {
  if (timerInterval) clearInterval(timerInterval);
});



// Load Session Data
async function loadWorkspaceData() {
  try {
    const { data, error } = await sessionService.get();

    if (error || !data || !data.session) {
      sessionService.clearSession();
      const msg = await parseEdgeError(error);
      showError(msg);
      setTimeout(() => { router.push('/sessions'); }, 2000);
      return;
    }

    const session = data.session;
    currentSessionName.value = session.name || sessionName;
    currentNotes.value = data.notes || [];
    currentFiles.value = data.files || [];

    startCountdownTimer(session.end_at);
  } catch (err) {
    console.error('Workspace load error:', err);
    sessionService.clearSession();
    const msg = await parseEdgeError(err);
    showError(msg);
    setTimeout(() => { router.push('/sessions'); }, 2000);
  }
}

// Countdown Timer
function startCountdownTimer(endAtIso: string) {
  if (timerInterval) clearInterval(timerInterval);

  function updateTimer() {
    const end = new Date(endAtIso).getTime();
    const now = new Date().getTime();
    const diff = end - now;

    if (diff <= 0) {
      formattedTimeRemaining.value = '00:00';
      isLowTime.value = false;
      isExpired.value = true;
      clearInterval(timerInterval);
      sessionService.clearSession();
      return;
    }

    const minutes = Math.floor(diff / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    isLowTime.value = minutes <= 5;
    formattedTimeRemaining.value = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  updateTimer();
  timerInterval = setInterval(updateTimer, 1000);
}

// End Session
async function confirmEndSession() {
  const confirmed = await customConfirm(
    'Are you sure you want to end this session? All uploaded files and text notes will be permanently purged immediately.',
    'End Active Session'
  );
  if (confirmed) {
    try {
      await sessionService.delete();
    } catch (err) {
      console.error('Error ending session:', err);
    } finally {
      sessionService.clearSession();
      router.push('/sessions');
    }
  }
}

// Note Modal Handlers
function openCreateNoteModal() {
  if (currentNotes.value.length >= 5) {
    showError('You have reached the maximum limit of 5 notes for this session.');
    return;
  }
  modalMode.value = 'create';
  activeModalNoteId.value = null;
  modalNoteTitle.value = '';
  modalNoteText.value = '';

  if (noteModalRef.value) {
    noteModalRef.value.showModal();
  }
}

async function openEditNoteModal(noteId: string) {
  modalMode.value = 'edit';
  activeModalNoteId.value = noteId;
  copyBtnText.value = 'Copy Content';

  const localNote = currentNotes.value.find((n) => n.id === noteId);

  if (localNote && localNote.text) {
    modalNoteTitle.value = localNote.title || '';
    modalNoteText.value = localNote.text || '';
    if (noteModalRef.value) noteModalRef.value.showModal();
    return;
  }

  modalNoteTitle.value = localNote ? localNote.title : '';
  modalNoteText.value = 'Fetching content...';

  if (noteModalRef.value) noteModalRef.value.showModal();

  try {
    const { data, error } = await noteService.get(noteId);
    if (error || !data || !data.data) {
      showError('Failed to fetch note content.');
      closeNoteModal();
      return;
    }

    const note = data.data;
    if (localNote) localNote.text = note.text;
    modalNoteTitle.value = note.title || '';
    modalNoteText.value = note.text || '';
  } catch (err) {
    console.error('Fetch note error:', err);
    showError('Failed to fetch note.');
    closeNoteModal();
  }
}

function closeNoteModal() {
  if (noteModalRef.value) {
    noteModalRef.value.close();
  }
}

async function handleNoteModalSubmit() {
  const title = modalNoteTitle.value.trim();
  const text = modalNoteText.value.trim();

  if (!title || title.length > 100) {
    showError('Note title must be between 1 and 100 characters.');
    return;
  }
  if (!text) {
    showError('Note content cannot be empty.');
    return;
  }

  if (modalMode.value === 'create') {
    if (currentNotes.value.length >= 5) {
      showError('You have reached the maximum limit of 5 notes for this session.');
      return;
    }

    isSavingNote.value = true;

    try {
      const { data, error } = await noteService.post(title, text);
      if (error) {
        let errorMsg = 'Failed to create note.';
        if (typeof error === 'object' && error !== null && 'message' in error) {
          errorMsg = (error as any).message;
        } else if (typeof error === 'string') {
          errorMsg = error;
        }
        showError(errorMsg);
      } else {
        const resData = (data as any)?.data || data || {};
        const noteId = resData.id || resData.data?.id;

        if (!noteId) {
          await loadWorkspaceData();
        } else {
          currentNotes.value.push({
            id: noteId,
            title: resData.title || title,
            text: resData.text || text,
            created_at: resData.created_at || new Date().toISOString(),
          });
        }
        closeNoteModal();
      }
    } catch (err: any) {
      showError(err.message || 'An error occurred while creating the note.');
    } finally {
      isSavingNote.value = false;
    }
  }
}

async function saveNoteEdits() {
  if (!activeModalNoteId.value) return;

  const title = modalNoteTitle.value.trim();
  const text = modalNoteText.value.trim();

  if (!title || title.length > 100) {
    showError('Note title must be between 1 and 100 characters.');
    return;
  }
  if (!text) {
    showError('Note content cannot be empty.');
    return;
  }

  isSavingNote.value = true;

  try {
    const { error } = await noteService.patch(activeModalNoteId.value, title, text);
    if (error) {
      showError('Failed to save changes.');
    } else {
      const noteObj = currentNotes.value.find((n) => n.id === activeModalNoteId.value);
      if (noteObj) {
        noteObj.title = title;
        noteObj.text = text;
      }
      closeNoteModal();
    }
  } catch (err: any) {
    showError(err.message || 'An error occurred while saving the note.');
  } finally {
    isSavingNote.value = false;
  }
}

function copyNoteContent() {
  const textToCopy = modalNoteText.value || '';
  navigator.clipboard.writeText(textToCopy).then(() => {
    copyBtnText.value = 'Copied!';
    setTimeout(() => { copyBtnText.value = 'Copy Content'; }, 2000);
  }).catch(() => {
    showError('Failed to copy note content.');
  });
}

async function deleteActiveNote() {
  if (!activeModalNoteId.value) return;
  if (!(await customConfirm('Are you sure you want to delete this note?'))) return;

  isDeletingNote.value = true;
  try {
    const { error } = await noteService.delete(activeModalNoteId.value);
    if (error) {
      showError('Failed to delete note.');
    } else {
      currentNotes.value = currentNotes.value.filter((n) => n.id !== activeModalNoteId.value);
      closeNoteModal();
    }
  } catch (err) {
    showError('Error deleting note.');
  } finally {
    isDeletingNote.value = false;
  }
}

// File Operations
function triggerFileInput() {
  if (fileInputRef.value) {
    fileInputRef.value.click();
  }
}

function onFileSelected(event: Event) {
  const target = event.target as HTMLInputElement;
  if (target.files && target.files[0]) {
    uploadFile(target.files[0]);
    target.value = '';
  }
}

async function uploadFile(file: File) {
  if (file.size > 50 * 1024 * 1024) {
    showError('File size exceeds the 50MB limit.');
    return;
  }

  if (totalFilesSize.value + file.size > 100 * 1024 * 1024) {
    showError('Session file storage limit (100MB) exceeded.');
    return;
  }

  isUploadingFile.value = true;
  uploadProgress.value = 0;
  uploadingFileName.value = file.name;
  uploadingFileSize.value = file.size;

  try {
    const { data, error } = await fileService.post(file, (pct) => {
      uploadProgress.value = pct;
    });
    if (error) {
      let errorMsg = 'Failed to upload file.';
      if (typeof error === 'object' && error !== null && 'message' in error) {
        errorMsg = (error as any).message;
      } else if (typeof error === 'string') {
        errorMsg = error;
      }
      showError(errorMsg);
    } else {
      const resData = (data as any)?.data || data || {};
      const fileId = resData.id || resData.data?.id;

      if (!fileId) {
        await loadWorkspaceData();
      } else {
        currentFiles.value.push({
          id: fileId,
          name: resData.name || file.name,
          size: resData.size || file.size,
          created_at: resData.created_at || new Date().toISOString(),
        });
      }
    }
  } catch (err) {
    showError('Error uploading file.');
  } finally {
    isUploadingFile.value = false;
    uploadProgress.value = 0;
    uploadingFileName.value = '';
    uploadingFileSize.value = 0;
  }
}

async function downloadFile(fileId: string, fileName: string) {
  downloadingFileId.value = fileId;

  try {
    const { data, error } = await fileService.get(fileId);
    if (error || !data || !data.fileUrl) {
      showError('Failed to generate download URL.');
    } else {
      const a = document.createElement('a');
      a.href = data.fileUrl;
      a.download = fileName || 'download';
      a.target = '_blank';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  } catch (err) {
    showError('Error downloading file.');
  } finally {
    downloadingFileId.value = null;
  }
}

async function deleteFile(fileId: string) {
  if (!(await customConfirm('Are you sure you want to delete this file?'))) return;

  try {
    const { error } = await fileService.delete(fileId);
    if (error) {
      showError('Failed to delete file.');
    } else {
      currentFiles.value = currentFiles.value.filter((f) => f.id !== fileId);
    }
  } catch (err) {
    showError('Error deleting file.');
  }
}

// Utility Helpers
function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function formatDate(isoString: string): string {
  if (!isoString) return '--';
  const date = new Date(isoString);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
</script>

<style scoped>
.session-data-container {
  padding: 2rem 1.5rem 3.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.session-header-bar {
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 1.25rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

@media (min-width: 768px) {
  .session-header-bar {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

.session-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.4rem;
}

.session-name-title {
  font-family: var(--font-mono);
  font-size: 1.45rem;
  font-weight: 600;
  letter-spacing: -0.015em;
}

.session-timer-box {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.1rem;
}

@media (min-width: 768px) {
  .session-timer-box {
    align-items: center;
  }
}

.timer-label {
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--text-muted);
}

.timer-digits {
  font-family: var(--font-mono);
  font-size: 1.75rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--accent-primary);
  transition: color 0.3s ease;
}

.timer-digits--low {
  color: var(--accent-warning);
}

.low-time-banner {
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
  background-color: var(--accent-warning-tint);
  border: 1px solid var(--accent-warning-border);
  border-radius: var(--radius-md);
  padding: 0.8rem 1rem;
  font-size: 0.875rem;
  color: var(--text-primary);
  line-height: 1.5;
}

.low-time-banner strong {
  color: var(--accent-warning);
}

.expired-state {
  display: flex;
  justify-content: center;
  padding: 2rem 0;
}

.expired-card {
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 2.5rem 2rem;
  max-width: 520px;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  text-align: center;
}

.expired-title {
  font-size: 1.45rem;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.expired-desc {
  font-size: 0.95rem;
  line-height: 1.6;
}

.expired-actions {
  margin-top: 0.5rem;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.workspace-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
}

@media (min-width: 960px) {
  .workspace-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

.workspace-pane {
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 1.35rem;
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
  min-height: 420px;
}

.pane-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
  padding-bottom: 0.9rem;
  border-bottom: 1px solid var(--border-subtle);
}

.pane-title-group {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  flex-wrap: wrap;
}

.pane-title-group h2 {
  font-size: 1.1rem;
  font-weight: 600;
}

.pane-actions {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.3rem;
}

.limit-hint {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.capacity-pill {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--text-secondary);
  background-color: var(--bg-surface-subtle);
  border: 1px solid var(--border-subtle);
  padding: 0.15rem 0.55rem;
  border-radius: var(--radius-full);
}

.pill-emerald {
  color: var(--accent-primary);
  background-color: var(--accent-primary-tint);
  border-color: var(--accent-primary-border);
}

.items-list {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.upload-progress {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 0.75rem 0.85rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  background-color: var(--bg-root);
}

.upload-file-info {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.upload-file-details {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  min-width: 0;
}

.upload-file-name {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.upload-file-size {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--text-muted);
}

.upload-percentage-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.upload-progress-track {
  flex: 1;
  height: 8px;
  border-radius: var(--radius-full);
  background-color: var(--accent-primary-tint);
  overflow: hidden;
}

.upload-progress-fill {
  height: 100%;
  border-radius: var(--radius-full);
  background-color: var(--accent-primary);
  transform-origin: left center;
  transform: scaleX(0);
  transition: transform 0.15s ease;
}

.upload-progress-label {
  font-family: var(--font-mono);
  font-size: 0.8rem;
  color: var(--accent-primary);
  white-space: nowrap;
}

.empty-state {
  margin: auto;
  text-align: center;
  padding: 2.5rem 1.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: var(--text-muted);
}

.empty-state p {
  font-weight: 500;
  color: var(--text-secondary);
}

.empty-state small {
  margin-top: 0.3rem;
  font-size: 0.825rem;
}

.table-container {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.data-table th,
.data-table td {
  padding: 0.7rem 0.5rem;
  text-align: left;
  border-bottom: 1px solid var(--border-subtle);
}

.data-table th {
  font-size: 0.75rem;
  color: var(--text-muted);
  font-weight: 600;
}

.item-title-text {
  font-weight: 500;
  color: var(--text-primary);
}

.item-time,
.file-size {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: var(--text-secondary);
}

.file-icon-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.action-col {
  text-align: right !important;
}

.btn-xs {
  min-height: 40px;
  padding: 0.3rem 0.75rem;
  font-size: 0.8rem;
}

.btn-danger-subtle {
  background-color: var(--accent-danger-tint);
  color: var(--accent-danger);
  border: 1px solid var(--accent-danger-border);
}

.btn-danger-subtle:hover {
  background-color: var(--accent-danger-hover);
  border-color: var(--accent-danger-hover);
  color: #ffffff;
}

/* Modals */
.note-dialog {
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  background-color: var(--bg-surface);
  color: var(--text-primary);
  padding: 0;
  max-width: 560px;
  width: 92%;
  box-shadow: var(--shadow-overlay);
  margin: auto;
}

.note-dialog::backdrop {
  background: var(--backdrop-overlay);
}

.dialog-card {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--border-subtle);
}

.dialog-title {
  font-size: 1.15rem;
  font-weight: 600;
  color: var(--text-primary);
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-group-sm {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.form-label-sm {
  font-size: 0.825rem;
  font-weight: 500;
  color: var(--text-secondary);
}

.form-input-sm {
  padding: 0.55rem 0.85rem;
  font-size: 0.9rem;
}

.form-textarea-modal {
  resize: vertical;
  min-height: 140px;
  line-height: 1.5;
  font-family: var(--font-sans);
}

.dialog-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 0.65rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--border-subtle);
}

.confirm-dialog-card {
  max-width: 440px;
  margin: auto;
}

.confirm-dialog-header {
  justify-content: flex-start;
  gap: 0.75rem;
}

.confirm-icon-box {
  width: 34px;
  height: 34px;
  border-radius: var(--radius-md);
  background-color: var(--accent-warning-tint);
  border: 1px solid var(--accent-warning-border);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.confirm-dialog-title {
  margin: 0;
}

.confirm-dialog-body {
  font-size: 0.9375rem;
  line-height: 1.55;
  color: var(--text-secondary);
}

.confirm-dialog-footer {
  border-top: none;
  padding-top: 0.25rem;
}
</style>
