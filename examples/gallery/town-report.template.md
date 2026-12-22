# Town report template

Choose **Templates** or open `#example-town-report`. Follow the findings from the hourly pattern to
the requests, open a note beside the text and use the section links to jump. **Print or save as PDF**
prints the report alone in Daylight, with every chart and table. The download holds all 480 closures.

Copy [CrossingReport](crossing-report.tsx) with the `crossing-*` files and [print-copy](print-copy.tsx)
into your themed React app. Render `<CrossingReport />` for a standalone page. It then also replaces
the page when readers print from the browser menu. The gallery sets `embedded` to fit its headings.

Replace the rows in [crossing-log](crossing-log.ts) first. The charts and tables calculate their values
from them, and the download contains the same rows. The sentences in
[crossing-findings](crossing-findings.tsx) state numbers as text, so check each one against the charts.
Keep the period, number of observations, sources and limits with the findings. Thornmere, its railway
and all figures are invented.
