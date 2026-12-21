<script setup lang="ts">
/** A labelled input with its error message. Other attributes are passed to the input. */
defineOptions({ inheritAttrs: false })

const props = defineProps<{
  name: string
  label: string
  /** Shown after the label in a lighter style, such as "(optional)". */
  labelNote?: string
  error?: string
  /** Marks the field invalid when its message is shown elsewhere. */
  invalid?: boolean
  /** Id of a hint that describes the field while it has no error of its own. */
  hintId?: string
  multiline?: boolean
}>()
const value = defineModel<string>({ required: true })

const id = `booking-${props.name}`
const errorId = `${id}-error`

const inputProps = computed(() => ({
  id,
  name: props.name,
  'aria-invalid': !!props.error || props.invalid,
  'aria-describedby': props.error ? errorId : props.hintId,
}))
</script>

<template>
  <div class="field" :class="{ 'field--wide': multiline }">
    <label :for="id">
      {{ label }} <span v-if="labelNote" class="field__note">{{ labelNote }}</span>
    </label>
    <textarea v-if="multiline" v-model="value" v-bind="{ ...inputProps, ...$attrs }" />
    <input v-else v-model="value" v-bind="{ ...inputProps, ...$attrs }" />
    <p v-if="error" :id="errorId" class="form-error">{{ error }}</p>
  </div>
</template>

<style scoped>
.field {
  display: grid;
  gap: 6px;
  min-width: 0;
}

.field--wide {
  grid-column: 1 / -1;
}

.field label {
  font-size: 0.92rem;
  font-weight: 500;
}

.field__note {
  font-weight: 400;
  color: var(--color-text-muted);
}

.field input,
.field textarea {
  width: 100%;
  min-height: 48px;
  padding: 11px 14px;
  border: 1px solid var(--color-field-border);
  border-radius: var(--radius);
  background: var(--color-field);
  font-size: 1rem;
}

.field textarea {
  min-height: 92px;
  resize: vertical;
}

.field ::placeholder {
  color: var(--color-field-placeholder);
}

.field input:focus-visible,
.field textarea:focus-visible {
  border-color: var(--color-burgundy);
  border-radius: var(--radius);
  box-shadow: 0 0 0 1px var(--color-burgundy);
}

.field [aria-invalid='true'] {
  border-color: var(--color-error);
}
</style>
