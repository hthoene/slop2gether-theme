import { KeyFigures, TextLink } from '@slop2gether/react';
import type { Example } from './gallery';

export default {
  fullWidth: true,
  group: 'Data',
  render: () => (
    <KeyFigures
      caption="The three most visited U.S. national parks in 2025"
      finding="Great Smoky Mountains recorded more visits than Zion and Yellowstone combined."
      category="National park"
      unit="Recreation visits"
      figures={[
        { label: 'Great Smoky Mountains', value: '11,527,939' },
        { label: 'Zion', value: '4,984,525' },
        { label: 'Yellowstone', value: '4,762,988' },
      ]}
      source={
        <>
          Figures from the{' '}
          <TextLink href="https://www.nps.gov/orgs/1207/03-13-26-2025-visitation-statsitics.htm">
            National Park Service
          </TextLink>
        </>
      }
    />
  ),
  icon: 'M3 4h18 M3 9h6 M14 9h7 M3 14h4 M16 14h5 M3 19h8 M15 19h6',
} satisfies Example;
