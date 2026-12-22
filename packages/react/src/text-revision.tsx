/** Mark the words between the common start and end of two versions of a line. */
export function revision(text: string, other: string, tag: 'del' | 'ins') {
  const Tag = tag;
  const words = text.split(/(\s+)/);
  const previous = other.split(/(\s+)/);
  let start = 0;
  let end = 0;
  const length = Math.min(words.length, previous.length);
  while (start < length && words[start] === previous[start]) start++;
  while (start + end < length && words.at(-1 - end) === previous.at(-1 - end)) end++;
  const stop = words.length - end;
  return (
    <>
      {words.slice(0, start).join('')}
      <Tag>{words.slice(start, stop).join('')}</Tag>
      {words.slice(stop).join('')}
    </>
  );
}
