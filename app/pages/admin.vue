<script setup lang="ts">
import { adminCopy as copy } from '~/data/admin'
import { site } from '~/data/site'

useSeoMeta({ title: `${copy.pageTitle} | ${site.name}`, robots: 'noindex, nofollow' })

const admin = useAdminBookings()
const { session, hasFailed, refresh } = admin

onMounted(refresh)
</script>

<template>
  <AdminLogin v-if="session === 'signedOut'" @signed-in="refresh" />
  <AdminDashboard v-else-if="session === 'signedIn'" :admin="admin" />
  <main v-else class="admin-wait">
    <template v-if="hasFailed">
      <p class="form-error" role="alert">{{ copy.loadFailed }}</p>
      <button type="button" class="btn btn--outline" @click="refresh">{{ copy.refresh }}</button>
    </template>
    <p v-else role="status">{{ copy.loading }}</p>
  </main>
</template>

<style scoped>
.admin-wait {
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 16px;
  min-height: 100dvh;
  color: var(--color-text-muted);
}
</style>
