import { Prose, TextLink } from '@slop2gether/react';
import type { Example } from './gallery';

function ProseDemo() {
  return (
    <Prose as="section">
      <h3>A minute at the ferry steps</h3>
      <p>
        The ferry has gone and the steps are empty. I keep the recorder running. For a few seconds
        all I get is the little motor inside the ticket machine.
      </p>
      <p>
        Then the wake arrives. Water hits the underside of the landing in three hollow knocks, each
        a little lower than the last. Through the headphones it sounds like someone coming up the
        stairs.
      </p>
      <h4>What the microphone caught</h4>
      <ul>
        <li>
          <strong>00:09</strong> A bicycle freewheels down the ramp.
        </li>
        <li>
          <strong>00:23</strong> The first knock. The ticket machine disappears.
        </li>
        <li>
          <strong>00:41</strong> A gull calls twice. Between the calls I can hear the motor again.
        </li>
      </ul>
      <h4>Try listening backwards</h4>
      <p>
        Pick a waterfront recording on the{' '}
        <TextLink href="https://citiesandmemory.com/sound-map/">
          Cities and Memory sound map
        </TextLink>
        . Start near the end. Find the quietest sound you can follow, then go back to the beginning.
        How early can you hear it now?
      </p>
      <p role="note">
        <strong>Field note.</strong> I timed the recording from the moment the stern cleared the
        landing. The microphone sat on a folded scarf to keep the railing from rattling against it.
      </p>
    </Prose>
  );
}

export default {
  fullWidth: true,
  group: 'Layout',
  render: ProseDemo,
  icon: 'M4 5h10M4 10h16M4 14h16M4 18h11',
} satisfies Example;
