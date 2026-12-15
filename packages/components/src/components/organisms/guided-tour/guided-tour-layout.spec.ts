import { afterEach, describe, expect, it } from 'vitest';
import {
  centerTheBalloon,
  placeAroundTheTarget,
  sectionHeadingOf,
  TOUR_GAP,
  TOUR_MARGIN,
  TOUR_PADDING,
  targetNeedsScrolling,
  unionOfBoxes,
  waitForTourElement,
} from './guided-tour-layout';

const PHONE = { width: 375, height: 667 };
const BALLOON = { width: 343, height: 200 };

afterEach(() => {
  document.body.innerHTML = '';
});

describe('guided tour layout', () => {
  it('puts the balloon below the target when it fits', () => {
    const target = { top: 100, left: 20, width: 300, height: 80 };
    const { spotlight, balloon } = placeAroundTheTarget(target, BALLOON, PHONE);
    expect(spotlight).toEqual({
      top: 100 - TOUR_PADDING,
      left: 20 - TOUR_PADDING,
      width: 300 + 2 * TOUR_PADDING,
      height: 80 + 2 * TOUR_PADDING,
    });
    expect(balloon.top).toBe(100 + 80 + TOUR_PADDING + TOUR_GAP);
    expect(balloon.left).toBe(TOUR_MARGIN);
  });

  it('puts the balloon above the target when below has no room', () => {
    const target = { top: 400, left: 20, width: 300, height: 200 };
    const { balloon } = placeAroundTheTarget(target, BALLOON, PHONE);
    expect(balloon.top).toBe(400 - TOUR_PADDING - BALLOON.height - TOUR_GAP);
  });

  it('puts the balloon at the foot over a target too tall for either side', () => {
    const target = { top: 60, left: 0, width: 375, height: 600 };
    const { spotlight, balloon } = placeAroundTheTarget(target, BALLOON, PHONE);
    expect(balloon.top).toBe(PHONE.height - BALLOON.height - TOUR_MARGIN);
    expect((spotlight?.top ?? 0) + (spotlight?.height ?? 0)).toBe(balloon.top - TOUR_GAP);
  });

  it('keeps the lit area below a fixed header', () => {
    const target = { top: 20, left: 20, width: 100, height: 40 };
    expect(placeAroundTheTarget(target, BALLOON, PHONE, 56).spotlight?.top).toBe(60);
  });

  it('centres the balloon when nothing is lit', () => {
    expect(centerTheBalloon(BALLOON, PHONE)).toEqual({
      spotlight: null,
      balloon: { top: (667 - 200) / 2, left: TOUR_MARGIN },
    });
  });

  it('joins boxes into the smallest box around them', () => {
    expect(
      unionOfBoxes([
        { top: 10, left: 10, width: 10, height: 10 },
        { top: 40, left: 0, width: 50, height: 5 },
      ])
    ).toEqual({ top: 10, left: 0, width: 50, height: 35 });
  });

  it('scrolls only to a target off screen, or with no room for the balloon', () => {
    const visible = { top: 100, left: 0, width: 300, height: 80 };
    expect(targetNeedsScrolling(visible, BALLOON, PHONE)).toBe(false);
    expect(targetNeedsScrolling({ ...visible, top: 900 }, BALLOON, PHONE)).toBe(true);
    expect(targetNeedsScrolling({ ...visible, top: 60 }, BALLOON, PHONE, 64)).toBe(true);
    expect(targetNeedsScrolling({ ...visible, top: 230, height: 230 }, BALLOON, PHONE)).toBe(true);
  });

  it('finds the heading of the section the target opens, past a subtitle', () => {
    document.body.innerHTML = `
      <h2 id="heading">Documents</h2>
      <p>The most recent first.</p>
      <ul id="list"></ul>
      <div id="box"></div>
      <ul id="after-box"></ul>`;
    expect(sectionHeadingOf(document.getElementById('list') as Element)?.id).toBe('heading');
    expect(sectionHeadingOf(document.getElementById('after-box') as Element)).toBeNull();
  });

  it('waits for an element that shows up late, and gives up when the time is up', async () => {
    const late = waitForTourElement('#late', 500);
    setTimeout(() => document.body.insertAdjacentHTML('beforeend', '<div id="late"></div>'), 10);
    expect((await late)?.id).toBe('late');
    expect(await waitForTourElement('#never', 20)).toBeNull();
  });
});
