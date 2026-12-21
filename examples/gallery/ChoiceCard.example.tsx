import { ChoiceCard } from '@slop2gether/react';
import type { Example } from './gallery';

function ChoiceCardDemo() {
  return (
    <div className="field-demo">
      <fieldset className="s2g-choice-group">
        <legend>Report format</legend>
        <ChoiceCard
          type="radio"
          name="report-format"
          value="pdf"
          label="PDF document"
          description="Keep charts and page breaks exactly as they appear in the preview."
          defaultChecked
        />
        <ChoiceCard
          type="radio"
          name="report-format"
          value="xlsx"
          label="Spreadsheet"
          description="Explore the data, change formulas and filter rows in your spreadsheet app."
        />
      </fieldset>
      <fieldset className="s2g-choice-group">
        <legend>Extra files</legend>
        <ChoiceCard
          type="checkbox"
          name="extras"
          value="charts"
          label="Chart images"
          description="Save each chart as a separate PNG for presentations."
          defaultChecked
        />
        <ChoiceCard type="checkbox" name="extras" value="notes" label="Reviewer notes" />
      </fieldset>
    </div>
  );
}

export default {
  group: 'Choices',
  render: ChoiceCardDemo,
  icon: 'M3 4h18v16H3z M6 10l2 2 3-4 M14 10h4 M6 16h12',
} satisfies Example;
