import type { ReactNode } from 'react';
import { TextLink, Typography } from '@slop2gether/react';
import { breakfastPrice, dogPrice, levy, price } from './slake-rooms';
import { spanText, wheelTurns } from './slake-tides';
import type { PageProps } from './slake-visit';

type Topic = { title: string; content: ReactNode };

function topics({ link, today, visit }: PageProps): Topic[] {
  const date = visit.arrival || today;
  const turns = wheelTurns(date).map(spanText).join(' and ');
  return [
    {
      title: 'Arriving and leaving',
      content: (
        <>
          <p>
            Rooms are ready from 15:00. Please leave them by 10:30, or by the last dry road before
            that. Check <TextLink href={link('journey')}>the road times</TextLink> for your day.
          </p>
          <p>
            After 21:00 the yard door is locked. Ring by 20:00 and we leave the key in the box on
            the sluice. Nobody can arrive on Tuesdays, when Ellis greases the gears.
          </p>
        </>
      ),
    },
    {
      title: 'The wheel',
      content: (
        <p>
          It turns once or twice a day between 08:00 and 21:00, never at night.{' '}
          {turns && `${visit.arrival ? 'On your arrival day' : 'Today'} it runs from ${turns}. `}
          Children may only enter the gear room with one of us.
        </p>
      ),
    },
    {
      title: 'Breakfast and kitchen',
      content: (
        <>
          <p>
            Breakfast costs {price(breakfastPrice)} and is served from 08:00 to 10:00 at one long
            table. Bread and porridge come from our own flour, so both contain gluten. Tell us a day
            ahead if you need something else.
          </p>
          <p>
            The kitchen is yours from noon to 22:00. The nearest shop and pub are in Orrin, 20
            minutes on foot.
          </p>
        </>
      ),
    },
    {
      title: 'Children and dogs',
      content: (
        <p>
          Children are welcome in every room but the Hoist Loft, which is for ages ten and up. The
          dam has no railing on the pond side. One dog can stay in the Eel House for{' '}
          {price(dogPrice)}. In the mill itself there are cats.
        </p>
      ),
    },
    {
      title: 'Paying and cancelling',
      content: (
        <p>
          You pay by card or cash when you leave. The council’s visitor levy of {price(levy)} per
          guest and night is part of every total you see here. Cancel free of charge until seven
          days before you arrive. After that you owe the first night.
        </p>
      ),
    },
    {
      title: 'What you will not find',
      content: (
        <p>
          A lift, television, air conditioning or a charging point for cars. Mobile reception ends
          at the sea wall. The Wi-Fi reaches the kitchen and the first floor, and on calm days the
          second.
        </p>
      ),
    },
  ];
}

export function Rules(page: PageProps) {
  const { headings } = page;
  return (
    <>
      <div className="slake-opening">
        <Typography as={headings.title} variant="title" data-title="" tabIndex={-1}>
          Good to know
        </Typography>
        <p>The rules of the house, and the things guests ask about most.</p>
      </div>
      <div className="slake-rules">
        {topics(page).map(({ title, content }) => (
          <section key={title}>
            <Typography as={headings.section} variant="heading">
              {title}
            </Typography>
            <div>{content}</div>
          </section>
        ))}
      </div>
      <address className="slake-contact">
        <strong>Maud and Ellis Thorne</strong>
        <span>Slakehithe Mill, Hard Lane, Orrin</span>
        <TextLink href="tel:+441632960418">01632 960418</TextLink>
        <span>Best between 17:00 and 20:00</span>
      </address>
    </>
  );
}
