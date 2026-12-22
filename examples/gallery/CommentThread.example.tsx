import type { Example } from './gallery';
import { LocalDiscussion } from './local-discussion';

function SoundCheck() {
  return (
    <LocalDiscussion
      label="Sound walk meeting point"
      initial={[
        {
          id: 'question',
          author: 'Eli',
          text: 'Which entrance to the covered market has step-free access?',
        },
        {
          id: 'answer',
          author: 'Sana',
          text: 'The east gate by the fish stalls. I’ll mark it on the sound walk map.',
        },
      ]}
    />
  );
}

export default {
  group: 'Data',
  render: SoundCheck,
  icon: 'M3 4h15v11H8l-5 4z M7 8h7 M7 11h4 M21 9v12l-4-3h-6',
} satisfies Example;
