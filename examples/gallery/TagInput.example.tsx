import { useState } from 'react';
import { FormField, TagInput } from '@slop2gether/react';
import type { Example } from './gallery';

function TagInputDemo() {
  const [tags, setTags] = useState(['Typography', 'Color', 'Inclusive interaction design']);
  return (
    <FormField label="Article tags" hint="Press Enter or tap Add. Select a tag to remove it.">
      <TagInput
        name="tags"
        value={tags}
        onValueChange={setTags}
        placeholder="New tag"
        tagsLabel="Article tags"
      />
    </FormField>
  );
}

export default {
  group: 'Fields',
  render: TagInputDemo,
  icon: 'M3 3h9l9 9-9 9-9-9z M8 7a1 1 0 1 0 0 2 1 1 0 1 0 0-2',
} satisfies Example;
