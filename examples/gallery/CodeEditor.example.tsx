import { useMemo, useState } from 'react';
import {
  Button,
  CodeEditor,
  Stack,
  type CodeCompletionRequest,
  type CodeProblem,
} from '@slop2gether/react';
import type { Example } from './gallery';

const saved = `# Greenhouse 2, west bench
name: West bench
sensor: bench-w
check-every: 10 min

climate:
  day: 21      # °C from sunrise
  night: 16
  open-roof-above: 26

watering:
  - crop: tomatoes
    at: "06:30"
    minutes: 12
  - crop: basil
    at: "07:15"
    minutes: 72
`;

const crops = [
  { label: 'basil', detail: 'dries out fast' },
  { label: 'chard', detail: 'twice a week' },
  { label: 'cucumbers', detail: 'daily' },
  { label: 'tomatoes', detail: 'daily, early' },
];
const fields = [
  {
    label: 'crop',
    info: 'Starts another watering with a crop, a time and its length.',
    insert: '- crop: ${crop}\n  at: "${time}"\n  minutes: ${minutes}',
  },
  { label: 'check-every', detail: 'minutes' },
  { label: 'open-roof-above', detail: '°C' },
];

function suggest({ before }: CodeCompletionRequest) {
  return /crop:\s*\w*$/.test(before) ? crops : /^\s*[\w-]*$/.test(before) ? fields : [];
}

/** The greenhouse knows its limits, so it can say what is wrong and where. */
function check(text: string) {
  const problems: CodeProblem[] = [];
  text.split('\n').forEach((content, index) => {
    const [, key, value] = /^\s*(?:- )?([\w-]+):\s*"?([^"#]*?)"?\s*(?:#.*)?$/.exec(content) ?? [];
    if (!value) return;
    const column = content.indexOf(value, content.indexOf(':')) + 1;
    const place = { line: index + 1, column, endColumn: column + value.length };
    const known = crops.some(({ label }) => label === value);
    if (key === 'minutes' && !(Number(value) <= 30))
      problems.push({ ...place, message: 'The tank runs dry after 30 minutes.' });
    else if (key === 'at' && !/^([01]\d|2[0-3]):[0-5]\d$/.test(value))
      problems.push({ ...place, message: 'Write the time like "06:30".' });
    else if (key === 'crop' && !known)
      problems.push({
        ...place,
        severity: 'warning',
        message: `Nobody planted ${value} on this bench.`,
      });
  });
  return problems;
}

function CodeEditorDemo() {
  const [text, setText] = useState(saved);
  const [active, setActive] = useState(saved);
  const problems = useMemo(() => check(text), [text]);
  const errors = problems.filter(({ severity }) => severity !== 'warning').length;

  return (
    <Stack>
      <CodeEditor
        label="west-bench.yaml"
        hint="Controls light, roof and water on the bench. Press F8 to jump to a problem."
        language="yaml"
        value={text}
        onValueChange={setText}
        problems={problems}
        completions={suggest}
      />
      <Stack direction="row" gap="small">
        <Button
          variant="primary"
          aria-disabled={errors > 0 || text === active}
          onClick={() => !errors && setActive(text)}
        >
          Send to greenhouse
        </Button>
        <Button aria-disabled={text === active} onClick={() => setText(active)}>
          Back to running settings
        </Button>
        <span role="status">
          {errors
            ? `Fix ${errors === 1 ? 'one value' : `${errors} values`} before sending.`
            : text === active
              ? 'The greenhouse runs with these settings.'
              : 'Not sent yet.'}
        </span>
      </Stack>
    </Stack>
  );
}

export default {
  group: 'Fields',
  render: CodeEditorDemo,
  icon: 'M8 6 2 12l6 6 M16 6l6 6-6 6 M14 4l-4 16',
} satisfies Example;
