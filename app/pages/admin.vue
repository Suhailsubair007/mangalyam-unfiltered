<script setup lang="ts">
import { adminCopy as copy } from '~/data/admin'
import { site } from '~/data/site'

useSeoMeta({ title: `${copy.pageTitle} | ${site.name}`, robots: 'noindex, nofollow' })

const admin = useAdminBookings()
const { session, hasFailed, refresh } = admin

onMounted(refresh)
</script>

<template>
  <div class="admin-page">
    <Transition name="screen" mode="out-in">
      <AdminLogin v-if="session === 'signedOut'" @signed-in="refresh" />
      <AdminDashboard v-else-if="session === 'signedIn'" :admin="admin" />
      <main v-else class="admin-wait">
        <template v-if="hasFailed">
          <p class="form-error" role="alert">{{ copy.loadFailed }}</p>
          <button type="button" class="btn btn--outline" @click="refresh">
            {{ copy.refresh }}
          </button>
        </template>
        <p v-else class="admin-wait__loading" role="status">
          <AdminSpinner />
          <span class="visually-hidden">{{ copy.loading }}</span>
        </p>
      </main>
    </Transition>
  </div>
</template>

<style scoped>
/* One background for every screen, so nothing flashes while they fade. */
.admin-page {
  min-height: 100dvh;
  background: var(--color-ivory-deep);
}

.admin-wait {
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 16px;
  min-height: 100dvh;
}

/* Only appears when loading takes a moment, so quick loads don't flash. */
.admin-wait__loading {
  font-size: 1.6rem;
  color: var(--color-burgundy);
  animation: wait-in 200ms 250ms var(--ease) backwards;
}

@keyframes wait-in {
  from {
    opacity: 0;
  }
}

.screen-enter-active,
.screen-leave-active {
  transition: opacity 180ms var(--ease);
}

.screen-enter-from,
.screen-leave-to {
  opacity: 0;
}
</style>
