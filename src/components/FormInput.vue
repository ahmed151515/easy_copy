<template>
  <div class="form-group">
    <label v-if="label" :for="id" class="form-label">
      <span>{{ label }}</span>
      <span v-if="required" class="required-star" aria-hidden="true">*</span>
    </label>
    <div class="input-wrapper">
      <input
        :id="id"
        :name="name"
        :type="computedType"
        :class="['form-input', isPassword ? 'has-toggle' : '']"
        :placeholder="placeholder"
        :minlength="minlength"
        :maxlength="maxlength"
        :required="required"
        :autocomplete="autocomplete"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="ariaDescribedBy"
        :value="modelValue"
        @input="onInput"
      />
      <button
        v-if="isPassword"
        type="button"
        :id="`${id}-toggle-btn`"
        class="password-toggle-btn"
        aria-label="Toggle password visibility"
        @click.prevent="togglePassword"
      >
        <span v-if="!showPassword" class="eye-icon" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
            <circle cx="12" cy="12" r="3"></circle>
          </svg>
        </span>
        <span v-else class="eye-off-icon" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
            <line x1="1" y1="1" x2="23" y2="23"></line>
          </svg>
        </span>
      </button>
    </div>
    <span v-if="helpText" class="field-help" :id="helpTextId">{{ helpText }}</span>
    <span v-if="error" class="field-error" :id="errorId" role="alert">{{ error }}</span>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

const props = withDefaults(
  defineProps<{
    id: string;
    name: string;
    type?: 'text' | 'password';
    label?: string;
    placeholder?: string;
    required?: boolean;
    minlength?: number;
    maxlength?: number;
    helpText?: string;
    error?: string;
    modelValue?: string;
    autocomplete?: string;
  }>(),
  {
    type: 'text',
    placeholder: '',
    required: false,
    modelValue: '',
    autocomplete: 'off',
  }
);

const helpTextId = props.helpText ? `${props.id}-help` : undefined;
const errorId = props.error ? `${props.id}-error` : undefined;
const ariaDescribedBy = [props.helpText ? helpTextId : undefined, props.error ? errorId : undefined]
  .filter(Boolean)
  .join(' ') || undefined;

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();

const isPassword = computed(() => props.type === 'password');
const showPassword = ref(false);

const computedType = computed(() => {
  if (isPassword.value) {
    return showPassword.value ? 'text' : 'password';
  }
  return props.type;
});

function togglePassword() {
  showPassword.value = !showPassword.value;
}

function onInput(event: Event) {
  const target = event.target as HTMLInputElement;
  emit('update:modelValue', target.value);
}
</script>
