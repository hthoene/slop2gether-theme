import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';
import { Figure, type FigureProps } from './figure.js';

export type PhotoEssayImage = ControlProps<'img'> &
  Pick<FigureProps, 'caption' | 'credit'> & {
    src: string;
    alt: string;
    width: number;
    height: number;
  };

export type PhotoEssayProps = Omit<ControlProps<'div'>, 'children'> & {
  label: string;
  rows: readonly (PhotoEssayImage | readonly [PhotoEssayImage, PhotoEssayImage])[];
};

function photo({ caption, credit, alt, ...image }: PhotoEssayImage) {
  return (
    <Figure key={image.src} caption={caption} credit={credit}>
      <img {...image} alt={alt} />
    </Figure>
  );
}

export const PhotoEssay = forwardRef<HTMLDivElement, PhotoEssayProps>(function PhotoEssay(
  { label, rows, className, ...props },
  ref,
) {
  if (!rows.length) return null;
  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      ref={ref}
      className={classes('s2g-photo-essay', className)}
    >
      {rows.map((row) => {
        if ('src' in row) return photo(row);
        const columns = row.map(({ width, height }) => `${width / height}fr`).join(' ');
        const style: ControlProps<'div'>['style'] = { '--s2g-photo-essay-columns': columns };
        return (
          <div className="s2g-photo-essay-pair" key={row[0].src} style={style}>
            {row.map(photo)}
          </div>
        );
      })}
    </div>
  );
});
