import { afterEach, describe, expect, it } from 'vitest';
import { findMissingTourTargets } from './find-missing-tour-targets';
import { guidedTourSampleScript, guidedTourScreensScript } from './GuidedTour.mock';
import type { GuidedTourScript } from './GuidedTour.types';

function drawScreen(html: string) {
  const screen = document.createElement('main');
  screen.innerHTML = html;
  document.body.appendChild(screen);
  return screen;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('findMissingTourTargets', () => {
  it('finds nothing missing when the screen has every target', () => {
    drawScreen(`
      <input data-tour="search" />
      <ul data-tour="documents"></ul>
      <button data-tour="help-button"></button>`);
    expect(findMissingTourTargets(guidedTourSampleScript)).toEqual([]);
  });

  it('lists the steps whose target or button is gone, with what found nothing', () => {
    drawScreen('<input data-tour="search" />');
    expect(findMissingTourTargets(guidedTourSampleScript)).toEqual([
      { index: 2, title: 'Your documents', selector: '[data-tour="documents"]', kind: 'target' },
      {
        index: 3,
        title: 'The tour is kept here',
        selector: '[data-tour="help-button"]',
        kind: 'open',
      },
    ]);
  });

  it('checks only the steps of the screen it is given', () => {
    drawScreen('<ul data-tour="documents"></ul>');
    expect(findMissingTourTargets(guidedTourScreensScript, { screen: 'documents' })).toEqual([]);
    expect(
      findMissingTourTargets(guidedTourScreensScript, { screen: 'settings' }).map(m => m.index)
    ).toEqual([1]);
  });

  it('looks only inside the root it is given', () => {
    drawScreen('<input data-tour="search" />');
    const other = drawScreen('<p>Elsewhere</p>');
    const script: GuidedTourScript = {
      id: 'root',
      steps: [{ target: '[data-tour="search"]', title: 'Search', text: 'Find.' }],
    };
    expect(findMissingTourTargets(script)).toEqual([]);
    expect(findMissingTourTargets(script, { root: other })).toHaveLength(1);
  });

  it('reports a selector that does not parse as missing', () => {
    const script: GuidedTourScript = {
      id: 'broken',
      steps: [{ target: '[data-tour=', title: 'Broken', text: 'A typo.' }],
    };
    expect(findMissingTourTargets(script)).toEqual([
      { index: 0, title: 'Broken', selector: '[data-tour=', kind: 'target' },
    ]);
  });
});
