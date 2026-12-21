import { useState } from 'react';
import { Badge, Button, Card } from '@slop2gether/react';

export function CardDemo() {
  const [seats, setSeats] = useState(1);
  return (
    <Card
      heading="Night photography workshop"
      headingAs="h3"
      style={{ '--s2g-card-background': 'var(--s2g-surface-raised)' }}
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
