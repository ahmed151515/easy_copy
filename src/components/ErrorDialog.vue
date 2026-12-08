<template>
  <dialog id="error-dialog" aria-labelledby="dialog-title-id" aria-describedby="dialog-desc-id" ref="dialogRef" @click="onBackdropClick">
    <div class="dialog-header">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent-danger)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="8" x2="12" y2="12"></line>
        <line x1="12" y1="16" x2="12.01" y2="16"></line>
      </svg>
      <h3 id="dialog-title-id" class="dialog-title">Notice</h3>
    </div>
    <div id="dialog-desc-id" class="dialog-body">
      An error occurred while processing your request.
    </div>
    <div class="dialog-footer">
      <button type="button" class="btn btn-secondary" @click="closeDialog">Close</button>
    </div>
  </dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const dialogRef = ref<HTMLDialogElement | null>(null);

function closeDialog() {
  if (dialogRef.value) {
    dialogRef.value.close();
  }
}

function onBackdropClick(event: MouseEvent) {
  if (dialogRef.value && event.target === dialogRef.value) {
    dialogRef.value.close();
  }
}
</script>
