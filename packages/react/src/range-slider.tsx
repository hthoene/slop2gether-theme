'use client';

import { forwardRef } from 'react';
import { getRangeSliderBounds } from '@slop2gether/theme/components/range-slider.mjs';
import { classes, type ControlProps } from './control.js';
import { FormGroup, type FormGroupProps } from './form-group.js';
import { SliderMarks } from './slider-marks.js';
import { Slider, type SliderProps } from './slider.js';
import { useTexts } from './language.js';

export const rangeSliderTexts = {
  lowerLabel: 'Minimum',
  upperLabel: 'Maximum',
};

export type SliderRange = { lower: number; upper: number };

export type RangeSliderProps = Omit<FormGroupProps, 'children'> &
  Pick<
    SliderProps,
    'min' | 'max' | 'step' | 'readOnly' | 'marks' | 'showBounds' | 'formatValue'
  > & {
    value: SliderRange;
    minSpan?: number;
    maxSpan?: number;
    onValueChange: (range: SliderRange) => void;
    lowerLabel?: string;
    upperLabel?: string;
    lowerName?: string;
    upperName?: string;
  };

export const RangeSlider = forwardRef<HTMLFieldSetElement, RangeSliderProps>(function RangeSlider(
  {
    value,
    minSpan,
    maxSpan,
    onValueChange,
    min = 0,
    max = 100,
    step,
    readOnly,
    marks,
    showBounds,
    formatValue,
    lowerLabel,
    upperLabel,
    lowerName,
    upperName,
    className,
    ...group
  },
  ref,
) {
  const texts = useTexts('RangeSlider', rangeSliderTexts, { lowerLabel, upperLabel });
  const {
    lower,
    upper,
    lowerMin,
    lowerMax,
    upperMin,
    upperMax,
    minSpan: gap,
  } = getRangeSliderBounds({
    ...value,
    min,
    max,
    step,
    minSpan,
    maxSpan,
  });
  const scale: ControlProps<'div'>['style'] = {
    '--s2g-range-lower-min': (lowerMin - min) / (max - min),
    '--s2g-range-upper-max': (upperMax - min) / (max - min),
    '--s2g-range-min-span': gap / (max - min),
    '--s2g-range-lower': (lower - min) / (max - min),
    '--s2g-range-upper': (upper - min) / (max - min),
  };
  const shared = {
    form: group.form,
    step,
    readOnly,
    'aria-disabled': group['aria-disabled'],
    formatValue,
  };

  return (
    <FormGroup {...group} className={classes('s2g-range-slider', className)} ref={ref}>
      <div className="s2g-range-scale" style={scale}>
        <Slider
          {...shared}
          label={texts.lowerLabel}
          name={lowerName}
          min={lowerMin}
          max={lowerMax}
          value={lower}
          onChange={(event) => onValueChange({ lower: event.currentTarget.valueAsNumber, upper })}
        />
        <SliderMarks min={min} max={max} marks={marks} />
        <Slider
          {...shared}
          label={texts.upperLabel}
          name={upperName}
          min={upperMin}
          max={upperMax}
          value={upper}
          onChange={(event) => onValueChange({ lower, upper: event.currentTarget.valueAsNumber })}
        />
      </div>
      {showBounds && (
        <span data-bounds="">
          <bdi>{formatValue?.(min) ?? min}</bdi>
          <bdi>{formatValue?.(max) ?? max}</bdi>
        </span>
      )}
    </FormGroup>
  );
});
