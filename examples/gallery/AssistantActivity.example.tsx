import { useEffect, useState } from 'react';
import { AssistantActivity, MessageComposer, type MessageDraft } from '@slop2gether/react';
import type { Example } from './gallery';

const work = ['Reading the log of firing 41', 'Looking up the glaze', 'Writing the answer'];
const answer = 'The bowls stood on the hottest shelf. Move them to the middle.';

function KilnActivity() {
  const [step, setStep] = useState<number>();
  const [last, setLast] = useState('Answers can be wrong. Check them against the kiln log.');
  const [draft, setDraft] = useState<MessageDraft>({ text: 'Why did the glaze run?', files: [] });

  useEffect(() => {
    if (step === undefined) return;
    const timer = setTimeout(() => {
      if (step + 1 < work.length) setStep(step + 1);
      else {
        setStep(undefined);
        setLast(answer);
      }
    }, 1600);
    return () => clearTimeout(timer);
  }, [step]);

  return (
    <div>
      <AssistantActivity
        activity={step === undefined ? undefined : work[step]}
        result={last}
        onStop={() => {
          setStep(undefined);
          setLast('Stopped. Nothing was changed.');
        }}
      >
        {last}
      </AssistantActivity>
      <MessageComposer
        label="Message about the firing"
        attachments={false}
        draft={draft}
        onChange={setDraft}
        onSend={() => {
          setDraft({ text: '', files: [] });
          setStep(0);
        }}
      />
    </div>
  );
}

export default {
  group: 'Assistant',
  render: KilnActivity,
  icon: 'M3 12h3l2-5 4 10 2-5h2 M18 9h4v6h-4z',
} satisfies Example;
