import type {
  FindMissingTourTargetsOptions,
  GuidedTourMissingTarget,
  GuidedTourScript,
  GuidedTourStep,
} from './GuidedTour.types';
import { queryTourElement } from './guided-tour-layout';

/** Whether the step happens on this screen: its own, or any screen when it names none. */
export function isTourStepOnScreen(step: GuidedTourStep, screen: string | undefined): boolean {
  return step.screen === undefined || step.screen === screen;
}

/**
 * The steps of a screen whose target, or whose button to press, is not on it:
 * the tour has gone stale. Meant for the app's own tests, run against every
 * screen the script goes through, so that a change to a screen that leaves
 * the tour behind fails there, and the tour stays a living documentation.
 *
 * A step with a button to press (`open`) has the button checked. Its target
 * often only exists once the button is pressed (the items of a menu), so it
 * is reported only when it is missing and the step presses nothing.
 */
export function findMissingTourTargets(
  script: GuidedTourScript,
  options: FindMissingTourTargetsOptions = {}
): GuidedTourMissingTarget[] {
  const root = options.root ?? document;
  const missing: GuidedTourMissingTarget[] = [];
  script.steps.forEach((step, index) => {
    if (!isTourStepOnScreen(step, options.screen)) return;
    const { title } = step;
    if (step.open && !queryTourElement(step.open, root)) {
      missing.push({ index, title, selector: step.open, kind: 'open' });
    }
    if (step.target && !step.open && !queryTourElement(step.target, root)) {
      missing.push({ index, title, selector: step.target, kind: 'target' });
    }
  });
  return missing;
}
