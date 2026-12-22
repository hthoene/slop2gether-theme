import { useState } from 'react';
import { AssistantQuestion, Stack, type QuestionAnswer } from '@slop2gether/react';
import type { Example } from './gallery';

function KilnQuestions() {
  const [cone, setCone] = useState<QuestionAnswer>();
  const [pieces, setPieces] = useState<QuestionAnswer>();
  return (
    <Stack gap="large">
      <AssistantQuestion
        question="How hot should firing 42 get?"
        choices={[
          {
            id: '5',
            label: 'Cone 5',
            description: 'Fen Green stays put, the clay is a bit softer.',
          },
          { id: '6', label: 'Cone 6', description: 'Harder clay, but the glaze may run again.' },
        ]}
        ownAnswer
        answer={cone}
        onAnswer={setCone}
        onChangeAnswer={() => setCone(undefined)}
      />
      <AssistantQuestion
        question="What goes into the kiln?"
        choices={[
          { id: 'bowls', label: 'Nine bowls' },
          { id: 'jugs', label: 'Four jugs' },
          { id: 'tiles', label: 'Test tiles' },
        ]}
        multiple
        answer={pieces}
        onAnswer={setPieces}
        onChangeAnswer={() => setPieces(undefined)}
      />
    </Stack>
  );
}

export default {
  group: 'Assistant',
  render: KilnQuestions,
  icon: 'M4 4h16v6H4z M4 14h16v6H4z M7 7h6 M7 17h6 M17 7h.01',
} satisfies Example;
