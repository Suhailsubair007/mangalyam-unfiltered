<script setup lang="ts">
import { adminCopy as copy, type AdminView } from '~/data/admin'

defineProps<{ admin: ReturnType<typeof useAdminBookings> }>()

const viewNames = Object.keys(copy.views) as AdminView[]

// Kept in the URL, so refreshing the page or going back stays in the same place.
const route = useRoute()
const view = computed<AdminView>(
  () => viewNames.find((name) => name === route.query.view) ?? 'bookings',
)

const { notice } = useAdminNotice()
</script>

<template>
  <div class="shell">
    <AdminSidebar :admin="admin" :view="view" />

    <main class="shell__main">
      <div class="shell__inner">
        <Transition name="view" mode="out-in">
          <AdminPhotos v-if="view === 'photos'" :request="admin.request" />
          <AdminBookings v-else :admin="admin" />
        </Transition>
      </div>
    </main>

    <div class="shell__notice-area" role="status">
      <Transition name="notice">
        <p v-if="notice" class="shell__notice">{{ notice }}</p>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.shell {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  min-height: 100dvh;
}

.shell__inner {
  max-width: 1120px;
  margin-inline: auto;
}

.shell__main {
  min-width: 0;
  padding: 32px clamp(16px, 4vw, 32px) 96px;
}

.view-enter-active,
.view-leave-active {
  transition: opacity 140ms var(--ease);
}

.view-enter-from,
.view-leave-to {
  opacity: 0;
}

/* ---------- Notice ---------- */

.shell__notice-area {
  position: fixed;
  inset: auto 16px 24px;
  z-index: 20;
  display: flex;
  justify-content: center;
  pointer-events: none;
}

.shell__notice {
  padding: 12px 20px;
  border-radius: var(--radius-lg);
  background: var(--color-text);
  color: var(--color-ivory);
  font-size: 0.95rem;
  box-shadow: 0 16px 40px -16px rgb(41 10 14 / 0.5);
}

.notice-enter-active,
.notice-leave-active {
  transition:
    opacity 220ms var(--ease),
    transform 220ms var(--ease);
}

.notice-enter-from,
.notice-leave-to {
  opacity: 0;
  transform: translateY(12px);
}

/* The sidebar becomes a bar at the top. */
@media (max-width: 959px) {
  .shell {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto 1fr;
  }
}
</style>
