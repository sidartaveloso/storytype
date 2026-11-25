<template>
  <main class="intro">
    <!-- The pitch -->
    <section class="intro__hero" aria-labelledby="intro-title">
      <div class="intro__hero-copy">
        <p class="intro__eyebrow">@storytype/components · Vue 3 · TypeScript · MIT</p>
        <h1 id="intro-title" class="intro__title">Don't rebuild it.<br />Reuse it.</h1>
        <p class="intro__lead">
          Every project ends up writing the same status dot, the same error box, the same panel of
          counters. Storytype is the shelf where those components already live: typed, tested twice,
          accessible, and documented right here, live. Before you build one in your project, look
          here first — <strong>use it, or make it better.</strong>
        </p>
        <nav class="intro__actions" aria-label="On this page">
          <a class="intro__button intro__button--primary" href="#shelf">Browse the shelf</a>
          <a class="intro__button" href="#flip-book">Meet the FlipBook</a>
          <a class="intro__button" href="#make-it-yours">Make it yours</a>
          <a class="intro__button" href="#use-or-improve">Use or improve</a>
        </nav>
      </div>
      <div class="intro__hero-art" inert aria-hidden="true">
        <div class="intro__hero-card intro__hero-card--panel">
          <CounterPanel title="NIGHT SHIFT" status="connected" :counters="heroCounters" />
        </div>
        <div class="intro__hero-card intro__hero-card--status">
          <ConnectionStatus status="connected" status-text="All systems go" />
        </div>
        <div class="intro__hero-card intro__hero-card--error">
          <ErrorMessage title="Upload failed" message="The file is over 20 MB." hide-copy />
        </div>
      </div>
    </section>

    <!-- The numbers, read from the library itself -->
    <ul class="intro__stats" aria-label="The shelf in numbers">
      <li>
        <strong>{{ CATALOG.length }}</strong><span>components on the shelf</span>
      </li>
      <li>
        <strong>{{ STORY_COUNT }}</strong><span>stories, each one a test</span>
      </li>
      <li>
        <strong>{{ BREAKPOINTS.length }}</strong><span>widths shown for every component</span>
      </li>
      <li>
        <strong>1</strong><span>standard, checked by <code>storytype analyze</code></span>
      </li>
    </ul>

    <!-- Why -->
    <section class="intro__section" aria-labelledby="why-title">
      <h2 id="why-title" class="intro__h2">Why reach for the shelf first</h2>
      <div class="intro__values">
        <article v-for="value in VALUES" :key="value.title" class="intro__value">
          <span class="intro__value-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path
                :d="value.path"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </span>
          <h3>{{ value.title }}</h3>
          <p>{{ value.text }}</p>
        </article>
      </div>
    </section>

    <!-- The spotlight -->
    <section id="flip-book" class="intro__section" aria-labelledby="flip-book-title">
      <p class="intro__kicker">Spotlight · FlipBook</p>
      <h2 id="flip-book-title" class="intro__h2">Anything made of pages, turned by hand</h2>
      <p class="intro__section-lead">
        Books, magazines, catalogues, menus, portfolios, calendars: give the FlipBook the pages and
        it becomes a book whose leaf curls in 3D, with light and shadow. Page across the spine or,
        with the spine at the top, upwards. Your readers drag it, swipe it, or press your buttons.
      </p>
      <FlipBookSpotlight />
    </section>

    <!-- The shelf -->
    <section id="shelf" class="intro__section" aria-labelledby="shelf-title">
      <h2 id="shelf-title" class="intro__h2">The shelf</h2>
      <p class="intro__section-lead">
        Every component, live, at a phone (375 px), a tablet (768 px) and a desktop (1200 px) width
        — the real component, not a picture of it. Open a card to play with its stories.
      </p>
      <div v-for="group in groups" :key="group.level" class="intro__level">
        <h3 class="intro__h3">
          {{ group.label }}
          <span>{{ LEVEL_NOTES[group.level] }}</span>
        </h3>
        <div class="intro__cards">
          <ComponentCard v-for="entry in group.entries" :key="entry.title" :entry="entry" />
        </div>
      </div>
    </section>

    <!-- White label -->
    <section id="make-it-yours" class="intro__section" aria-labelledby="yours-title">
      <h2 id="yours-title" class="intro__h2">Make it yours</h2>
      <p class="intro__section-lead">
        White label is not an afterthought. Colours come from CSS custom properties with sensible
        defaults, the Quasar-based components follow your Quasar brand, and every visible text comes
        from props — so your brand and your language go in, and nothing gets forked.
      </p>
      <BrandShowcase />

      <h3 class="intro__h3">What each component lets you change</h3>
      <div class="intro__table-wrap">
        <table class="intro__table">
          <thead>
            <tr>
              <th scope="col">Component</th>
              <th scope="col">CSS custom properties</th>
              <th scope="col">Quasar brand</th>
              <th scope="col">Colour props</th>
              <th scope="col">Texts via props</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in customizations" :key="row.entry.title">
              <th scope="row">
                <a :href="docsHref(row.entry)" target="_top">{{ row.entry.name }}</a>
              </th>
              <td>
                <template v-if="row.customization.cssProperties.length > 0">
                  <code v-for="name in row.customization.cssProperties" :key="name"
                    >--{{ name }}</code
                  >
                </template>
                <span v-else class="intro__none">—</span>
              </td>
              <td>
                <span v-if="row.customization.quasarBrand" class="intro__yes">Yes</span>
                <span v-else class="intro__none">—</span>
              </td>
              <td>
                <template v-if="row.customization.colorProps.length > 0">
                  <code v-for="name in row.customization.colorProps" :key="name">{{ name }}</code>
                </template>
                <span v-else class="intro__none">—</span>
              </td>
              <td>
                <template v-if="row.customization.textProps.length > 0">
                  <code v-for="name in row.customization.textProps" :key="name">{{ name }}</code>
                </template>
                <span v-else class="intro__none">—</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Use or improve -->
    <section id="use-or-improve" class="intro__section" aria-labelledby="start-title">
      <h2 id="start-title" class="intro__h2">Use it, or make it better</h2>
      <div class="intro__paths">
        <article class="intro__path">
          <h3>Use it</h3>
          <p>Install once, import by layer, and only what you import gets bundled.</p>
          <pre><code>pnpm add @storytype/components quasar</code></pre>
          <pre><code>import CounterPanel from '@storytype/components/organisms/counter-panel';
