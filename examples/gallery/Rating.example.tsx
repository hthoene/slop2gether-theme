import { useState } from 'react';
import { Button, Rating, Switch } from '@slop2gether/react';
import type { Example } from './gallery';

function RatingDemo() {
  const [score, setScore] = useState(0);
  const [materials, setMaterials] = useState(0);
  const [checked, setChecked] = useState(false);
  const [locked, setLocked] = useState(false);

  return (
    <form
      className="field-demo"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setChecked(true);
        if (!score)
          event.currentTarget.querySelector<HTMLInputElement>('input[type=radio]')?.focus();
      }}
      onReset={() => {
        setScore(0);
        setMaterials(0);
        setChecked(false);
        setLocked(false);
      }}
    >
      <Rating legend="Workshop average" readOnly value={4.5} />
      <label className="row">
        Lock ratings
        <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
      </label>
      <Rating
        legend="Your rating (required)"
        aria-disabled={locked}
        hint={
          locked ? 'Unlock ratings to change your score.' : 'Choose a star or use the arrow keys.'
        }
        name="workshop-rating"
        required
        value={score}
        onValueChange={(value) => {
          setScore(value);
          setChecked(false);
        }}
        error={checked && !score ? 'Choose a rating before saving.' : null}
      />
      <Rating
        legend="Workshop materials (optional)"
        aria-disabled={locked}
        hint={
          locked
            ? 'Unlock ratings to change or remove this score.'
            : 'Choose either half of a star or use the arrow keys to rate in half steps.'
        }
        step={0.5}
        name="materials-rating"
        clearLabel="Remove rating"
        value={materials}
        onValueChange={(value) => {
          setMaterials(value);
          setChecked(false);
        }}
      />
      <div className="row">
        <Button type="submit" variant="primary">
          Save ratings
        </Button>
        <Button type="reset">Reset form</Button>
      </div>
      <output hidden={!checked || !score}>
        Saved workshop rating {score}/5.{' '}
        {materials ? `Materials rated ${materials}/5.` : 'Materials left unrated.'}
      </output>
    </form>
  );
}

export default {
  group: 'Choices',
  render: RatingDemo,
  icon: 'M12 2 15 8.5 22 9.5 17 14.5 18.2 21.5 12 18.2 5.8 21.5 7 14.5 2 9.5 9 8.5Z',
} satisfies Example;
