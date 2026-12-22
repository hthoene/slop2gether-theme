import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Button,
  ChoiceCard,
  ErrorSummary,
  FormField,
  Notice,
  Select,
  TextField,
  TextLink,
  Textarea,
  Typography,
  type FieldError,
} from '@slop2gether/react';
import { countNights } from '@slop2gether/theme/components/night-availability.mjs';
import { Costs } from './slake-availability';
import { breakfastPrice, dogPrice, price, type RoomNights } from './slake-rooms';
import { arrivalAdvice, clock, roadClosed } from './slake-tides';
import {
  chosenRoom,
  guestsText,
  nightsText,
  stayText,
  type Draft,
  type PageProps,
} from './slake-visit';

const fieldId = (name: string) => `slakehithe-field-${name}`;

function findErrors({ name, email }: Draft): FieldError[] {
  const errors: FieldError[] = [];
  if (!name.trim()) errors.push({ fieldId: fieldId('name'), message: 'Enter your name.' });
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
    const message = email.trim()
      ? 'Use an email like name@example.com.'
      : 'Enter an email address for our answer.';
    errors.push({ fieldId: fieldId('email'), message });
  }
  return errors;
}

/** Half hours between 15:00 and 21:00. Those with the sea over the road say so. */
function arrivalTimes(date: string) {
  const closed = roadClosed(date);
  return Array.from({ length: 13 }, (_, index) => {
    const time = 15 * 60 + index * 30;
    const wet = closed.some(({ from, to }) => from <= time && time < to);
    return { value: clock(time), label: wet ? `${clock(time)}, footpath only` : clock(time) };
  });
}

function ExtraChoices({ page, room }: { page: PageProps; room: RoomNights }) {
  const { draft, setDraft, visit } = page;
  const { extras } = draft;
  const cost = price(breakfastPrice * visit.guests * countNights(visit));
  return (
    <fieldset className="slake-extras">
      <legend>Would you like anything else?</legend>
      <ChoiceCard
        type="checkbox"
        label="Breakfast"
        description={`${price(breakfastPrice)} per guest and morning, ${cost} for your stay`}
        checked={extras.breakfast}
        onChange={(event) => setDraft({ extras: { ...extras, breakfast: event.target.checked } })}
      />
      {room.id === 'eel' && (
        <ChoiceCard
          type="checkbox"
          label="Bring a dog"
          description={`${price(dogPrice)} once, whatever its size`}
          checked={extras.dog}
          onChange={(event) => setDraft({ extras: { ...extras, dog: event.target.checked } })}
        />
      )}
    </fieldset>
  );
}

function RequestForm({ page, room }: { page: PageProps; room: RoomNights }) {
  const { draft, setDraft, visit, headings } = page;
  const [attempt, setAttempt] = useState(0);
  const summary = useRef<HTMLDivElement>(null);
  const errors = attempt ? findErrors(draft) : [];
  const error = (name: string) => errors.find((item) => item.fieldId === fieldId(name))?.message;
  useEffect(() => summary.current?.focus(), [attempt]);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (findErrors(draft).length) setAttempt(attempt + 1);
    else page.send();
  }

  return (
    <form className="slake-form" noValidate onSubmit={submit}>
      {errors.length > 0 && (
        <ErrorSummary
          ref={summary}
          heading={errors.length === 1 ? 'Check 1 field' : `Check ${errors.length} fields`}
          headingAs={headings.section}
          errors={errors}
        />
      )}
      <ExtraChoices page={page} room={room} />
      <FormField label="Your name" error={error('name')}>
        <TextField
          id={fieldId('name')}
          autoComplete="name"
          required
          value={draft.name}
          onChange={(event) => setDraft({ name: event.target.value })}
        />
      </FormField>
      <FormField label="Email" error={error('email')}>
        <TextField
          id={fieldId('email')}
          type="email"
          autoComplete="email"
          required
          value={draft.email}
          onChange={(event) => setDraft({ email: event.target.value })}
        />
      </FormField>
      <FormField label="Arrival time" hint={arrivalAdvice(visit.arrival)}>
        <Select
          value={draft.arriving}
          onChange={(event) => setDraft({ arriving: event.target.value })}
        >
          <option value="">I do not know yet</option>
          {arrivalTimes(visit.arrival).map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </FormField>
      <FormField label="Anything we should know (optional)">
        <Textarea
          rows={3}
          value={draft.message}
          onChange={(event) => setDraft({ message: event.target.value })}
        />
      </FormField>
      <Notice label="This is an example">
        The mill is invented. The button shows the confirmation and sends nothing.
      </Notice>
      <div>
        <Button type="submit" variant="primary">
          Request without paying
        </Button>
      </div>
    </form>
  );
}

function StaySummary({ page, room }: { page: PageProps; room: RoomNights }) {
  const { visit, draft, headings, link } = page;
  return (
    <aside className="slake-summary" aria-label="Your stay">
      <Typography as={headings.section} variant="heading">
        {room.name}
      </Typography>
      <p>
        {stayText(visit)}
        <br />
        {nightsText(visit)}, {guestsText(visit)}
      </p>
      <Costs room={room} visit={visit} extras={draft.extras} />
      <TextLink href={link('availability')}>Change dates, guests or room</TextLink>
    </aside>
  );
}

export function RequestStay(page: PageProps) {
  const { headings, visit, link } = page;
  const room = chosenRoom(page);
  return (
    <>
      <div className="slake-opening">
        <Typography as={headings.title} variant="title" data-title="" tabIndex={-1}>
          Request a stay
        </Typography>
        <p>
          {room
            ? 'Maud answers by the next evening. The room is yours once she confirms, and you pay when you leave.'
            : visit.departure
              ? `No room is chosen for ${stayText(visit)} and ${guestsText(visit)}.`
              : 'Choose your dates and a room first. The plan shows every free night with its price.'}
        </p>
      </div>
      {room ? (
        <div className="slake-request">
          <StaySummary page={page} room={room} />
          <RequestForm page={page} room={room} />
        </div>
      ) : (
        <p>
          <a className="s2g-button" data-variant="primary" href={link('availability')}>
            See free nights and prices
          </a>
        </p>
      )}
    </>
  );
}

export function Requested(page: PageProps) {
  const { sent, nights, headings, link } = page;
  const room = nights.find(({ id }) => id === sent?.visit.unit);
  if (!sent || !room) return <RequestStay {...page} />;
  const { visit, draft } = sent;
  return (
    <>
      <div className="slake-opening">
        <Typography as={headings.title} variant="title" data-title="" tabIndex={-1}>
          This is where a request would go out
        </Typography>
        <p>
          Nothing was sent, because the mill does not exist. A real one would now write to{' '}
          <bdi>{draft.email}</bdi>.
        </p>
      </div>
      <div className="slake-request">
        <section className="slake-summary" aria-label="Your request">
          <Typography as={headings.section} variant="heading">
            {room.name}
          </Typography>
          <p>
            {stayText(visit)}
            <br />
            {nightsText(visit)}, {guestsText(visit)}
          </p>
          <Costs room={room} visit={visit} extras={draft.extras} />
        </section>
        <div className="slake-form">
          <p>
            {draft.arriving
              ? `You plan to arrive at ${draft.arriving}. `
              : 'You will tell us later when you arrive. '}
            {arrivalAdvice(visit.arrival)}
          </p>
          {draft.message.trim() && <p className="slake-message">{draft.message}</p>}
          <TextLink href={link('journey')}>Plan the way to the mill</TextLink>
        </div>
      </div>
    </>
  );
}
