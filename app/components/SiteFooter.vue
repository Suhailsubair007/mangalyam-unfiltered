<script setup lang="ts">
import { site } from '~/data/site'

const year = ref(new Date().getFullYear())
onMounted(() => (year.value = new Date().getFullYear()))

// The "Book your date" call to action already sits above the link bar.
const links = site.footerNav.filter((link) => link.href !== '#book')
</script>

<template>
  <footer id="site-footer" class="footer">
    <div class="footer__stage">
    <!-- Line-art centrepiece. Its vine tips run out to the screen edges as fading rules. -->
    <div class="footer__ornament" aria-hidden="true">
      <span class="footer__rule footer__rule--left" />
      <NuxtPicture
        src="/images/footer-ornament.png"
        alt=""
        width="2172"
        height="380"
        sizes="100vw md:100vw"
        loading="lazy"
      />
      <span class="footer__rule footer__rule--right" />
    </div>

    <div class="footer__lead container">
      <h2 class="footer__title">{{ site.tagline }}</h2>
      <div class="footer__actions">
        <a href="#book" aria-haspopup="dialog" class="btn btn--primary">
          Book your date
          <span class="btn__arrow" aria-hidden="true">→</span>
        </a>
        <a :href="site.instagram.url" class="btn btn--outline" target="_blank" rel="noopener noreferrer">
          <InstagramIcon :size="18" />
          <span><span class="footer__long">Follow on </span>Instagram</span>
          <span class="visually-hidden">(opens in a new tab)</span>
        </a>
      </div>
    </div>
    </div>

    <div class="container">
      <div class="footer__bar">
        <a href="#home" class="footer__brand" :aria-label="`${site.name} — back to top`">
          <BrandMark :size="40" />
        </a>

        <nav class="footer__nav" aria-label="Footer">
          <ul>
            <li v-for="link in links" :key="link.href">
              <a :href="link.href">{{ link.label }}</a>
            </li>
          </ul>
        </nav>

        <ul class="footer__contact">
          <li>
            <a :href="`mailto:${site.email}`">{{ site.email }}</a>
          </li>
          <li>
            <a :href="site.instagram.url" class="footer__social" target="_blank" rel="noopener noreferrer">
              <InstagramIcon :size="18" />
              {{ site.instagram.handle }}
              <span class="visually-hidden">(opens in a new tab)</span>
            </a>
          </li>
        </ul>
      </div>

      <div class="footer__base">
        <p>© {{ year }} {{ site.name }}</p>
        <a href="#home">Back to top ↑</a>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  /* Ornament height follows the screen height so the whole footer fits one laptop screen. */
  --orn-h: clamp(96px, 22svh, 210px);
  --orn-line: rgb(176 148 130);
  display: flex;
  flex-direction: column;
  /* Always at least one full screen, so the section above never shows
     once you reach the bottom. The fixed navbar covers the top --header-h. */
  min-height: 100vh;
  min-height: 100lvh;
  padding-top: var(--header-h);
  background: var(--color-ivory);
  overflow: hidden;
}

/* Soaks up any spare height: the ornament + headline + buttons sit centred in it,
   weighted slightly towards the top. */
.footer__stage {
  flex: 1 0 auto;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-top: clamp(16px, 7svh, 72px);
}

/* ---------- Ornament ---------- */

.footer__ornament {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  width: 100%;
  overflow: hidden;
}

.footer__ornament :deep(picture) {
  display: block;
  flex: none;
  max-width: none; /* base styles cap <picture> at 100%, which would pin the overflowing art to the left */
}

.footer__ornament :deep(img) {
  display: block;
  width: auto;
  max-width: none;
  height: var(--orn-h);
}

/* Hairlines continue the vine from each tip to the edge of the screen. */
.footer__rule {
  flex: 1 1 0;
  min-width: 0;
  height: 1px;
  margin-top: calc(var(--orn-h) * 0.465);
}

.footer__rule--left {
  background: linear-gradient(to right, transparent, var(--orn-line));
}

.footer__rule--right {
  background: linear-gradient(to left, transparent, var(--orn-line));
}

/* ---------- Header + actions ---------- */

.footer__lead {
  padding-top: clamp(14px, 2.6svh, 26px);
  text-align: center;
}

.footer__title {
  font-family: var(--font-serif);
  font-weight: 500;
  font-size: clamp(2.2rem, 1.2rem + 3.2vw, 3.6rem);
  line-height: 1.04;
  letter-spacing: -0.015em;
  color: var(--color-burgundy);
  text-wrap: balance;
}

.footer__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-top: clamp(16px, 3svh, 28px);
}

.footer__actions .btn {
  min-height: 50px;
  padding-inline: 26px;
}

/* ---------- Index bar ---------- */

.footer__bar {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 16px 40px;
  margin-top: clamp(28px, 6svh, 56px);
  padding-top: clamp(20px, 3svh, 28px);
  border-top: 1px solid var(--color-border);
}

.footer__brand {
  display: inline-flex;
  text-decoration: none;
  border-radius: var(--radius);
}

.footer__nav ul {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px 28px;
}

.footer__contact {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px 28px;
}

.footer__bar a:not(.footer__brand) {
  color: var(--color-text);
  text-decoration: none;
  overflow-wrap: anywhere;
  transition: color var(--dur) var(--ease);
}

.footer__bar a:not(.footer__brand):hover {
  color: var(--color-burgundy);
}

.footer__social {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.footer__base {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px 12px;
  padding-block: clamp(16px, 2.6svh, 22px) clamp(18px, 3svh, 26px);
  font-size: 0.84rem;
  color: var(--color-text-muted);
}

.footer__base a {
  color: inherit;
  text-decoration: none;
  transition: color var(--dur) var(--ease);
}

.footer__base a:hover {
  color: var(--color-burgundy);
}

/* ---------- Tablet ---------- */
@media (max-width: 1099px) {
  .footer__bar {
    grid-template-columns: auto 1fr;
  }

  .footer__nav {
    grid-column: 1 / -1;
    grid-row: 2;
  }

  .footer__nav ul {
    justify-content: flex-start;
  }
}

/* ---------- Phones ---------- */
@media (max-width: 599px) {
  .footer {
    --orn-h: clamp(88px, 15svh, 150px);
  }

  .footer__long {
    display: none;
  }

  .footer__actions {
    flex-wrap: nowrap;
    gap: 10px;
  }

  .footer__actions .btn {
    flex: 1 1 0;
    padding-inline: 12px;
    white-space: nowrap;
  }

  .footer__bar {
    grid-template-columns: minmax(0, 1fr);
    gap: 18px;
  }

  .footer__nav {
    grid-row: auto;
  }

  .footer__contact {
    flex-direction: column;
    align-items: flex-start;
    justify-content: flex-start;
    gap: 10px;
  }
}
</style>