import '@storytype/components/styles';</code></pre>
        </article>
        <article class="intro__path">
          <h3>Make it better</h3>
          <ol>
            <li>Read its stories and its <code>.types.ts</code>: that is the contract.</li>
            <li>Change it here, not in your project: the same five files, the same names.</li>
            <li>Prove it: a spec, a story, and the accessibility gate green.</li>
            <li>
              Run <code>storytype analyze</code> and ship a version: every project gets the fix.
            </li>
          </ol>
        </article>
        <article class="intro__path intro__path--accent">
          <h3>Not on the shelf yet?</h3>
          <p>
            Then the shelf is where it belongs. Start it with the standard, and the next project
            will find it here.
          </p>
          <pre><code>npx storytype generate molecule PriceTag</code></pre>
        </article>
      </div>
      <p class="intro__footer">
        Open source under the MIT licence ·
        <a href="https://github.com/sidartaveloso/storytype" target="_blank" rel="noopener">
          github.com/sidartaveloso/storytype
        </a>
      </p>
    </section>
  </main>
</template>

<script setup lang="ts">
import ErrorMessage from '../../src/components/atoms/error-message/ErrorMessage.vue';
import ConnectionStatus from '../../src/components/molecules/connection-status/ConnectionStatus.vue';
import type { CounterItem } from '../../src/components/organisms/counter-panel/CounterPanel.types';
import CounterPanel from '../../src/components/organisms/counter-panel/CounterPanel.vue';
import BrandShowcase from './BrandShowcase.vue';
import ComponentCard from './ComponentCard.vue';
import { BREAKPOINTS, groupByLevel } from './catalog';
import type { AtomicLevel } from './catalog.types';
import FlipBookSpotlight from './FlipBookSpotlight.vue';
import { CATALOG, customizationFor, docsHref, STORY_COUNT } from './showcase';

const groups = groupByLevel(CATALOG);
const customizations = CATALOG.filter(entry => entry.mode !== 'note').map(entry => ({
  entry,
  customization: customizationFor(entry),
}));

const heroCounters: CounterItem[] = [
  { label: 'OPEN', value: 12 },
  { label: 'DONE', value: 248 },
  { label: 'LATE', value: 2, alert: true },
];

const LEVEL_NOTES: Readonly<Record<AtomicLevel, string>> = {
  atoms: 'The smallest pieces: a name, an avatar, an error box.',
  molecules: 'A few atoms with one job: a status, a date field, a list to choose from.',
  organisms: 'A whole region of a screen, with all its states.',
  templates: 'The layout of a screen, ready for your data.',
  pages: 'A screen wired to its data.',
};

