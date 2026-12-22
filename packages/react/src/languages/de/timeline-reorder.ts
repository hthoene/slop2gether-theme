import type { ComponentTexts } from '../../component-texts.js';
import { number } from './text.js';

export const TimelineReorder: ComponentTexts['TimelineReorder'] = {
  select: 'Auswählen',
  move: (count) => (count > 1 ? `${number(count)} Clips verschieben` : 'Clip verschieben'),
  before: 'Vor',
  beforeClip: (before, clip) => `${before} „${clip}“`,
  end: 'Ans Ende',
};
