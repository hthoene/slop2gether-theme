import { useState } from 'react';
import { Checkbox, CopyButton, FormField, TagInput } from '@slop2gether/react';
import type { Example } from './gallery';

const sample = [
  'Layout',
  'color',
  '',
  'Writing accessible labels for interactive forms',
  'Forms',
  'LAYOUT',
  'Navigation',
].join('\n');

function TagInputDemo() {
  const [tags, setTags] = useState(['Typography', 'Color', 'Icons', 'Spacing', 'Motion']);
  const [ignoreCase, setIgnoreCase] = useState(true);
  return (
    <div className="field-demo">
      <label className="s2g-choice">
        <Checkbox checked={ignoreCase} onChange={(event) => setIgnoreCase(event.target.checked)} />
        Ignore case when checking for duplicates
      </label>
      <CopyButton text={sample} successMessage="List copied" errorMessage="Copy failed.">
        Copy sample list
      </CopyButton>
      <FormField
        label="Article tags"
        hint="Select a tag to rename it. Folding the list keeps edits. Up to 40 characters per tag."
      >
        <TagInput
          editable
          ignoreCase={ignoreCase}
          duplicateMessage="This article already has that tag."
          pasteLines
          pasteFeedback
          maxVisible={2}
          maxTags={7}
          tagCount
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
