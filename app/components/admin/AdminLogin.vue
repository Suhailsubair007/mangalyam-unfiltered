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
    <div class="login__card">
      <NuxtImg
        :src="site.logo"
        alt=""
        class="login__logo"
        width="48"
        height="48"
        densities="x1 x2 x3"
        format="webp"
      />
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
  </main>
</template>

<style scoped>
.login {
  display: grid;
  align-content: center;
  justify-items: center;
  gap: 24px;
  min-height: 100dvh;
  padding: 32px 20px;
}

.login__card {
  width: min(420px, 100%);
  padding: 40px;
  border: 1px solid var(--color-border);
  border-radius: 14px;
  background: var(--color-field);
  box-shadow: 0 24px 60px -32px rgb(41 10 14 / 0.35);
  text-align: center;
  animation: login-rise 480ms var(--ease) backwards;
}

.login__logo {
  width: 56px;
  height: 56px;
  margin-inline: auto;
  border-radius: 50%;
}

.login__heading {
  margin-top: 18px;
  font-family: var(--font-serif);
  font-size: 2.1rem;
  font-weight: 600;
  line-height: 1.1;
  color: var(--color-burgundy);
}

.login__intro {
  margin-top: 6px;
  color: var(--color-text-muted);
}

.login__form {
  display: grid;
  gap: 18px;
  margin-top: 28px;
  text-align: left;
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
  font-size: 0.92rem;
  color: var(--color-text-muted);
  text-underline-offset: 4px;
  animation: login-rise 480ms 80ms var(--ease) backwards;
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

@media (max-width: 479px) {
  .login__card {
    padding: 32px 22px;
  }
}
</style>
