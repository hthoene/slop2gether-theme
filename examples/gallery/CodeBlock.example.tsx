import { CodeBlock } from '@slop2gether/react';
import type { Example } from './gallery';

const styles = `.workshop-card {
  --s2g-card-padding: 1rem;
  --s2g-card-radius: var(--s2g-radius-md);
}`;

function CodeBlockDemo() {
  return (
    <div className="field-demo">
      <CodeBlock label="styles.css" text={styles} copyButtonProps={{ children: 'Copy CSS' }} />
      <CodeBlock
        label="Terminal"
        text='node tools/find-component.mjs "code block"'
        copyButtonProps={{ children: 'Copy command' }}
      />
    </div>
  );
}

export default {
  group: 'Data',
  render: CodeBlockDemo,
  icon: 'M7 6l-6 6 6 6 M17 6l6 6-6 6 M14 3l-4 18',
} satisfies Example;
