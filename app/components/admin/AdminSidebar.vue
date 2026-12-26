<script setup lang="ts">
import { adminCopy, type AdminView } from '~/data/admin'

const { sidebar: copy, views, navigationLabel } = adminCopy

const props = defineProps<{ admin: ReturnType<typeof useAdminBookings>; view: AdminView }>()
const { bookings, email, signOut } = props.admin

const viewNames = Object.keys(views) as AdminView[]

/** Line icons, drawn on a 24 by 24 grid. */
const icons: Record<AdminView, string> = {
  bookings: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',
  photos: 'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15 9h.01',
}

/** Remembered on this device. */
const isCollapsed = useCookie<boolean>('admin_menu_collapsed', {
  default: () => false,
  maxAge: 60 * 60 * 24 * 365,
  path: '/admin',
  sameSite: 'strict',
})

const waiting = computed(() => filterBookings(bookings.value, 'pending').length)
</script>

<template>
  <header class="side" :class="{ 'side--collapsed': isCollapsed }">
    <div class="side__panel">
      <a href="/" class="side__brand"><BrandMark :size="40" /></a>

      <nav class="side__nav" :aria-label="navigationLabel">
        <NuxtLink
          v-for="name in viewNames"
          :key="name"
          :to="{ query: name === 'bookings' ? {} : { view: name } }"
          class="side__link"
          active-class=""
          exact-active-class=""
          :title="isCollapsed ? views[name] : undefined"
          :aria-current="view === name ? 'page' : undefined"
        >
          <svg class="side__icon" viewBox="0 0 24 24" aria-hidden="true">
            <path :d="icons[name]" />
          </svg>
          <span class="side__text">{{ views[name] }}</span>
          <template v-if="name === 'bookings' && waiting">
            <span class="side__dot" aria-hidden="true" />
            <span class="side__count side__text">
              <span aria-hidden="true">{{ waiting }}</span>
              <span class="visually-hidden">{{ copy.waiting(waiting) }}</span>
            </span>
          </template>
        </NuxtLink>
      </nav>

      <div class="side__account">
        <div class="side__admin" :title="`${copy.signedInAs} ${email}`">
          <span class="side__avatar" aria-hidden="true">{{ email.charAt(0) }}</span>
          <div class="side__who side__text">
            <p class="side__small">{{ copy.signedInAs }}</p>
            <p class="side__email">{{ email }}</p>
          </div>
        </div>
        <AdminSignOut :email="email" :sign-out="signOut" />
        <button
          type="button"
          class="side__toggle"
          :title="isCollapsed ? copy.expand : undefined"
          :aria-expanded="!isCollapsed"
          @click="isCollapsed = !isCollapsed"
        >
          <svg class="side__icon side__chevron" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 7l-5 5 5 5M18 7l-5 5 5 5" />
          </svg>
          <span class="side__text">{{ isCollapsed ? copy.expand : copy.collapse }}</span>
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
/*
 * Every icon sits in the first 80px, so making the menu smaller only hides what is to the
 * right of them. Nothing else moves or wraps.
 */
.side {
  --side-time: 300ms;

  position: sticky;
  top: 0;
  z-index: 10;
  width: 272px;
  height: 100dvh;
  transition: width var(--side-time) var(--ease);
}

.side--collapsed {
  width: 80px;
}

.side__panel {
  display: flex;
  flex-direction: column;
  gap: 24px;
  height: 100%;
  padding: 24px 15px 16px 16px;
  overflow: hidden auto;
  border-right: 1px solid var(--color-border);
  background: var(--color-field);
  scrollbar-width: none;
}

.side__text,
.side :deep(.brand__name),
.side :deep(.brand__divider),
.side :deep(.sign-out__label) {
  white-space: nowrap;
  transition: opacity calc(var(--side-time) * 0.7) var(--ease);
}

