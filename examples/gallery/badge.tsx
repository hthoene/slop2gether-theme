import { useState } from 'react';
import { Badge } from '@slop2gether/react/badge';
import { SettingRow } from '@slop2gether/react/setting-row';
import { Switch } from '@slop2gether/react/switch';

export function BadgeDemo() {
  const [details, setDetails] = useState(false);
  return (
    <div className="field-demo">
      <SettingRow label="Show detailed labels">
        <Switch checked={details} onChange={(event) => setDetails(event.target.checked)} />
      </SettingRow>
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
