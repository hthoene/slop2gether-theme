import { useCallback, useRef, useState } from 'react';
import { Button, FormField, MultiSelect, Switch } from '@slop2gether/react';
import { createHighlightMatcher } from '@slop2gether/theme/components/highlight.mjs';
import type { Example } from './gallery';

function topicGroup(group: string, labels: string[]) {
  return labels.map((label) => ({ value: label, label, group }));
}

const topics = [
  ...topicGroup('Visual design', [
    'Brand design',
    'Color theory',
    'Iconography',
    'Illustration',
    'Résumé design',
    'Typography',
  ]),
  ...topicGroup('Interaction', [
    'Animation',
    'Interaction design',
    'Mobile design',
    'Motion design',
    'Prototyping',
    'Responsive layouts',
  ]),
  { value: 'Content design', label: 'Content design', group: 'Information' },
  {
    value: 'Data visualization',
    label: 'Data visualization',
    description: 'Beginner workshop',
    keywords: 'charts graphs',
    group: 'Information',
  },
  { value: 'Information architecture', label: 'Information architecture', group: 'Information' },
  {
    value: 'Internationalization',
    label: 'Internationalization',
    keywords: 'i18n',
    group: 'Information',
  },
  ...topicGroup('Research', ['Field research', 'Usability testing', 'User research']),
  {
    value: 'Design systems',
    label: 'Design systems',
    disabled: true,
    disabledReason: 'Workshop full',
  },
  { value: 'Accessibility', label: 'Accessibility' },
];

const speakers = [
  { value: 'nk', label: 'Nina Kim', group: 'Panelists' },
  {
    value: 'al',
    label: 'Avery Lee',
    description: 'Seattle',
    group: 'Panelists',
    disabled: true,
    disabledReason: 'Speaking at another session',
  },
  { value: 'mp', label: 'Maya Patel', description: 'Toronto', group: 'Panelists' },
  { value: 'mp2', label: 'Maya Patel', description: 'Bristol', group: 'Panelists' },
  { value: 'jl', label: 'Jordan Lee', group: 'Facilitators' },
  { value: 'mr', label: 'Maya Rivera', group: 'Facilitators' },
  { value: 'jg', label: 'José García', group: 'Facilitators' },
  { value: 'sl', label: 'Sam Lee', group: 'Facilitators' },
];

const topicLimit = 7;
const speakerLimit = 2;

function MultiSelectDemo() {
  const [locked, setLocked] = useState(false);
  const [readOnly, setReadOnly] = useState(false);
  const [limitTopics, setLimitTopics] = useState(false);
  const [submitted, setSubmitted] = useState('');
  const [selected, setSelected] = useState([
    'Accessibility',
    'Typography',
    'Animation',
    'Iconography',
    'Prototyping',
    'User research',
  ]);
  const [guests, setGuests] = useState<string[]>([]);
  const [ignoreAccents, setIgnoreAccents] = useState(false);
  const [lastQuery, setLastQuery] = useState('');
  const failedOnce = useRef(false);
  const loadSpeakers = useCallback(
    async (query: string, signal: AbortSignal) => {
      setLastQuery(query);
      const term = query.toLowerCase();
      await new Promise((resolve) => setTimeout(resolve, term.length === 3 ? 1200 : 550));
      if (term === 'error' || (term === 'sam' && !failedOnce.current && !signal.aborted)) {
        if (term === 'sam') failedOnce.current = true;
        throw new Error('Speaker search unavailable');
      }
      const matcher = createHighlightMatcher(query, { ignoreAccents });
      return speakers.filter(({ label }) => matcher.test(label));
    },
    [ignoreAccents],
  );

  return (
    <form
      className="field-demo"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setSubmitted(Array.from(data, ([key, value]) => `${key}=${value}`).join(', '));
      }}
    >
      <div className="row">
        <label className="row">
          Lock selections
          <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
        </label>
        <label className="row">
          Read only
          <Switch
            checked={readOnly}
            onChange={(event) => setReadOnly(event.currentTarget.checked)}
          />
        </label>
        <label className="row">
          Ignore accents
          <Switch
            checked={ignoreAccents}
            onChange={(event) => setIgnoreAccents(event.currentTarget.checked)}
          />
        </label>
        <label className="row">
          Limit to {topicLimit} topics
          <Switch
            checked={limitTopics}
            onChange={(event) => setLimitTopics(event.currentTarget.checked)}
          />
        </label>
      </div>
      <FormField
        label="Topics"
        hint={
          locked
            ? 'Selections are locked. You can still review all topics and submit the form.'
            : !readOnly && (!limitTopics || selected.length < topicLimit)
              ? 'Try “systems full” or ignore accents for “resume”. Space removes the focused topic.'
              : undefined
        }
      >
        <MultiSelect
          aria-disabled={locked}
          readOnly={readOnly}
          options={topics}
          searchMode="words"
          ignoreAccents={ignoreAccents}
          fixedValues={['Accessibility']}
          maxSelections={limitTopics ? topicLimit : undefined}
          selectionCount
          unlimitedCountLabel={(count) => `${count} ${count === 1 ? 'topic' : 'topics'} selected`}
          maxVisible={2}
          moreLabel={(count) => (count === 1 ? 'Show 1 more topic' : `Show ${count} more topics`)}
          collapseLabel="Show fewer topics"
          value={selected}
          onValueChange={setSelected}
          name="topics"
          placeholder="Search topics"
          formatResults={(total, available) =>
            `${total} ${total === 1 ? 'topic' : 'topics'} found · ${available} available`
          }
          listLabel="Workshop topics"
          unavailableLabel="Full"
          selectedLabel="Selected topics"
          clearAllLabel="Clear optional topics"
        />
      </FormField>
      <p>Last speaker request: {lastQuery || 'None'}</p>
      <FormField
        label="Guest speakers"
        hint={
          !locked && !readOnly && guests.length < speakerLimit
            ? '“Sam” fails once. Tap Retry or press Enter. Try “Lee” or ignore accents for “Jose”.'
            : undefined
        }
      >
        <MultiSelect
          aria-disabled={locked}
          readOnly={readOnly}
          options={speakers.slice(0, 3)}
          maxSelections={speakerLimit}
          selectionCount={(count, limit) => `${count} of ${limit} speakers selected`}
          ignoreAccents={ignoreAccents}
          loadOptions={loadSpeakers}
          minQueryLength={3}
          debounceMs={300}
          loadingMessage="Searching speakers…"
          emptyMessage="No more matches. Try another name."
          errorMessage="Speaker search failed."
          value={guests}
          onValueChange={setGuests}
          name="speakers"
          placeholder="Search speakers"
          formatResults={(total, available) =>
            `${total} ${total === 1 ? 'speaker' : 'speakers'} found · ${available} available`
          }
          listLabel="Guest speakers"
          selectedLabel="Selected speakers"
          clearAllLabel="Clear all speakers"
        />
      </FormField>
      <Button type="submit">Show form values</Button>
      <output hidden={!submitted}>
        <strong>Last submission</strong>
        <br />
        {submitted}
      </output>
    </form>
  );
}

export default {
  group: 'Fields',
  render: MultiSelectDemo,
  icon: 'M3 3h18v9H3z M14 7l2 2 2-2 M3 16h8v5H3z M15 16h6v5h-6z',
} satisfies Example;
