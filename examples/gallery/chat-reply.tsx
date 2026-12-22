import type { HistoryMessage, MessageDraft } from '@slop2gether/react';

export function chatReply(id: string, { text, files }: MessageDraft): HistoryMessage {
  return {
    id,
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