const VALUES = [
  {
    title: 'A contract you can read',
    text: 'Props, emits and slots live in a .types.ts next to the component. You know what it takes before you import it.',
    path: 'M8 4H6a2 2 0 0 0-2 2v4l-2 2 2 2v4a2 2 0 0 0 2 2h2M16 4h2a2 2 0 0 1 2 2v4l2 2-2 2v4a2 2 0 0 1-2 2h-2',
  },
  {
    title: 'Tested twice',
    text: 'A spec in jsdom, and every story run as a test in a real Chromium, with the axe accessibility gate at error level.',
    path: 'M9 12l2 2 4-4M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3Z',
  },
  {
    title: 'Brand it, don’t fork it',
    text: 'CSS custom properties with defaults, your Quasar brand colour and texts from props: your look and your language, the same code.',
    path: 'M12 3a9 9 0 1 0 0 18c1 0 1.5-.7 1.5-1.5 0-.9-.7-1.3-.7-2.1 0-.9.7-1.4 1.6-1.4H16a5 5 0 0 0 5-5c0-4.4-4-8-9-8ZM7.5 11h.01M10 7.5h.01M14.5 7.5h.01',
  },
  {
    title: 'The same shape everywhere',
    text: 'Five files per component, Atomic Design layers, and storytype analyze to keep it that way. Learn one, you know them all.',
    path: 'M4 5h6v6H4zM14 5h6v6h-6zM4 15h6v6H4zM14 15h6v6h-6z',
  },
];
</script>

<style scoped lang="scss">
$ink: #111827;
$muted: #4b5468;
$brand: #2c3f91;
$line: #e3e6ef;
$font: system-ui, -apple-system, 'Segoe UI', sans-serif;

