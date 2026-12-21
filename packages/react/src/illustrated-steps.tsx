import { forwardRef, type ReactElement, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { Figure } from './figure.js';

export type IllustratedStepsProps = ControlProps<'ol'>;

export const IllustratedSteps = forwardRef<HTMLOListElement, IllustratedStepsProps>(
  function IllustratedSteps({ className, ...props }, ref) {
    return <ol {...props} ref={ref} className={classes('s2g-illustrated-steps', className)} />;
  },
);

export type IllustratedStepProps = ControlProps<'li'> & {
  children: ReactNode;
  illustration?: ReactElement;
};

export const IllustratedStep = forwardRef<HTMLLIElement, IllustratedStepProps>(
  function IllustratedStep({ children, illustration, ...props }, ref) {
    return (
      <li {...props} ref={ref}>
        <div>
          <div>{children}</div>
          {illustration && <Figure>{illustration}</Figure>}
        </div>
      </li>
    );
  },
);