.side__icon {
  flex: none;
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentcolor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.side__small {
  font-size: 0.8rem;
  line-height: 1.4;
}

.side__brand {
  flex: none;
  padding-inline: 4px;
  overflow: hidden;
  text-decoration: none;
}

/* ---------- Links ---------- */

.side__nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.side__link {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 46px;
  padding: 0 14px;
  overflow: hidden;
  border-radius: var(--radius);
  font-size: 0.95rem;
  font-weight: 500;
  color: var(--color-text-muted);
  text-decoration: none;
  transition:
    background-color 160ms var(--ease),
    color 160ms var(--ease);
}

.side__link:hover {
  background: var(--color-ivory);
  color: var(--color-burgundy);
}

.side__link[aria-current] {
  background: var(--color-ivory-deep);
  color: var(--color-burgundy);
}

.side__count {
  min-width: 24px;
  margin-left: auto;
  padding: 0 7px;
  border-radius: 12px;
  background: var(--color-burgundy);
  color: var(--color-ivory);
  font-size: 0.8rem;
  line-height: 24px;
  text-align: center;
}

/* Stands in for the count while the menu is small. */
.side__dot {
  position: absolute;
  top: 10px;
  left: 29px;
  width: 9px;
  height: 9px;
  border: 1.5px solid var(--color-field);
  border-radius: 50%;
  background: var(--color-burgundy);
  opacity: 0;
  transition: opacity var(--side-time) var(--ease);
}

/* ---------- Signed-in admin ---------- */

.side__account {
  display: grid;
  flex: none;
  grid-template-columns: minmax(0, 1fr);
  gap: 4px;
  margin-top: auto;
  padding-top: 16px;
  border-top: 1px solid var(--color-border);
}

.side__admin {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-inline: 4px;
  margin-bottom: 4px;
  overflow: hidden;
}

.side__avatar {
  display: grid;
  flex: none;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--color-booked);
  color: var(--color-burgundy);
  font-weight: 600;
  text-transform: uppercase;
}

.side__who {
  flex: none;
  width: 180px;
}

.side__who .side__small {
  color: var(--color-text-muted);
}

.side__email {
  overflow: hidden;
  font-size: 0.92rem;
  font-weight: 500;
  line-height: 1.4;
  text-overflow: ellipsis;
}

/* ---------- Smaller and bigger ---------- */

.side__toggle {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 46px;
  padding: 0 14px;
  overflow: hidden;
  border: 0;
  border-radius: var(--radius);
  background: none;
  font-size: 0.94rem;
  font-weight: 500;
  color: var(--color-text-muted);
  cursor: pointer;
  transition:
    background-color 160ms var(--ease),
    color 160ms var(--ease);
}

.side__toggle:hover {
  background: var(--color-ivory);
  color: var(--color-burgundy);
}

.side__chevron {
  transition: transform var(--side-time) var(--ease);
}

@media (min-width: 960px) {
  .side :deep(.brand) {
    gap: 10px;
  }

  .side :deep(.brand__name) {
    font-size: 1.2rem;
  }

  .side--collapsed .side__text,
  .side--collapsed :deep(.brand__name),
  .side--collapsed :deep(.brand__divider),
  .side--collapsed :deep(.sign-out__label) {
    opacity: 0;
  }

  .side--collapsed .side__dot {
    opacity: 1;
  }

  .side--collapsed .side__chevron {
    transform: rotate(180deg);
  }
}

/* ---------- Phones and small tablets: a bar at the top ---------- */

@media (max-width: 959px) {
  .side {
    width: auto;
    height: auto;
  }

  .side__panel {
    flex-flow: row wrap;
    align-items: center;
    gap: 6px 0;
    padding: 8px clamp(16px, 4vw, 32px);
    overflow: visible;
    border-right: 0;
    border-bottom: 1px solid var(--color-border);
  }

  .side__brand {
    padding-inline: 0;
  }

  .side__nav {
    flex: 1 1 100%;
    flex-direction: row;
    order: 1;
  }

  .side__link {
    flex: 1;
    justify-content: center;
  }

  .side__count {
    margin-left: 0;
  }

  .side__toggle {
    display: none;
  }

  .side .side__account {
    display: flex;
    align-items: center;
    gap: 4px;
    margin: 0 0 0 auto;
    padding: 0;
    border: 0;
  }

  .side :deep(.sign-out) {
    width: auto;
  }

  .side__who {
    width: auto;
    max-width: 260px;
  }

  .side__admin {
    margin-bottom: 0;
  }

  .side__avatar {
    width: 34px;
    height: 34px;
  }
}

/* Phones: the email is in the sign-out window instead. */
@media (max-width: 639px) {
  .side__who,
  .side :deep(.sign-out__label) {
    display: none;
  }

  .side :deep(.sign-out) {
    width: 44px;
    padding: 0 12px;
  }
}
</style>
