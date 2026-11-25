import type { StoryObj } from '@storybook/vue3';
import type { Component } from 'vue';
import { BREAKPOINTS } from './introduction/catalog';

/*
 * The story of §9.6 of the standard, "Different resolutions": the component
 * at a phone, a tablet and a desktop width, one under the other. The widths
 * are the ones the introduction shows, from one place.
 */

type Render = NonNullable<StoryObj['render']>;

const TEMPLATE = `
  <div style="display: grid; gap: 28px">
    <section v-for="breakpoint in breakpoints" :key="breakpoint.width">
      <p
        style="display: inline-block; margin: 0 0 8px; padding: 4px 8px; border-radius: 6px;
          font: 600 12px/1 ui-monospace, Menlo, monospace; color: #39415a; background: #ffffff"
      >
        {{ breakpoint.name }} · {{ breakpoint.width }} px
      </p>
      <div
        :style="{
          width: breakpoint.width + 'px',
          boxSizing: 'border-box',
          padding: '16px',
          border: '1px solid #e3e6ef',
          borderRadius: '8px',
          background: '#ffffff',
        }"
      >
        <Subject />
      </div>
    </section>
  </div>`;

/** The responsive story around a story's own render (its slots and wiring included). */
export function responsive(render: Render): StoryObj {
  return {
    render: (args, context) => ({
      components: { Subject: render(args, context) as Component },
      setup: () => ({ breakpoints: BREAKPOINTS }),
      template: TEMPLATE,
    }),
    parameters: {
      docs: {
        description: {
          story: `The component at ${BREAKPOINTS.map(b => `${b.width}`).join(', ')} px wide, one under the other (§9.6 of the standard).`,
        },
      },
    },
  };
}

/** The responsive story of a component drawn from its args alone. */
export function responsiveOf(component: Component): StoryObj {
  return responsive(args => ({
    components: { Subject: component },
    setup: () => ({ args }),
    template: '<Subject v-bind="args" />',
  }));
}
