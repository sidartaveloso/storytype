<template>
  <figure
    class="storytype-phone-frame"
    :class="`storytype-phone-frame--${theme}`"
    :style="{ '--storytype-phone-width': `${width}px` }"
    :aria-label="label"
  >
    <div class="storytype-phone-frame__body">
      <div class="storytype-phone-frame__screen">
        <div class="storytype-phone-frame__status" aria-hidden="true">
          <span class="storytype-phone-frame__time">{{ time }}</span>
          <span class="storytype-phone-frame__island"></span>
          <span class="storytype-phone-frame__icons">
            <span class="storytype-phone-frame__signal"><i></i><i></i><i></i><i></i></span>
            <span class="storytype-phone-frame__battery">
              <span :style="{ width: `${Math.max(0, Math.min(100, battery))}%` }"></span>
            </span>
          </span>
        </div>
        <div class="storytype-phone-frame__content">
          <slot />
        </div>
        <Transition name="storytype-phone-drop">
          <button
            v-if="notification"
            :key="`${notification.title}|${notification.text}`"
            type="button"
            class="storytype-phone-frame__notification"
            :style="brandStyle(notification.app, { color: '#4b5468' })"
            @click="emit('notification-click')"
          >
            <span class="storytype-phone-frame__app-icon" aria-hidden="true">
              <img v-if="isIconImage(notification.app.icon)" :src="notification.app.icon" alt="" />
              <template v-else
                >{{ notification.app.icon ?? initial(notification.app.name) }}</template
              >
            </span>
            <span class="storytype-phone-frame__note">
              <span class="storytype-phone-frame__note-head">
                <b>{{ notification.app.name ?? 'App' }}</b>
                <small>{{ notification.when ?? 'now' }}</small>
              </span>
              <span class="storytype-phone-frame__note-title">{{ notification.title }}</span>
              <span class="storytype-phone-frame__note-text">{{ notification.text }}</span>
            </span>
          </button>
        </Transition>
        <span class="storytype-phone-frame__home" aria-hidden="true"></span>
      </div>
    </div>
  </figure>
</template>

<script setup lang="ts">
import { brandStyle, isIconImage } from '../../../utils/simulated-product';
import type { PhoneFrameEmits, PhoneFrameProps } from './PhoneFrame.types';

withDefaults(defineProps<PhoneFrameProps>(), {
  time: '9:41',
  battery: 82,
  theme: 'light',
  width: 300,
  notification: null,
  label: 'Phone',
});
const emit = defineEmits<PhoneFrameEmits>();

const initial = (name: string | undefined) => (name ?? 'App').trim().charAt(0).toUpperCase();
</script>

<style scoped lang="scss">
.storytype-phone-frame {
  --w: var(--storytype-phone-width, 300px);
  margin: 0;
  width: var(--w);
  aspect-ratio: 9 / 19.5;
  flex: none;
  font: 400 calc(var(--w) * 0.047) / 1.35 -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;

  &__body {
    position: relative;
    height: 100%;
    padding: calc(var(--w) * 0.035);
    border-radius: calc(var(--w) * 0.16);
    background: linear-gradient(145deg, #3a3d46, #15161b 55%, #2b2d35);
    box-shadow:
      0 0 0 1px #0b0c10,
      inset 0 0 0 2px #50535e,
      0 24px 50px rgba(0, 0, 0, 0.35);
  }

  &__screen {
    position: relative;
    height: 100%;
    overflow: hidden;
    border-radius: calc(var(--w) * 0.13);
    display: flex;
    flex-direction: column;
    --storytype-phone-muted: #555b69;
    background: var(--storytype-phone-screen, #f4f5f8);
    color: var(--storytype-phone-text, #141822);
  }

  &--dark &__screen {
    --storytype-phone-screen: #0e1016;
    --storytype-phone-text: #eef0f5;
    --storytype-phone-muted: #aeb4c2;
  }

  &__status {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: calc(var(--w) * 0.13);
    padding: 0 calc(var(--w) * 0.075);
    font-weight: 600;
    flex: none;
  }

  &__island {
    position: absolute;
    left: 50%;
    top: calc(var(--w) * 0.03);
    width: calc(var(--w) * 0.3);
    height: calc(var(--w) * 0.085);
    transform: translateX(-50%);
    border-radius: 999px;
    background: #000;
  }

  &__icons {
    display: flex;
    align-items: center;
    gap: calc(var(--w) * 0.02);
  }

  &__signal {
    display: flex;
    align-items: flex-end;
    gap: 1.5px;
    height: calc(var(--w) * 0.035);

    i {
      width: 2.5px;
      background: currentColor;
      border-radius: 1px;

      @for $n from 1 through 4 {
        &:nth-child(#{$n}) {
          height: #{$n * 25%};
        }
      }
    }
  }

  &__battery {
    position: relative;
    width: calc(var(--w) * 0.075);
    height: calc(var(--w) * 0.036);
    border: 1.5px solid currentColor;
    border-radius: 3px;
    opacity: 0.9;

    span {
      position: absolute;
      inset: 1px auto 1px 1px;
      max-width: calc(100% - 2px);
      background: currentColor;
      border-radius: 1px;
    }
  }

  &__content {
    position: relative;
    flex: 1;
    min-height: 0;
    overflow: auto;
  }

  &__home {
    position: absolute;
    left: 50%;
    bottom: calc(var(--w) * 0.02);
    width: 35%;
    height: 4px;
    transform: translateX(-50%);
    border-radius: 999px;
    background: currentColor;
    opacity: 0.55;
  }

  &__notification {
    position: absolute;
    top: calc(var(--w) * 0.14);
    left: calc(var(--w) * 0.03);
    right: calc(var(--w) * 0.03);
    z-index: 2;
    display: flex;
    gap: calc(var(--w) * 0.03);
    padding: calc(var(--w) * 0.035);
    border: 0;
    border-radius: calc(var(--w) * 0.06);
    background: rgba(250, 251, 253, 0.94);
    color: #141822;
    font: inherit;
    text-align: left;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
    backdrop-filter: blur(12px);
    cursor: pointer;
  }

  &--dark &__notification {
    background: rgba(40, 43, 52, 0.94);
    color: #eef0f5;
  }

  &__app-icon {
    flex: none;
    display: grid;
    place-items: center;
    width: calc(var(--w) * 0.11);
    height: calc(var(--w) * 0.11);
    border-radius: 24%;
    overflow: hidden;
    background: var(--storytype-sim-accent);
    color: var(--storytype-sim-on-accent);
    font-weight: 700;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  &__note {
    display: grid;
    min-width: 0;
    gap: 1px;
  }

  &__note-head {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    font-size: 0.85em;

    small {
      color: var(--storytype-phone-muted, #555b69);
    }
  }

  &__note-title {
    font-weight: 600;
  }

  &__note-text {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
}

.storytype-phone-drop-enter-active,
.storytype-phone-drop-leave-active {
  transition:
    transform 0.35s cubic-bezier(0.2, 0.9, 0.3, 1.2),
    opacity 0.25s;
}

.storytype-phone-drop-enter-from,
.storytype-phone-drop-leave-to {
  transform: translateY(-120%);
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .storytype-phone-drop-enter-active,
  .storytype-phone-drop-leave-active {
    transition: opacity 0.2s;
  }

  .storytype-phone-drop-enter-from,
  .storytype-phone-drop-leave-to {
    transform: none;
  }
}
</style>
