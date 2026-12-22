import { useState } from 'react';
import { Badge } from '@slop2gether/react/badge';
import { Button } from '@slop2gether/react/button';
import { Card } from '@slop2gether/react/card';

export function CardDemo() {
  const [seats, setSeats] = useState(1);
  return (
    <Card
      heading="Night photography workshop"
      headingAs="h3"
      actions={
        <>
          <Button variant="primary" disabled={seats === 4} onClick={() => setSeats(seats + 1)}>
            Add seat
          </Button>
          <Button disabled={seats === 0} onClick={() => setSeats(seats - 1)}>
            Remove seat
          </Button>
        </>
      }
    >
      <p>
        <bdi>Meet at the observatory on Friday at 8 pm. Bring a tripod.</bdi>
      </p>
      <p role="status">
        <Badge variant="info" dir="auto">{`${seats} of 4 seats selected`}</Badge>
      </p>
    </Card>
  );
}
