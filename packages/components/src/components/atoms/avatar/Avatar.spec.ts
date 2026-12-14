import { mount } from '@vue/test-utils';
import { QAvatar, Quasar } from 'quasar';
import { describe, expect, it } from 'vitest';
import { avatarPortraitMock, generateMockData } from './Avatar.mock';
import type { AvatarProps } from './Avatar.types';
import Avatar from './Avatar.vue';

const mountWithQuasar = (props: AvatarProps) =>
  mount(Avatar, {
    props,
    global: {
      plugins: [Quasar],
      components: { QAvatar },
    },
  });

describe('Avatar', () => {
  it('renders initials test when no image is provided', () => {
    const { props } = generateMockData();
    const wrapper = mountWithQuasar({ ...props, imagem: undefined });
    expect(wrapper.find('.storytype-avatar__initials').text()).toBe('SV');
  });

  it('renders the image with the alt attribute when provided', () => {
    const wrapper = mountWithQuasar({
      titulo: 'Sidarta Veloso',
      imagem: 'https://example.com/x.png',
      alt: 'Sidarta',
      size: 'md',
    });
    const img = wrapper.find('img');
    expect(img.attributes('alt')).toBe('Sidarta');
  });

  it('renders title and subtitle', () => {
    const { props } = generateMockData();
    const wrapper = mountWithQuasar(props);
    expect(wrapper.find('.storytype-avatar__title').text()).toBe(props.titulo);
    expect(wrapper.find('.storytype-avatar__subtitle').text()).toBe(props.subtitulo);
  });

  it('applies the light theme class', () => {
    const wrapper = mountWithQuasar({
      titulo: 'X',
      size: 'md',
      tema: 'light',
    });
    expect(wrapper.find('div.q-pl-md').classes()).toContain('text-white');
  });

  it('keeps the circle by default', () => {
    const { props } = generateMockData();
    const wrapper = mountWithQuasar(props);
    expect(wrapper.find('.storytype-avatar__portrait').exists()).toBe(false);
    expect(wrapper.findComponent(QAvatar).exists()).toBe(true);
  });

  it('shows a 3x4 portrait in grey with the credit', () => {
    const wrapper = mountWithQuasar(avatarPortraitMock);
    const portrait = wrapper.find('.storytype-avatar__portrait');
    expect(portrait.attributes('style')).toContain('width: 90px');
    expect(portrait.attributes('style')).toContain('height: 120px');
    expect(portrait.classes()).toContain('storytype-avatar__portrait--grayscale');
    expect(wrapper.find('img').attributes('title')).toBe(avatarPortraitMock.credit);
    expect(wrapper.findComponent(QAvatar).exists()).toBe(false);
  });
});
