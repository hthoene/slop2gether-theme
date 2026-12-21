import { forwardRef, type ReactElement, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { Figure } from './figure.js';
import { Section, type SectionProps } from './section.js';

export type PortfolioProject = {
  id: string;
  image: ReactElement;
  title: ReactNode;
  details: ReactNode;
  weight?: number;
};

export type PortfolioSectionProps = Omit<SectionProps, 'children'> & {
  projects: readonly PortfolioProject[];
};

export const PortfolioSection = forwardRef<HTMLElement, PortfolioSectionProps>(
  function PortfolioSection({ projects, className, ...props }, ref) {
    if (!projects.length) return null;

    return (
      <Section {...props} ref={ref} className={classes('s2g-portfolio-section', className)}>
        <ul role="list">
          {projects.map(({ id, image, title, details, weight }) => {
            const style: ControlProps<'li'>['style'] =
              weight && weight > 0 ? { '--s2g-portfolio-weight': weight } : undefined;
            return (
              <li key={id} style={style}>
                <Figure caption={<strong>{title}</strong>} credit={details}>
                  {image}
                </Figure>
              </li>
            );
          })}
        </ul>
      </Section>
    );
  },
);
