import { Quotation, Stack, Typography } from '@slop2gether/react';
import type { Example } from './gallery';

function QuotationDemo() {
  return (
    <Stack gap="large">
      <Typography>
        The sign at Reed Steps read <Quotation inline>Ring once for the ferry</Quotation>.
      </Typography>
      <Quotation
        attribution={
          <>
            <strong>Nell Ward</strong> in <cite>Across on Request</cite>, a short story
          </>
        }
      >
        “I could tell who was waiting by the way they rang. The postman gave it two neat taps. My
        sister kept ringing till she saw the boat.”
      </Quotation>
    </Stack>
  );
}

export default {
  fullWidth: true,
  group: 'Layout',
  render: QuotationDemo,
  icon: 'M10 5H4v7h6c0 3-2 5-5 7M20 5h-6v7h6c0 3-2 5-5 7',
} satisfies Example;
