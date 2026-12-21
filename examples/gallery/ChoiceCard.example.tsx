import { ChoiceCard } from '@slop2gether/react';
import { ChoiceForm } from './choices';
import type { Example } from './gallery';

function ChoiceCardDemo() {
  return (
    <ChoiceForm label="Choice card mode" showAriaDisabled>
      {(readOnly, ariaDisabled) => (
        <>
          <fieldset className="s2g-choice-group">
            <legend>Report format{readOnly && ' (read only)'}</legend>
            <ChoiceCard
              readOnly={readOnly}
              type="radio"
              name="report-format"
              value="pdf"
              aria-disabled={ariaDisabled}
              disabledReason="The report owner sets the format."
              label="PDF document"
              description="Keep charts and page breaks exactly as they appear in the preview."
              defaultChecked
            />
            <ChoiceCard
              readOnly={readOnly}
              type="radio"
              name="report-format"
              value="xlsx"
              aria-disabled={ariaDisabled}
              disabledReason="The report owner sets the format."
              label="Spreadsheet"
              description="Explore the data, change formulas and filter rows in your spreadsheet app."
            />
            <ChoiceCard
              readOnly={readOnly}
              type="radio"
              name="report-format"
              value="pptx"
              label="Slide deck"
              description="Create one slide per chart."
              disabled
              disabledReason="Requires the Pro plan."
            />
          </fieldset>
          <fieldset className="s2g-choice-group">
            <legend>Extra files{readOnly && ' (read only)'}</legend>
            <ChoiceCard
              readOnly={readOnly}
              type="checkbox"
              name="extras"
              value="charts"
              aria-disabled={ariaDisabled}
              disabledReason="Only editors can change the attachments."
              label="Chart images"
              description="Save each chart as a separate PNG for presentations."
              defaultChecked
            />
            <ChoiceCard
              readOnly={readOnly}
              type="checkbox"
              name="extras"
              value="notes"
              aria-disabled={ariaDisabled}
              disabledReason="Only editors can change the attachments."
              label="Reviewer notes"
            />
            <ChoiceCard
              readOnly={readOnly}
              type="checkbox"
              name="extras"
              value="source"
              label="Source data"
              description="Include the original CSV file."
              disabled
              disabledReason="Only report owners can export source data."
            />
          </fieldset>
        </>
      )}
    </ChoiceForm>
  );
}

export default {
  group: 'Choices',
  render: ChoiceCardDemo,
  icon: 'M3 4h18v16H3z M6 10l2 2 3-4 M14 10h4 M6 16h12',
} satisfies Example;
