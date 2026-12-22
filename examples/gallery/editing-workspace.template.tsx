import { EditingWorkspace } from './editing-workspace';
import type { Template } from './gallery';

export default {
  name: 'Editing workspace',
  order: 50,
  fullWidth: true,
  selector:
    'EditingWorkspace MediaBrowser MultitrackTimeline PropertyInspector InspectorField ' +
    'KeyframeEditor FocalPointPicker zoom AudioMixer AudioFade TimecodeField CaptionEditor subtitles ' +
    'WebVTT SRT WAV audio export video editor',
  useWhen:
    'Select V1 clips and drag them to a cut or choose Move. Drag the right edge to trim. ' +
    'Tap the thumbnail below the preview to set the zoom target. ' +
    'Add a keyframe, scrub and adjust Zoom to set another. ' +
    'Choose Captions to edit C1 or download the full track as WebVTT or SRT. ' +
    'Mix A1 and A2 with full-sequence fades. Download the full mix or In–Out range as WAV. ' +
    'On the timeline use Space to play or pause, I and O for a range, M to name a marker.',
  icon: 'M3 4h18v16H3z M3 15h18 M8 4v11 M16 4v11 M10 8v4l4-2z',
  render: EditingWorkspace,
} satisfies Template;
