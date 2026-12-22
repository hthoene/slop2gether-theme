// Shortened clipboard HTML in the form that each word processor writes it.

const marker = (text, font = 'Symbol') =>
  `<![if !supportLists]><span style='font-family:${font}'><span style='mso-list:Ignore'>${text}` +
  `<span style='font:7.0pt "Times New Roman"'>&nbsp;&nbsp;&nbsp; </span></span></span><![endif]>`;

const word = (list, level, mark, text, position = 'Middle') =>
  `<p class=MsoListParagraphCxSp${position} style='margin-left:${level * 36}.0pt;mso-add-space:auto;
text-indent:-18.0pt;mso-list:${list} level${level} lfo1'>${mark}<span lang=EN-GB>${text}<o:p></o:p>
</span></p>\n`;

const page = (body, css = '') =>
  `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
<head><meta charset=utf-8><style><!-- p.MsoNormal {margin:0cm;} ${css} --></style></head>
<body lang=EN-GB><!--StartFragment-->${body}<!--EndFragment--></body></html>`;

const normal = (text) => `<p class=MsoNormal>${text}<o:p></o:p></p>\n`;

const google = (body) =>
  `<meta charset='utf-8'><b style="font-weight:normal;" id="docs-internal-guid-7a1c">${body}</b>`;

const entry = (level, text) =>
  `<li dir="ltr" style="list-style-type:disc;" aria-level="${level}"><p dir="ltr" role="presentation">` +
  `<span style="font-weight:400;font-style:normal;">${text}</span></p></li>`;

export const cases = [
  {
    name: 'Word: nested bullets with round second-level markers',
    html: page(
      word('l0', 1, marker('·'), 'Rope', 'First') +
        word('l0', 2, marker('o', '"Courier New"'), '40 metres') +
        word('l0', 3, marker('§', 'Wingdings'), 'dry') +
        word('l0', 1, marker('·'), 'Lamp', 'Last'),
    ),
    expected: '<ul><li>Rope<ul><li>40 metres<ul><li>dry</li></ul></li></ul></li><li>Lamp</li></ul>',
  },
  {
    name: 'Word: numbered list continues after a paragraph',
    html: page(
      word('l1', 1, marker('1.'), 'Listen', 'First') +
        word('l1', 2, marker('a.'), 'at the door') +
        word('l1', 1, marker('2.'), 'Check <b>the cap</b>', 'Last') +
        normal('Then wait.') +
        word('l1', 1, marker('3.'), 'Read', 'First'),
    ),
    expected:
      '<ol><li>Listen<ol><li>at the door</li></ol></li><li>Check <strong>the cap</strong></li></ol>' +
      '<p>Then wait.</p><ol start="3"><li>Read</li></ol>',
  },
  {
    name: 'Word: list definitions decide between bullets and numbers',
    html: page(
      word('l2', 1, marker('o.'), 'Dash', 'First') + word('l3', 1, marker('A'), 'Letter', 'Last'),
      `@list l2:level1 {mso-level-number-format:bullet; mso-level-text:o;}
       @list l3:level1 {mso-level-tab-stop:none; mso-level-number-position:left;}`,
    ),
    expected: '<ul><li>Dash</li></ul><ol><li>Letter</li></ol>',
  },
  {
    name: 'Word: skipped levels and a second paragraph in an item',
    html: page(
      word('l0', 2, marker('·'), 'Flour', 'First') +
        word('l0', 4, marker('·'), 'rye') +
        `<p class=MsoListParagraphCxSpMiddle style='margin-left:72.0pt'>from the mill</p>` +
        word('l0', 1, marker('·'), 'Salt', 'Last'),
    ),
    expected:
      '<ul><li>Flour<ul><li><p>rye</p><p>from the mill</p></li></ul></li><li>Salt</li></ul>',
  },
  {
    name: 'Word: numbered headings stay headings',
    html: page(
      `<h1 style='mso-list:l4 level1 lfo2'>${marker('1.')}Water</h1>` +
        word('l0', 1, marker('·'), 'Spring', 'Last'),
    ),
    expected: '<h2>Water</h2><ul><li>Spring</li></ul>',
  },
  {
    name: 'Word: unsafe content in a list',
    html: page(
      word(
        'l0',
        1,
        marker('·'),
        `<a href="javascript:ran=true" onclick="ran=true">Post</a>
<img src=x onerror="ran=true"><script>ran=true</script><svg onload="ran=true"></svg>
<a href="https://example.com/post" onmouseover="ran=true">office</a>`,
        'First',
      ),
    ),
    expected: '<ul><li>Post <a href="https://example.com/post">office</a></li></ul>',
  },
  {
    name: 'Google Docs: nested lists beside their items',
    html: google(
      `<ul style="margin-top:0;">${entry(1, 'Rope')}<ul>${entry(2, '40 metres')}<ul>${entry(3, 'dry')}</ul>` +
        `${entry(2, 'red')}</ul>${entry(1, 'Lamp')}</ul><p dir="ltr"><span>Then:</span></p>` +
        `<ol start="4">${entry(1, 'Listen')}<ol>${entry(2, 'at the door')}</ol></ol>`,
    ),
    expected:
      '<ul><li>Rope<ul><li>40 metres<ul><li>dry</li></ul></li><li>red</li></ul></li><li>Lamp</li></ul>' +
      '<p>Then:</p><ol start="4"><li>Listen<ol><li>at the door</li></ol></li></ol>',
  },
];
