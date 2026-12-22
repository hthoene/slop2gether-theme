import { Fragment, useMemo, type ReactNode } from 'react';
import { Highlight } from '@slop2gether/react';

const allowed = new Set('p br h2 h3 strong em ul ol li blockquote a'.split(' '));

/** Turn RichTextEditor markup into elements, so that search terms can be marked in the text. */
function elements(node: Node, words: string[]): ReactNode {
  return Array.from(node.childNodes, (child, index) => {
    if (child.nodeType === Node.TEXT_NODE)
      return (
        <Highlight key={index} query={words} ignoreAccents>
          {child.textContent!}
        </Highlight>
      );
    const Tag = child.nodeName.toLowerCase() as 'p';
    if (!allowed.has(Tag)) return <Fragment key={index}>{elements(child, words)}</Fragment>;
    if (child.nodeName === 'BR') return <br key={index} />;
    if (!(child instanceof HTMLAnchorElement))
      return <Tag key={index}>{elements(child, words)}</Tag>;
    const safe = /^(https?|mailto|tel):/.test(child.href) ? child.href : undefined;
    return (
      <a key={index} href={safe} target="_blank" rel="noreferrer">
        {elements(child, words)}
      </a>
    );
  });
}

export function MailBody({ html, words }: { html: string; words: string[] }) {
  const content = useMemo(() => new DOMParser().parseFromString(html, 'text/html').body, [html]);
  return <div className="s2g-prose hut-body">{elements(content, words)}</div>;
}
