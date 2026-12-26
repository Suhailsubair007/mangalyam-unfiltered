<script setup lang="ts">
import { adminCopy } from '~/data/admin'
import { site } from '~/data/site'

const emit = defineEmits<{ signedIn: [] }>()
const { login: copy } = adminCopy

const messagesByStatus: Record<number, string> = {
  401: copy.wrong,
  403: copy.notAdmin,
  429: copy.tooMany,
}

const photo = photoUrl('booking', 1080)

const email = ref('')
const password = ref('')
const isPasswordShown = ref(false)
const isSending = ref(false)
const error = ref('')
const formElement = useTemplateRef('form')

async function signIn() {
  if (isSending.value) return
  isSending.value = true
  error.value = ''
  try {
    await $fetch('/api/admin/login', {
      method: 'POST',
      body: { email: email.value, password: password.value },
    })
    // Keeps the button busy until the bookings replace this screen.
    emit('signedIn')
  } catch (failure) {
    const { statusCode = 0 } = failure as { statusCode?: number }
    error.value = messagesByStatus[statusCode] ?? copy.failed
    password.value = ''
    isSending.value = false
    formElement.value?.querySelector<HTMLElement>('[name="login-password"]')?.focus()
  }
}
</script>

<template>
  <main class="login">
    <div class="login__photo" :style="{ backgroundImage: `url('${photo}')` }">
      <p class="login__tagline">{{ site.tagline }}</p>
    </div>

    <div class="login__panel">
      <a href="/" class="login__brand"><BrandMark :size="48" /></a>

      <div class="login__content">
        <h1 class="login__heading">{{ copy.heading }}</h1>
        <p class="login__intro">{{ copy.intro }}</p>

        <form ref="form" class="login__form" method="post" @submit.prevent="signIn">
          <BookingField
            v-model="email"
            name="login-email"
            type="email"
            autocomplete="username"
            required
            autofocus
            :label="copy.email"
            :invalid="!!error"
          />
          <div class="login__password">
            <BookingField
              v-model="password"
              name="login-password"
              :type="isPasswordShown ? 'text' : 'password'"
              autocomplete="current-password"
              autocapitalize="off"
              spellcheck="false"
              required
              :label="copy.password"
              :invalid="!!error"
            />
            <button
              type="button"
              class="login__toggle"
              :aria-pressed="isPasswordShown"
              :aria-label="copy.showPassword"
              @click="isPasswordShown = !isPasswordShown"
            >
              {{ isPasswordShown ? copy.hide : copy.show }}
            </button>
          </div>

          <Transition name="error">
            <p v-if="error" class="login__error" role="alert">{{ error }}</p>
          </Transition>

          <button type="submit" class="btn btn--primary login__submit" :aria-disabled="isSending">
            <AdminSpinner v-if="isSending" />
            {{ isSending ? copy.sending : copy.submit }}
          </button>
        </form>
      </div>

      <a href="/" class="login__back">{{ copy.back }}</a>
    </div>
  </main>
</template>

<style scoped>
/* ---------- Full page: photo on one side, form on the other ---------- */

.login {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  min-height: 100dvh;
  background: var(--color-field);
}

.login__photo {
  position: relative;
  display: flex;
  align-items: flex-end;
  padding: clamp(32px, 4vw, 56px);
  background: var(--color-burgundy-dark) 50% 25% / cover no-repeat;
}

.login__photo::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgb(70 10 18 / 0.88), rgb(89 16 25 / 0) 55%);
}

.login__tagline {
  position: relative;
  max-width: 17ch;
  font-family: var(--font-serif);
  font-size: clamp(2.2rem, 3.6vw, 3.4rem);
  font-weight: 500;
  line-height: 1.05;
  color: var(--color-ivory);
}

.login__panel {
  display: flex;
  flex-direction: column;
  padding: 32px clamp(20px, 5vw, 72px);
}

.login__brand {
  align-self: flex-start;
  text-decoration: none;
}

.login__content {
  width: min(400px, 100%);
  margin: auto;
  padding-block: 40px;
  animation: login-rise 420ms var(--ease) backwards;
}

.login__heading {
  font-family: var(--font-serif);
  font-size: 2.6rem;
  font-weight: 600;
  line-height: 1.1;
  color: var(--color-burgundy);
}

.login__intro {
  margin-top: 8px;
  color: var(--color-text-muted);
}

.login__form {
  display: grid;
  gap: 18px;
  margin-top: 32px;
}

.login__form :deep(input) {
  transition:
    border-color 160ms var(--ease),
    box-shadow 160ms var(--ease);
}

.login__password {
  position: relative;
}

.login__password :deep(input) {
  padding-right: 72px;
}

.login__toggle {
  position: absolute;
  right: 4px;
  bottom: 4px;
  height: 40px;
  padding: 0 12px;
  border: 0;
  border-radius: var(--radius-sm);
  background: none;
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--color-burgundy);
  cursor: pointer;
}

.login__toggle:hover {
  background: var(--color-ivory-deep);
}

.login__error {
  padding: 10px 14px;
  border-radius: var(--radius);
  background: rgb(163 23 42 / 0.08);
  font-size: 0.92rem;
  line-height: 1.4;
  color: var(--color-error);
}

.login__submit {
  margin-top: 4px;
}

.login__submit[aria-disabled='true'] {
  cursor: progress;
}

.login__back {
  align-self: center;
  font-size: 0.92rem;
  color: var(--color-text-muted);
  text-underline-offset: 4px;
}

.error-enter-active {
  transition:
    opacity 200ms var(--ease),
    transform 200ms var(--ease);
}

.error-enter-from {
  opacity: 0;
  transform: translateY(-6px);
}

@keyframes login-rise {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
}

/* Phones and small tablets: the form takes the whole screen. */
@media (max-width: 859px) {
  .login {
    grid-template-columns: minmax(0, 1fr);
  }

  .login__photo {
    display: none;
  }

  .login__panel {
    padding-block: 24px;
  }
}
</style>
