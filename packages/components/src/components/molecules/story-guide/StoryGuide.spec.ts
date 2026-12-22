import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import {
  storyGuideMock,
  storyGuideNoTaskMock,
  storyGuidePtBrMock,
  storyGuideSimpleMock,
} from './StoryGuide.mock';
import StoryGuide from './StoryGuide.vue';

describe('StoryGuide', () => {
  it('says where the story is and what is missing', () => {
    const wrapper = mount(StoryGuide, { props: storyGuideMock });
    const { story, data } = storyGuideMock;
    const station = data.stations[story.station]?.label;
    expect(wrapper.text()).toContain(
      `Station ${story.station + 1} of ${data.stations.length}: ${station}.`
    );
    expect(wrapper.find('.storytype-story-guide__missing').text()).toContain(story.nextStep);
    expect(wrapper.text()).toContain('Agora Diner');
  });

  it('lists each surface with the stage it has reached and why on hover', () => {
    const surfaces = mount(StoryGuide, { props: storyGuideMock }).findAll(
      '.storytype-story-guide__surface'
    );
    expect(surfaces.map(surface => surface.text())).toEqual([
      'CLIEnd to end',
      'PanelProven on the surface',
      'E-mailNot started',
    ]);
    expect(surfaces[0]?.classes()).toContain('storytype-story-guide__surface--ready');
    expect(surfaces[2]?.attributes('title')).toBe('No e-mail cites the story yet.');
  });

  it('shows the tasks with their title, or says none cites the story', () => {
    const withTask = mount(StoryGuide, {
      props: { ...storyGuideMock, story: storyGuideMock.data.stories[2] ?? storyGuideMock.story },
    });
    const task = withTask.find('[data-task="task-014"]');
    expect(task.text()).toContain('Cancelling an order already served');
    expect(task.text()).toContain('open');
    const none = mount(StoryGuide, { props: storyGuideNoTaskMock });
    expect(none.text()).toContain('No task cites this story.');
  });

  it('opens with the plain words only under the simple reading', () => {
    expect(
      mount(StoryGuide, { props: storyGuideMock }).find('.storytype-story-guide__plain').exists()
    ).toBe(false);
    expect(
      mount(StoryGuide, { props: storyGuideSimpleMock })
        .find('.storytype-story-guide__plain')
        .text()
    ).toBe('The customer eats now and pays at the end of the month.');
  });

  it('keeps a place for the scene, and takes one from the slot', () => {
    expect(mount(StoryGuide, { props: storyGuideMock }).text()).toContain('No scene drawn yet.');
    const drawn = mount(StoryGuide, {
      props: storyGuideMock,
      slots: { scene: '<figure class="drawn" />' },
    });
    expect(drawn.find('.drawn').exists()).toBe(true);
    expect(drawn.text()).not.toContain('No scene drawn yet.');
  });

  it('shows the characters of the story with their avatar', () => {
    const wrapper = mount(StoryGuide, {
      props: { ...storyGuideMock, story: storyGuideMock.data.stories[0] ?? storyGuideMock.story },
    });
    const characters = wrapper.findAll('.storytype-story-guide__character');
    expect(characters.map(character => character.text())).toEqual(['Socrates', 'Plato']);
    expect(characters[0]?.find('img').attributes('src')).toContain('socrates.jpg');
  });

  it('speaks the language of the labels', () => {
    const text = mount(StoryGuide, { props: storyGuidePtBrMock }).text();
    expect(text).toContain('Onde está');
    expect(text).toContain('O que falta');
  });
});