.intro {
  display: grid;
  gap: 56px;
  max-width: 1120px;
  margin: 0 auto;
  padding: 8px 4px 48px;
  color: $ink;
  font-family: $font;

  code {
    font: 500 0.9em ui-monospace, SFMono-Regular, Menlo, monospace;
  }

  &__hero {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    gap: 32px;
    align-items: center;
    overflow: hidden;
    padding: 48px 44px;
    border-radius: 28px;
    color: #f8fafc;
    background:
      radial-gradient(circle at 85% 10%, rgba(129, 140, 248, 0.45), transparent 45%),
      radial-gradient(circle at 10% 110%, rgba(45, 212, 191, 0.28), transparent 40%),
      linear-gradient(135deg, #1e1b4b 0%, #2c3f91 60%, #312e81 100%);

    &::before {
      content: '';
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(rgba(255, 255, 255, 0.06) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.06) 1px, transparent 1px);
      background-size: 28px 28px;
      mask-image: linear-gradient(to bottom, black, transparent 85%);
      pointer-events: none;
    }
  }

  &__hero-copy {
    position: relative;
  }

  &__eyebrow {
    margin: 0 0 18px;
    font: 600 12px/1.2 ui-monospace, SFMono-Regular, Menlo, monospace;
    letter-spacing: 0.04em;
    color: #c7d2fe;
  }

  &__title {
    margin: 0 0 18px;
    font: 750 clamp(36px, 5vw, 56px) / 1.02 $font;
    letter-spacing: -0.035em;
  }

  &__lead {
    margin: 0 0 28px;
    max-width: 34em;
    font: 400 17px/1.6 $font;
    color: #e0e7ff;

    strong {
      color: #ffffff;
    }
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  &__button {
    padding: 11px 18px;
    border: 1px solid rgba(255, 255, 255, 0.35);
    border-radius: 999px;
    color: #ffffff;
    font: 600 14px/1 $font;
    text-decoration: none;
    transition: background 150ms ease;

    &:hover {
      background: rgba(255, 255, 255, 0.12);
    }

    &:focus-visible {
      outline: 3px solid #fde68a;
      outline-offset: 2px;
    }

    &--primary {
      border-color: #ffffff;
      color: $brand;
      background: #ffffff;

      &:hover {
        background: #e0e7ff;
      }
    }
  }

  &__hero-art {
    position: relative;
    min-height: 300px;
  }

  &__hero-card {
    position: absolute;
    border-radius: 16px;
    box-shadow: 0 24px 48px -16px rgba(2, 6, 23, 0.6);

    &--panel {
      top: 0;
      right: 0;
      transform: rotate(-2deg) scale(0.82);
      transform-origin: top right;
    }

    &--status {
      top: 150px;
      left: 0;
      padding: 12px 16px;
      background: #ffffff;
      transform: rotate(1.5deg);
    }

    &--error {
      right: 12px;
      bottom: 0;
      width: 280px;
      background: #ffffff;
      transform: rotate(-1deg);
    }
  }

  &__stats {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
    margin: -24px 0 0;
    padding: 0;
    list-style: none;

    li {
      display: grid;
      gap: 4px;
      padding: 18px 20px;
      border: 1px solid $line;
      border-radius: 16px;
      background: #ffffff;
    }

    strong {
      font: 750 30px/1 $font;
      letter-spacing: -0.03em;
      color: $brand;
    }

    span {
      font: 500 13px/1.35 $font;
      color: $muted;
    }
  }

  &__section {
    display: grid;
    gap: 18px;
    scroll-margin-top: 16px;
  }

  &__kicker {
    margin: 0 0 -10px;
    font: 700 12px/1.2 ui-monospace, SFMono-Regular, Menlo, monospace;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: $brand;
  }

  &__h2 {
    margin: 0;
    font: 750 30px/1.15 $font;
    letter-spacing: -0.025em;
  }

  &__h3 {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 12px;
    margin: 18px 0 4px;
    font: 700 19px/1.25 $font;

    span {
      font: 400 14px/1.4 $font;
      color: $muted;
    }
  }

  &__section-lead {
    margin: 0;
    max-width: 44em;
    font: 400 16px/1.6 $font;
    color: $muted;
  }

  &__values {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 14px;
  }

  &__value {
    padding: 20px;
    border: 1px solid $line;
    border-radius: 16px;
    background: #ffffff;

    h3 {
      margin: 12px 0 6px;
      font: 700 16px/1.3 $font;
    }

    p {
      margin: 0;
      font: 400 14px/1.55 $font;
      color: $muted;
    }
  }

  &__value-icon {
    display: inline-grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 12px;
    color: $brand;
    background: #eef0fb;
  }

  &__cards {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(420px, 1fr));
    gap: 16px;
  }

  &__table-wrap {
    overflow-x: auto;
    border: 1px solid $line;
    border-radius: 14px;
  }

  &__table {
    width: 100%;
    border-collapse: collapse;
    font: 400 13px/1.45 $font;

    th,
    td {
      padding: 10px 14px;
      border-bottom: 1px solid $line;
      text-align: left;
      vertical-align: top;
    }

    thead th {
      font-weight: 650;
      color: $muted;
      background: #f8f9fc;
    }

    tbody tr:last-child > * {
      border-bottom: 0;
    }

    tbody th a {
      color: $brand;
      font-weight: 650;
      text-decoration: none;

      &:hover {
        text-decoration: underline;
      }
    }

    code {
      display: inline-block;
      margin: 0 4px 4px 0;
      padding: 2px 6px;
      border-radius: 6px;
      color: #312e81;
      background: #eef0fb;
    }
  }

  &__yes {
    font-weight: 650;
    color: #1f6f4a;
  }

  &__none {
    color: #8a92a6;
  }

  &__paths {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 14px;
  }

  &__path {
    display: grid;
    align-content: start;
    gap: 10px;
    padding: 22px;
    border: 1px solid $line;
    border-radius: 18px;
    background: #ffffff;

    h3 {
      margin: 0;
      font: 700 18px/1.3 $font;
    }

    p,
    li {
      margin: 0;
      font: 400 14px/1.55 $font;
      color: $muted;
    }

    ol {
      display: grid;
      gap: 8px;
      margin: 0;
      padding-left: 20px;
    }

    pre {
      margin: 0;
      padding: 12px 14px;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      border-radius: 10px;
      color: #e2e8f0;
      background: #0f172a;
      font: 400 12.5px/1.6 ui-monospace, SFMono-Regular, Menlo, monospace;
    }

    &--accent {
      border-color: #c7cdf0;
      background: linear-gradient(160deg, #f5f6fd 0%, #ffffff 70%);
    }
  }

  &__footer {
    margin: 12px 0 0;
    font: 400 13px/1.5 $font;
    color: $muted;

    a {
      color: $brand;
    }
  }
}

@media (max-width: 860px) {
  .intro__hero {
    grid-template-columns: 1fr;
    padding: 36px 24px;
  }

  .intro__hero-art {
    display: none;
  }

  .intro__stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .intro__cards {
    grid-template-columns: 1fr;
  }
}
</style>
