<script setup lang="ts">
import { adminCopy } from '~/data/admin'

const emit = defineEmits<{ signedIn: [] }>()
const { login: copy } = adminCopy

const messagesByStatus: Record<number, string> = {
  401: copy.wrong,
  403: copy.notAdmin,
  429: copy.tooMany,
}

const email = ref('')
const password = ref('')
const isSending = ref(false)
const error = ref('')

async function signIn() {
  if (isSending.value) return
  isSending.value = true
  error.value = ''
  try {
    await $fetch('/api/admin/login', {
      method: 'POST',
      body: { email: email.value, password: password.value },
    })
    emit('signedIn')
  } catch (failure) {
    const { statusCode = 0 } = failure as { statusCode?: number }
    error.value = messagesByStatus[statusCode] ?? copy.failed
  } finally {
    password.value = ''
    isSending.value = false
  }
}
</script>

<template>
  <main class="login">
    <form class="login__card" method="post" @submit.prevent="signIn">
      <BrandMark :size="48" />
      <h1 class="login__heading">{{ copy.heading }}</h1>
      <BookingField
        v-model="email"
        name="login-email"
        type="email"
        autocomplete="username"
        required
        :label="copy.email"
        :invalid="!!error"
      />
      <BookingField
        v-model="password"
        name="login-password"
        type="password"
        autocomplete="current-password"
        required
        :label="copy.password"
        :invalid="!!error"
      />
      <p v-if="error" class="form-error" role="alert">{{ error }}</p>
      <button type="submit" class="btn btn--primary" :aria-disabled="isSending">
        {{ isSending ? copy.sending : copy.submit }}
      </button>
    </form>
  </main>
</template>

<style scoped>
.login {
  display: grid;
  place-items: center;
  min-height: 100dvh;
  padding: 24px var(--gutter);
}

.login__card {
  display: grid;
  gap: 18px;
  width: min(420px, 100%);
}

.login__heading {
  margin-top: 14px;
  font-family: var(--font-serif);
  font-size: 2.2rem;
  font-weight: 500;
  line-height: 1.1;
  color: var(--color-burgundy);
}
</style>
