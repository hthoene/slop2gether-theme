import { useState } from 'react';
import { Badge, Checkbox } from '@slop2gether/react';

export function BadgeDemo() {
  const [details, setDetails] = useState(false);
  return (
    <div className="field-demo">
      <label className="s2g-choice">
        <Checkbox checked={details} onChange={(event) => setDetails(event.target.checked)} />
        Show detailed labels
      </label>
      <div className="row">
        Category
        <Badge>{details ? 'Product news and release notes' : 'Product news'}</Badge>
      </div>
      <div className="row">
        April issue
        <Badge variant="warning">{details ? 'Waiting for editorial approval' : 'In review'}</Badge>
      </div>
      <div className="row">
        March issue
        <Badge variant="info">{details ? 'Scheduled for March 12' : 'Scheduled'}</Badge>
      </div>
      <div className="row">
        February issue
        <Badge variant="error">
          {details ? 'Delivery failed for 3 recipients' : 'Delivery failed'}
        </Badge>
      </div>
      <div className="row">
        January issue
        <Badge variant="success">{details ? 'Sent to all 1,240 subscribers' : 'Sent'}</Badge>
      </div>
    </div>
  );
}
