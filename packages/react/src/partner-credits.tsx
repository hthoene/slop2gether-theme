import { forwardRef, type ReactElement, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { Section, type SectionProps } from './section.js';

export type PartnerCredit = {
  id: string;
  name: ReactNode;
  logo: ReactElement;
  ratio?: number;
  contribution?: ReactNode;
};

export type PartnerCreditsProps = Omit<SectionProps, 'children'> & {
  partners: readonly PartnerCredit[];
};

export const PartnerCredits = forwardRef<HTMLElement, PartnerCreditsProps>(function PartnerCredits(
  { partners, className, ...props },
  ref,
) {
  if (!partners.length) return null;

  return (
    <Section {...props} ref={ref} className={classes('s2g-partner-credits', className)}>
      <ul role="list">
        {partners.map(({ id, name, logo, ratio, contribution }) => {
          const style: ControlProps<'li'>['style'] =
            ratio && ratio > 0 && Number.isFinite(ratio)
              ? { '--s2g-partner-ratio': ratio }
              : undefined;
          return (
            <li key={id} style={style}>
              <div aria-hidden="true">{logo}</div>
              <strong>{name}</strong>
              {contribution != null && <span>{contribution}</span>}
            </li>
          );
        })}
      </ul>
    </Section>
  );
});
