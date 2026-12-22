# VoiceRecorder

Use beside a [message composer](message-composer.md) to record a local voice message.
Start and stop with separate taps, then listen with [AudioAttachment](audio-attachment.md).
Load the theme or combine the base with `voice-recorder.css` and the player styles.

## HTML

Recording state. Update the status when the phase changes and the timer as time passes.
Keep the timer outside the live status to avoid announcing every second.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-voice-recorder" role="group" aria-label="Voice message">
    <div data-controls>
      <div data-progress>
        <span role="status">Recording</span>
        <bdi role="timer">0:08</bdi>
      </div>
      <div data-actions>
        <button type="button" class="s2g-button">Cancel</button>
        <button type="button" class="s2g-button" data-variant="primary">Stop</button>
      </div>
    </div>
  </div>
</div>
```

Use one start button when idle. After stopping, place the player before `data-controls`
and offer Discard and Attach to draft. Use an empty status when no capture is pending or active.

## React

```tsx
import { VoiceRecorder, type VoiceRecorderProps } from '@slop2gether/react/voice-recorder';
import { AudioAttachment } from '@slop2gether/react/audio-attachment';

export function StageNote({ src, ...controls }: VoiceRecorderProps & { src?: string }) {
  return (
    <VoiceRecorder
      {...controls}
      preview={src && <AudioAttachment src={src} label="Stage note preview" />}
    />
  );
}
```

- The app controls capture. Begin in `idle`. Request audio only in `onStart`, switch to
  `requesting`, then `recording` with `elapsed` in seconds. On failure return to `idle`,
  supply `error` and keep file selection available.
- On `onStop`, stop capture and release every track. Use `processing` until the last data
  arrives, then `preview`. Keep playback and sending explicit. Append the file to the current
  draft in `onAttach`. Cancel and Discard call `onDiscard` without changing the draft.
- Cancel pending requests and active capture on exit. Stop tracks arriving after cancellation.
  Revoke local URLs when done. See the [local recording example](../examples/gallery/voice-recording.tsx).
- Tab between actions and press Enter or Space to activate. Localize the group with `label`,
  action and status text with the corresponding `*Label` props, and time with `formatTime`.
  Adjust the recording dot with `--s2g-voice-recorder-indicator`.
