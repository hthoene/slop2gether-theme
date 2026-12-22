import type { HistoryMessage, MessageDraft } from '@slop2gether/react';

export function chatReply(id: string, { text, files, quote }: MessageDraft): HistoryMessage {
  return {
    id,
    quote,
    sender: 'You',
    outgoing: true,
    content: (
      <>
        {text.trim()}
        {files.map((file, index) => (
          <div key={index}>
            <strong>
              <bdi>{file.name}</bdi>
            </strong>
          </div>
        ))}
      </>
    ),
  };
}
