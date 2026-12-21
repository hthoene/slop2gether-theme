import { Badge, Divider, Metric, Typography } from '@slop2gether/react';
import type { Example } from './gallery';

function DividerDemo() {
  return (
    <div className="field-demo">
      <div className="row">
        <Typography as="h3" variant="heading">
          Studio notes
        </Typography>
        <Badge variant="success">Sent</Badge>
      </div>
      <Divider />
      <div
        className="field-demo"
        style={{ gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)', textAlign: 'center' }}
      >
        <Metric label="Opens" value="1,284" />
        <Divider orientation="vertical" />
        <Metric label="Clicks" value="316" />
      </div>
      <Divider label="Top links" />
      <div className="row">
        <span>Workshop dates</span>
        <strong>192</strong>
      </div>
      <div className="row">
        <span>Studio tour</span>
        <strong>124</strong>
      </div>
    </div>
  );
}

export default {
  group: 'Layout',
  render: DividerDemo,
  icon: 'M3 12h18 M7 5h10 M7 19h10',
} satisfies Example;
