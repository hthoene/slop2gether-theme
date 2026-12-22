import { AudioFile } from './audio-file';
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
        {files.map((file, index) =>
          file.type.startsWith('audio/') ||
          /\.(mp3|wav|m4a|aac|ogg|opus|flac|weba)$/i.test(file.name) ? (
            <AudioFile key={index} file={file} />
          ) : (
            <AttachmentPreview key={index} file={file} />
          ),
        )}
      </>
    ),
  };
}
