import { forwardRef, type RefObject, useImperativeHandle, useRef, useState } from 'react';
import { ActiveFilters } from './active-filters.js';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { TextField } from './text-field.js';

type DraftFieldProps = Pick<
  ControlProps<'input'>,
  | 'id'
  | 'disabled'
  | 'form'
  | 'placeholder'
  | 'maxLength'
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-describedby'
  | 'aria-invalid'
  | 'onFocus'
  | 'onBlur'
  | 'onKeyDown'
>;

type EditorProps = DraftFieldProps & {
  value: readonly string[];
  onValueChange: (value: string[]) => void;
  addLabel?: string;
  pasteLines?: boolean;
};

export type TagInputProps = EditorProps &
  Pick<ControlProps<'input'>, 'name' | 'className' | 'style'> & {
    tagsLabel?: string;
    removeLabel?: (tag: string) => string;
  };

function tagsFromLines(text: string, value: readonly string[], maxLength: number) {
  const seen = new Set(value);
  const added: string[] = [];
  for (const line of text.split(/\r\n?|\n/)) {
    const tag = line.trim();
    if (!tag || seen.has(tag) || (maxLength >= 0 && tag.length > maxLength)) continue;
    seen.add(tag);
    added.push(tag);
  }
  return added;
}

function TagEditor({
  input,
  value,
  onValueChange,
  addLabel = 'Add',
  pasteLines,
  ...field
}: EditorProps & {
  input: RefObject<HTMLInputElement | null>;
}) {
  const [draft, setDraft] = useState('');
  const tag = draft.trim();
  const canAdd = tag !== '' && !value.includes(tag);

  function addTag() {
    if (!canAdd) return;
    onValueChange([...value, tag]);
    setDraft('');
    input.current?.focus();
  }

  return (
    <div>
      <TextField
        {...field}
        ref={input}
        autoComplete="off"
        value={draft}
        onChange={(event) => setDraft(event.currentTarget.value)}
        onPaste={(event) => {
          if (!pasteLines || field.disabled || event.defaultPrevented) return;
          const text = event.clipboardData.getData('text/plain');
          if (!/[\r\n]/.test(text)) return;
          event.preventDefault();
          const added = tagsFromLines(text, value, event.currentTarget.maxLength);
          if (added.length) onValueChange([...value, ...added]);
        }}
        onKeyDown={(event) => {
          field.onKeyDown?.(event);
          if (event.key !== 'Enter' || event.defaultPrevented || event.nativeEvent.isComposing) {
            return;
          }
          event.preventDefault();
          addTag();
        }}
      />
      <Button disabled={!canAdd} onClick={addTag}>
        {addLabel}
      </Button>
    </div>
  );
}

export const TagInput = forwardRef<HTMLInputElement, TagInputProps>(function TagInput(
  {
    value,
    onValueChange,
    tagsLabel = 'Tags',
    removeLabel = (tag) => `Remove ${tag}`,
    name,
    className,
    style,
    ...field
  },
  ref,
) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!, []);
  return (
    <fieldset
      className={classes('s2g-tag-input', className)}
      style={style}
      disabled={field.disabled}
    >
      <TagEditor input={input} {...field} value={value} onValueChange={onValueChange} />
      <div aria-live="polite">
        <ActiveFilters
          aria-label={tagsLabel}
          filters={value.map((label) => ({ id: label, label }))}
          emptyFocusRef={input}
          removeLabel={({ label }) => removeLabel(label)}
          onRemove={(id) => onValueChange(value.filter((item) => item !== id))}
        />
      </div>
      {name &&
        value.map((item) => (
          <input key={item} type="hidden" name={name} value={item} form={field.form} />
        ))}
    </fieldset>
  );
});
