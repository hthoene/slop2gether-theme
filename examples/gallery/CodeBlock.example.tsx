import { useState } from 'react';
import { Checkbox, CodeBlock } from '@slop2gether/react';
import type { Example } from './gallery';

const styles = `.workshop-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
  gap: var(--s2g-space-3);
}`;

function CodeBlockDemo() {
  const [lineNumbers, setLineNumbers] = useState(true);

  return (
    <div className="field-demo">
      <label className="s2g-choice">
        <Checkbox
          checked={lineNumbers}
          onChange={(event) => setLineNumbers(event.target.checked)}
        />
        Line numbers in styles.css
      </label>
      <CodeBlock
        label="styles.css"
        text={styles}
        lineNumbers={lineNumbers}
        defaultWrap
        copyButtonProps={{ children: 'Copy CSS' }}
      />
      <CodeBlock
        label="Terminal"
        text="npm exec --offline -- s2g-find-component --example react CodeBlock --json"
        defaultWrap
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
