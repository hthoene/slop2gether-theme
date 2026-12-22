import { LayoutPicker } from '@slop2gether/react';
import { Frame, type Slide } from './meridian-slides';

const photoLayouts = [
  { value: 'text', label: 'Text first' },
  { value: 'photo', label: 'Photo first' },
  { value: 'full', label: 'Full photo' },
] as const;

const textLayouts = [
  { value: 'text', label: 'Left aligned' },
  { value: 'center', label: 'Centered' },
] as const;

export function SlideLayouts({ slide, edit }: { slide: Slide; edit: (next: Slide) => void }) {
  const layouts = slide.image ? photoLayouts : textLayouts;
  const preview = {
    ...slide,
    title: slide.title || 'Title',
    caption: slide.caption || 'Caption',
  };
  return (
    <LayoutPicker
      label="Slide layout"
      style={{ '--s2g-layout-min': '4rem' }}
      items={layouts.map(({ value, label }) => ({
        value,
        label,
        preview: <Frame slide={{ ...preview, layout: value }} />,
      }))}
      value={slide.layout ?? 'text'}
      onValueChange={(value) => {
        const layout = layouts.find((item) => item.value === value);
        if (layout) edit({ ...slide, layout: layout.value });
      }}
    />
  );
}
