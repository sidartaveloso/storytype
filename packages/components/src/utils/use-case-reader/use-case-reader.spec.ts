import { describe, expect, it } from 'vitest';
import {
  actorFacetsOf,
  castImageOf,
  chaptersOf,
  memberFacetsOf,
  pickedStoriesOf,
  readerItemsOf,
  segmentsOf,
  sheetCountOf,
  storyPicked,
  surfaceStageOf,
  taskFacetsOf,
  taskNumberOf,
  tasksOf,
  technologyFacetsOf,
  USE_CASE_READER_LABELS,
  USE_CASE_READER_LABELS_PT_BR,
  useCaseReaderLabels,
} from './use-case-reader';
import {
  useCaseReaderBareMock,
  useCaseReaderDraftMock,
  useCaseReaderMock,
} from './use-case-reader.mock';

const data = useCaseReaderMock;
const story = (id: string) => {
  const found = data.stories.find(item => item.id === id);
  if (!found) throw new Error(`no story ${id}`);
  return found;
};

describe('use-case-reader', () => {
  it('has the same texts in both languages', () => {
    expect(Object.keys(USE_CASE_READER_LABELS_PT_BR).sort()).toEqual(
      Object.keys(USE_CASE_READER_LABELS).sort()
    );
    expect(useCaseReaderLabels({ print: 'Go' }).print).toBe('Go');
    expect(useCaseReaderLabels().castMap).toBe('Cast map');
  });

  it('picks every story when nothing is picked, and lights none', () => {
    expect(data.stories.every(item => storyPicked(item, null))).toBe(true);
    expect(pickedStoriesOf(data, null)).toEqual([]);
  });

  it('picks by who acts', () => {
    expect(pickedStoriesOf(data, { kind: 'actor', value: 'Regular' })).toEqual([
      'HU-AD-01',
      'HU-AD-02',
    ]);
  });

  it('picks by technology and by task', () => {
    expect(pickedStoriesOf(data, { kind: 'technology', value: 'smtp' })).toEqual([
      'HU-AD-04',
      'HU-AD-05',
    ]);
    expect(pickedStoriesOf(data, { kind: 'task', value: 'task-014' })).toEqual(['HU-AD-03']);
    expect(pickedStoriesOf(data, { kind: 'task', value: 'task-016' })).toEqual([]);
  });

  it('picks by character: the stories tied by name and the ones of who the character plays', () => {
    const picked = pickedStoriesOf(data, { kind: 'member', value: 'socrates' });
    expect(picked).toContain('HU-AD-05');
    expect(picked).toContain('HU-AD-02');
    expect(storyPicked(story('HU-AD-03'), { kind: 'member', value: 'nobody' }, [])).toBe(false);
  });

  it('counts the stories of each actor, in the order they appear', () => {
    const facets = actorFacetsOf(data);
    expect(facets[0]).toEqual({ id: 'Regular', label: 'Regular', count: 2 });
    expect(facets.reduce((sum, facet) => sum + facet.count, 0)).toBe(data.stories.length);
  });

  it('gives each character the avatar, and falls back to the portrait', () => {
    const socrates = memberFacetsOf(data)[0];
    expect(socrates?.label).toBe('Socrates');
    expect(socrates?.image).toContain('socrates.jpg');
    const bare = useCaseReaderBareMock.cast?.members[0];
    expect(bare && castImageOf(bare, 'avatar')).toContain('socrates.jpg');
    expect(bare && castImageOf(bare, 'scene')).toBeUndefined();
  });

  it('lists the technologies with how many stories cite each', () => {
    expect(technologyFacetsOf(data).map(facet => [facet.label, facet.count])).toEqual([
      ['SQLite', 3],
      ['MCP', 2],
      ['SMTP', 2],
    ]);
    expect(technologyFacetsOf(useCaseReaderBareMock)).toEqual([]);
  });

  it('lists every task once, by number, and says which cite no story', () => {
    expect(tasksOf(data).map(task => task.id)).toEqual([
      'task-011',
      'task-014',
      'task-015',
      'task-016',
      'task-017',
    ]);
    const facets = taskFacetsOf(data, 'cites no story yet');
    expect(facets.map(facet => facet.label)).toEqual(['011', '014', '015', '016', '017']);
    expect(facets[3]).toMatchObject({
      count: 0,
      hint: 'The panel of the counter — cites no story yet',
    });
    expect(taskNumberOf('task-018')).toBe('018');
    expect(taskNumberOf('42')).toBe('42');
  });

  it('with no list of tasks, keeps only the cited ones', () => {
    expect(tasksOf(useCaseReaderBareMock).map(task => task.id)).toEqual([
      'task-011',
      'task-014',
      'task-015',
    ]);
  });

  it('gives the marked text of a story, or its title as it is', () => {
    expect(segmentsOf(story('HU-AD-01')).filter(segment => segment.mark)).toHaveLength(4);
    expect(segmentsOf(story('HU-AD-03'))).toEqual([{ text: 'Cancel a served order' }]);
  });

  it('makes a chapter of each scenario with stories, and an item of each story', () => {
    const chapters = chaptersOf(data);
    expect(chapters.map(chapter => chapter.scenario.id)).toEqual(['lunch', 'pantry']);
    const items = readerItemsOf(data);
    expect(items).toHaveLength(data.stories.length);
    expect(items[0]).toEqual({
      id: 'HU-AD-01',
      title: 'Order the lunch',
      subtitle: 'Regular',
      number: 'AD-01',
    });
  });

  it('counts the sheets: cover, definitions, chapters and, when registered, the validation', () => {
    expect(sheetCountOf(data)).toBe(5);
    expect(sheetCountOf(useCaseReaderDraftMock)).toBe(4);
  });

  it('names the stage a surface has reached', () => {
    const [cli, , mail] = story('HU-AD-04').surfaces;
    expect(cli && surfaceStageOf(data, cli, 'Not started')).toBe('End to end');
    expect(mail && surfaceStageOf(data, mail, 'Not started')).toBe('Not started');
  });
});
