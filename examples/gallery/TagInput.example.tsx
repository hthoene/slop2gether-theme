import { useState } from 'react';
import { CopyButton, FormField, TagInput } from '@slop2gether/react';
import type { Example } from './gallery';

const sample = [
  'Layout',
  'Color',
  '',
  'Writing accessible labels for interactive forms',
  'Forms',
  'Layout',
  'Navigation',
].join('\n');

function TagInputDemo() {
  const [tags, setTags] = useState(['Typography', 'Color', 'Icons']);
  return (
    <div className="field-demo">
      <CopyButton text={sample} successMessage="List copied" errorMessage="Copy failed.">
        Copy sample list
      </CopyButton>
      <FormField
        label="Article tags"
        hint="Try adding Color or renaming Icons to Color. Add or paste up to five tags, 40 characters each."
      >
        <TagInput
          editable
          duplicateMessage="This article already has that tag."
          pasteLines
          pasteFeedback
          maxTags={5}
          maxLength={40}
          name="tags"
          value={tags}
          onValueChange={setTags}
          placeholder="New tag"
          tagsLabel="Article tags"
        />
      </FormField>
    </div>
  );
}

export default {
  group: 'Fields',
  render: TagInputDemo,
  icon: 'M3 3h9l9 9-9 9-9-9z M8 7a1 1 0 1 0 0 2 1 1 0 1 0 0-2',
} satisfies Example;
