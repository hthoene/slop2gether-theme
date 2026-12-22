import { AttachmentPreview, type HistoryMessage, type MessageDraft } from '@slop2gether/react';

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
          <AttachmentPreview key={index} file={file} />
        ))}
      </>
    ),
  };
}
