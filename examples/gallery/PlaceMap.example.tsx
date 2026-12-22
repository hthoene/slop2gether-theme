import { useState } from 'react';
import { Checkbox, DescriptionList, PlaceMap } from '@slop2gether/react';
import type { Example } from './gallery';
import { categories, places, WithyBend, type MuseumPlace } from './withy-bend';

// The sample visit stays at one moment, so opening times read the same every day.
const now = 13 * 60 + 40;

const clock = (minutes: number) =>
  `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;

function isOpen({ hours }: MuseumPlace) {
  return !!hours && hours[0] <= now && now < hours[1];
}

function opening(place: MuseumPlace) {
  if (!place.hours) return 'Closed today';
  const [opens, closes] = place.hours;
  if (now < opens) return `Opens at ${clock(opens)}`;
  return isOpen(place) ? `Open until ${clock(closes)}` : `Closed since ${clock(closes)}`;
}

function describe(place: MuseumPlace) {
  const { id, name, category, x, y, keywords, minutes, access, stepFree, today } = place;
  return {
    ...{ id, name, category, x, y, keywords },
    summary: opening(place),
    details: (
      <DescriptionList
        items={[
          { id: 'today', label: 'Today', value: today },
          {
            id: 'walk',
            label: 'Walk',
            value: minutes ? `${minutes} min from Ferry Gate` : 'At Ferry Gate',
          },
          { id: 'access', label: stepFree ? 'Step-free' : 'Not step-free', value: access },
        ]}
        style={{ '--s2g-description-list-label-width': '6.5rem' }}
      />
    ),
  };
}

const icons = categories.map(({ id, label, path }) => ({
  id,
  label,
  icon: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  ),
}));

function PlaceMapDemo() {
  const [selected, setSelected] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [stepFree, setStepFree] = useState(false);
  const shown = places.filter((place) => (!open || isOpen(place)) && (!stepFree || place.stepFree));

  return (
    <div>
      <h3 style={{ margin: 0, fontSize: 'var(--s2g-font-size-xl)', lineHeight: 1.2 }}>
        Withy Bend Open-Air Museum
      </h3>
      <p style={{ margin: 'var(--s2g-space-1) 0 var(--s2g-space-5)', textWrap: 'pretty' }}>
        Saturday 17 July, <time dateTime="13:40">13:40</time>. Workshops close at 17:00, the gate at
        17:30.
      </p>
      <PlaceMap
        label="Museum plan"
        width={1000}
        height={800}
        places={shown.map(describe)}
        categories={icons}
        value={selected}
        onValueChange={setSelected}
        onFiltersReset={() => {
          setOpen(false);
          setStepFree(false);
        }}
        filters={
          <>
            <label className="s2g-choice">
              <Checkbox checked={open} onChange={(event) => setOpen(event.currentTarget.checked)} />
              Open now
            </label>
            <label className="s2g-choice">
              <Checkbox
                checked={stepFree}
                onChange={(event) => setStepFree(event.currentTarget.checked)}
              />
              Step-free
            </label>
          </>
        }
      >
        <WithyBend />
      </PlaceMap>
    </div>
  );
}

export default {
  group: 'Data',
  fullWidth: true,
  render: PlaceMapDemo,
  icon: 'M12 21c5-6 7-9 7-12a7 7 0 1 0-14 0c0 3 2 6 7 12Z M12 6.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z',
} satisfies Example;
