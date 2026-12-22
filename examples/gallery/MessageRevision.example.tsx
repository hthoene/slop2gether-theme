import { useState } from 'react';
import { AssistantAnswer, MessageHistory, MessageRevision } from '@slop2gether/react';
import type { Example } from './gallery';

const first = {
  question: 'How long does the kiln need to cool?',
  answer: 'About 14 hours from cone 6. Open it below 120 °C.',
};

function KilnRevision() {
  const [versions, setVersions] = useState([first]);
  const [version, setVersion] = useState(1);
  const { question, answer } = versions[version - 1];
  return (
    <MessageHistory
      label="Questions about the kiln"
      live="off"
      style={{ '--s2g-message-history-height': '17rem' }}
      messages={[
        {
          id: 'question',
          sender: 'You',
          outgoing: true,
          plain: true,
          content: (
            <MessageRevision
              text={question}
              version={version}
              versionCount={versions.length}
              onVersionChange={setVersion}
              onRevise={(text) => {
                const reply = `This demo has one answer only. It would now answer “${text}”.`;
                setVersions([...versions, { question: text, answer: reply }]);
                setVersion(versions.length + 1);
              }}
            />
          ),
        },
        {
          id: `answer-${version}`,
          sender: 'Assistant',
          plain: true,
          content: <AssistantAnswer text={answer} />,
        },
      ]}
    />
  );
}

export default {
  group: 'Assistant',
  render: KilnRevision,
  icon: 'M4 20l1-4L16 5l3 3L8 19z M14 7l3 3 M3 9l3-3-3-3 M12 20h8',
} satisfies Example;
