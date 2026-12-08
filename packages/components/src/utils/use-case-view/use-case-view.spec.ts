import { describe, expect, it } from 'vitest';
import {
  dayOf,
  lacksTask,
  mapOf,
  markOf,
  railOf,
  roadOf,
  sampleStory,
  scenariosOf,
  shortIdOf,
  storyFits,
  USE_CASE_LABELS,
  USE_CASE_LABELS_PT_BR,
  useCaseFits,
  useCaseLabels,
  useCaseViewMock,
} from './index';

const stories = useCaseViewMock.stories;
const ofUseCase = (id: string) => stories.filter(story => story.useCase === id);

describe('use case view', () => {
  it('writes the chip from the id, or from shortId', () => {
    expect(shortIdOf({ id: 'HU-TR-01' })).toBe('TR-01');
    expect(shortIdOf({ id: 'HU-TR-01', shortId: '01' })).toBe('01');
  });

  it('lays the rail of a use case: occupied, passed, partial and ahead', () => {
    const rail = railOf(ofUseCase('orders'), 7);
    expect(rail.map(stop => stop.state)).toEqual([
      'passed',
      'passed',
      'occupied',
      'partial',
      'occupied',
      'ahead',
      'ahead',
    ]);
    expect(rail[3]?.passed).toBe(2);
    expect(rail.map(markOf)).toEqual(['✓', '✓', '3', '◐', '5', '6', '7']);
  });

  it('lays the map in two rows, the second one coming back', () => {
    const map = mapOf(stories, 7);
    expect(map.map(stop => [stop.x, stop.y])).toEqual([
      [120, 90],
      [410, 90],
      [700, 90],
      [990, 90],
      [990, 290],
      [700, 290],
      [410, 290],
    ]);
    expect(map[0]).toMatchObject({ state: 'occupied', count: 2 });
    expect(map[6]).toMatchObject({ state: 'occupied', count: 1 });
    expect(roadOf(map)).toMatch(/^M 120 90 Q 265 124, 410 90 .* C 1140 90, 1140 290, 990 290/);
  });

  it('leaves out of the map the stories out of the line', () => {
    expect(mapOf(stories, 7)[0]?.count).toBe(2);
  });

  it('groups the scenarios and use cases that have stories', () => {
    const scenarios = scenariosOf(useCaseViewMock);
    expect(scenarios.map(entry => entry.scenario.id)).toEqual(['lunch', 'pantry']);
    expect(scenarios[0]?.useCases.map(entry => entry.useCase.id)).toEqual(['orders', 'tab', 'day']);
  });

  it('filters by station and by badge', () => {
    expect(useCaseFits(ofUseCase('tab'), { kind: 'station', value: 3 })).toBe(true);
    expect(useCaseFits(ofUseCase('orders'), { kind: 'station', value: 3 })).toBe(false);
    expect(useCaseFits(ofUseCase('stock'), { kind: 'badge', value: 'simulated' })).toBe(true);
    expect(storyFits(sampleStory('HU-HD-09'), { kind: 'badge', value: 'simulated' })).toBe(false);
    expect(storyFits(sampleStory('HU-HD-09'), { kind: 'station', value: 1 })).toBe(true);
  });

  it('knows a story that lacks an open task', () => {
    expect(lacksTask(sampleStory('HU-HD-06'), 7)).toBe(true);
    expect(lacksTask(sampleStory('HU-HD-03'), 7)).toBe(false);
    expect(lacksTask(sampleStory('HU-HD-08'), 7)).toBe(false);
  });

  it('writes the texts in English and in Brazilian Portuguese', () => {
    expect(USE_CASE_LABELS.stories(1)).toBe('1 story');
    expect(USE_CASE_LABELS_PT_BR.stories(3)).toBe('3 histórias');
    expect(USE_CASE_LABELS_PT_BR.generatedOn('2026-12-08')).toBe('Gerada em 08/12/2026.');
    expect(useCaseLabels({ showAll: 'Tudo' }).showAll).toBe('Tudo');
    expect(dayOf('2026-12-08T10:00:00Z')).toBe('08/12/2026');
  });
});
