<script setup lang="ts">
import {
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogRoot,
  AlertDialogTitle,
  AlertDialogTrigger,
} from 'reka-ui'
import { adminCopy } from '~/data/admin'

const { signOut: copy } = adminCopy
const props = defineProps<{ email: string; signOut: () => Promise<void> }>()

const isOpen = ref(false)
const isSending = ref(false)
const hasFailed = ref(false)

watch(isOpen, () => (hasFailed.value = false))

async function confirm() {
  if (isSending.value) return
  isSending.value = true
  hasFailed.value = false
  try {
    await props.signOut()
    isOpen.value = false
  } catch {
    hasFailed.value = true
  } finally {
    isSending.value = false
  }
}
</script>

<template>
  <AlertDialogRoot v-model:open="isOpen">
    <AlertDialogTrigger class="sign-out" :title="copy.button">
      <svg class="sign-out__icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H10" />
      </svg>
      <span class="sign-out__label">{{ copy.button }}</span>
    </AlertDialogTrigger>
    <AlertDialogPortal>
      <AlertDialogOverlay class="sign-out-overlay" />
      <AlertDialogContent class="sign-out-dialog">
        <AlertDialogTitle class="sign-out-dialog__title">{{ copy.heading }}</AlertDialogTitle>
        <AlertDialogDescription class="sign-out-dialog__text">
          {{ copy.text(email) }}
        </AlertDialogDescription>
        <p v-if="hasFailed" class="form-error" role="alert">{{ copy.failed }}</p>
        <div class="sign-out-dialog__actions">
          <AlertDialogCancel class="btn btn--outline">{{ copy.cancel }}</AlertDialogCancel>
          <!-- Not AlertDialogAction, which would close the dialog before the request ends. -->
          <button
            type="button"
            class="btn btn--primary"
            :aria-disabled="isSending"
            @click="confirm"
          >
            <AdminSpinner v-if="isSending" />
            {{ isSending ? copy.sending : copy.button }}
          </button>
        </div>
      </AlertDialogContent>
    </AlertDialogPortal>
  </AlertDialogRoot>
</template>

<style scoped>
.sign-out {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 46px;
  overflow: hidden;
  padding: 0 14px;
  border: 0;
  border-radius: var(--radius);
  background: none;
  font-size: 0.94rem;
  font-weight: 500;
  color: var(--color-burgundy);
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 160ms var(--ease);
}

.sign-out__icon {
  flex: none;
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentcolor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.sign-out:hover {
  background: var(--color-ivory-deep);
}

.sign-out-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgb(41 20 22 / 0.5);
}

.sign-out-dialog {
  position: fixed;
  inset: 0;
  z-index: 101;
  display: grid;
  gap: 8px;
  width: min(400px, 100vw - 40px);
  height: fit-content;
  margin: auto;
  padding: 28px;
  border-radius: 14px;
  background: var(--color-field);
  box-shadow: 0 40px 90px -30px rgb(41 10 14 / 0.6);
}

.sign-out-dialog:focus {
  outline: none;
}

.sign-out-dialog__title {
  font-family: var(--font-serif);
  font-size: 1.7rem;
  font-weight: 600;
  line-height: 1.15;
  color: var(--color-burgundy);
}

.sign-out-dialog__text {
  overflow-wrap: anywhere;
  color: var(--color-text-muted);
}

.sign-out-dialog__actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 16px;
}

.sign-out-dialog__actions .btn {
  gap: 8px;
  min-height: 44px;
  padding: 10px 20px;
}

/* ---------- Opening and closing ---------- */

.sign-out-overlay[data-state='open'] {
  animation: sign-out-fade 180ms var(--ease);
}

.sign-out-overlay[data-state='closed'] {
  animation: sign-out-fade 140ms var(--ease) reverse forwards;
}

.sign-out-dialog[data-state='open'] {
  animation: sign-out-pop 220ms var(--ease);
}

.sign-out-dialog[data-state='closed'] {
  animation: sign-out-pop 140ms var(--ease) reverse forwards;
}

@keyframes sign-out-fade {
  from {
    opacity: 0;
  }
}

@keyframes sign-out-pop {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.98);
  }
}

@media (max-width: 479px) {
  .sign-out-dialog__actions .btn {
    flex: 1 1 auto;
    padding-inline: 12px;
    white-space: nowrap;
  }
}
</style>
