import type { Img } from './types';

export const PICTURE_STYLES = [['photo', 'Large photo'], ['cutout', 'Cut-out (white or transparent background)'], ['circle', 'Round photo']];
export const FEATURE_ICONS = ['leaf', 'shield', 'globe', 'hands', 'truck', 'drop'];

export interface HeroSlide {
  show: string; tab: string; tabImage?: Img; badge?: string; titleTop: string; titleAccent?: string; text?: string;
  button?: string; href?: string; features: { icon: string; text: string }[];
  image?: Img; style: string; decorations: Img[];
}
export interface Hero { seconds: string; slides: HeroSlide[] }

export const blankSlide = (): HeroSlide => ({
  show: 'yes', tab: 'New slide', tabImage: { url: '', alt: '' }, badge: '', titleTop: '', titleAccent: '', text: '',
  button: 'Explore Products', href: '/food-ingredients', features: [], image: { url: '', alt: '' }, style: 'photo', decorations: [],
});

/** The saved hero, or one built from the older home page text so the page never goes empty. */
export function heroFrom(v: any): Hero {
  if (v?.hero?.slides?.length) {
    return { seconds: v.hero.seconds || '6', slides: v.hero.slides.map((s: any) => ({ ...blankSlide(), ...s, style: PICTURE_STYLES.some(([k]) => k === s.style) ? s.style : 'photo', features: s.features || [], decorations: s.decorations || [] })) };
  }
  return {
    seconds: '6',
    slides: (v?.slides || []).filter((s: any) => s.title).map((s: any, n: number) => ({
      ...blankSlide(), tab: v.cards?.[n]?.title || `Slide ${n + 1}`, tabImage: s.image, badge: v.badge, titleTop: s.title, text: s.text,
      button: v.exploreCta, href: v.exploreHref, image: s.image,
    })),
  };
}
