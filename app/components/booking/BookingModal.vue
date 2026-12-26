<script setup lang="ts">
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'reka-ui'
import { bookingCopy as copy } from '~/data/booking'

const image = photoUrl('booking', 800)
const isOpen = defineModel<boolean>('open', { required: true })

// Created here, outside the dialog content, so closing by accident loses nothing.
const { step, start } = provideBooking()

watch(isOpen, (open) => open && start(), { immediate: true })
</script>

<template>
  <DialogRoot v-model:open="isOpen">
    <DialogPortal>
      <DialogOverlay class="booking-overlay" />
      <!-- Each step focuses its own heading, so the dialog's default focus is turned off. -->
      <DialogContent class="booking" :class="`booking--${step}`" @open-auto-focus.prevent>
        <div class="booking__photo" :style="{ backgroundImage: `url('${image}')` }">
          <div class="booking__intro">
            <DialogTitle class="booking__title">{{ copy.title }}</DialogTitle>
            <DialogDescription class="booking__text">{{ copy.intro }}</DialogDescription>
          </div>
        </div>

        <div class="booking__main">
          <div class="booking__top">
            <ol v-if="step !== 'done'" class="booking__steps">
              <li
                v-for="(label, name) in copy.steps"
                :key="name"
                :aria-current="step === name ? 'step' : undefined"
              >
                {{ label }}
              </li>
            </ol>
            <DialogClose class="booking__close" :aria-label="copy.close">
              <span aria-hidden="true">×</span>
            </DialogClose>
          </div>

          <BookingDatesStep v-if="step === 'dates'" />
          <BookingDetailsStep v-else-if="step === 'details'" />
          <BookingDoneStep v-else />
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<style scoped>
.booking-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgb(41 20 22 / 0.62);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}

.booking {
  position: fixed;
  inset: 0;
  z-index: 101;
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  width: min(960px, 100vw - 40px);
  height: min(664px, 100dvh - 40px);
  margin: auto;
  overflow: hidden;
  border-radius: 14px;
  background: var(--color-ivory);
  box-shadow: 0 40px 90px -30px rgb(41 10 14 / 0.6);
}

.booking:focus {
  outline: none;
}

/* ---------- Opening and closing ---------- */

.booking-overlay[data-state='open'] {
  animation: booking-fade 220ms var(--ease);
}

.booking-overlay[data-state='closed'] {
  animation: booking-fade 160ms var(--ease) reverse forwards;
}

.booking[data-state='open'] {
  animation: booking-rise 320ms var(--ease);
}

.booking[data-state='closed'] {
  animation: booking-rise 160ms var(--ease) reverse forwards;
}

@keyframes booking-fade {
  from {
    opacity: 0;
  }
}

@keyframes booking-rise {
  from {
    opacity: 0;
    transform: translateY(18px);
  }
}

/* ---------- Photo ---------- */

.booking__photo {
  position: relative;
  display: flex;
  align-items: flex-end;
  background: var(--color-burgundy-dark) 50% 25% / cover no-repeat;
}

.booking__photo::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to top,
    rgb(70 10 18 / 0.94) 6%,
    rgb(89 16 25 / 0.62) 34%,
    rgb(89 16 25 / 0) 66%
  );
}

.booking__intro {
  position: relative;
  padding: 36px;
  color: var(--color-ivory);
}

.booking__title {
  font-family: var(--font-serif);
  font-size: 2.5rem;
  font-weight: 500;
  line-height: 1.05;
  letter-spacing: -0.01em;
  text-wrap: balance;
}

.booking__text {
  margin-top: 12px;
  max-width: 30ch;
  line-height: 1.5;
  color: rgb(249 245 238 / 0.88);
}

/* ---------- Steps ---------- */

.booking__main {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

.booking__top {
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 16px 20px 0 36px;
}

.booking__steps {
  display: flex;
  gap: 20px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.9rem;
  color: var(--color-text-muted);
}

.booking__steps li {
  padding-bottom: 4px;
  border-bottom: 2px solid transparent;
}

.booking__steps li[aria-current] {
  border-color: var(--color-gold);
  font-weight: 500;
  color: var(--color-burgundy);
}

.booking__close {
  width: 44px;
  height: 44px;
  margin-left: auto;
  border: 0;
  border-radius: 50%;
  background: none;
  color: var(--color-burgundy);
  font-size: 1.7rem;
  line-height: 1;
  cursor: pointer;
  transition: background-color var(--dur) var(--ease);
}

.booking__close:hover {
  background: var(--color-ivory-deep);
}

/* ---------- Phones: full screen, photo becomes a banner ---------- */

@media (max-width: 759px) {
  .booking {
    grid-template-rows: auto minmax(0, 1fr);
    grid-template-columns: minmax(0, 1fr);
    width: 100%;
    height: 100dvh;
    border-radius: 0;
  }

  .booking__photo {
    height: clamp(80px, 12dvh, 140px);
    background-position: 50% 22%;
  }

  .booking__photo::before {
    background: linear-gradient(to top, rgb(70 10 18 / 0.9), rgb(89 16 25 / 0.25));
  }

  /* The form needs the room, especially with the keyboard open. */
  .booking--details .booking__photo {
    height: 0;
    overflow: hidden;
  }

  .booking__intro {
    padding: 14px 20px;
  }

  .booking__title {
    font-size: 1.8rem;
  }

  .booking__text {
    display: none;
  }

  .booking__top {
    padding: 8px 10px 0 20px;
  }
}
</style>
