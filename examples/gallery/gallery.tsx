import { memo, useLayoutEffect, useRef, useState, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Button,
  Dialog,
  EmptyState,
  IconButton,
  SearchField,
  SegmentedControl,
  Select,
  SkipLink,
} from '@slop2gether/react';
import { watchSystemTheme } from '@slop2gether/theme/modes/system.mjs';
import { components } from '../../catalog/manifest.json';
import componentAliases from '../../packages/theme/bin/component-aliases.json';
import { componentImportPaths } from '../../packages/theme/bin/format-imports.mjs';
import { ActivityHistoryDemo } from './activity-history';
import { BenchmarkComparison } from './benchmark-comparison';
import { CalendarApp } from './calendar-app';
import { EditingWorkspace } from './editing-workspace';
import { EventWebsite } from './event-website';
import { FavoriteButton, FavoritesFilter, useFavorites } from './favorites';
import { FileManager } from './file-manager';
import { FileUpload } from './file-upload';
import { InterruptedSaveDemo } from './interrupted-save';
import { KeyboardShortcutsDemo } from './keyboard-shortcuts';
import { ListDetailDemo } from './list-detail';
import { MagazineFeature } from './magazine-feature';
import { MetricsDashboardDemo } from './metrics-dashboard';
import { MobileAddressBook } from './mobile-address-book';
import { MobileAudioPlayer } from './mobile-audio-player';
import { MobileBillSplitter } from './mobile-bill-splitter';
import { MobileDocumentScanner } from './mobile-document-scanner';
import { MobileHandover } from './mobile-handover';
import { MobileInbox } from './mobile-inbox';
import { MobileMessenger } from './mobile-messenger';
import { MobilePhotoEditor } from './mobile-photo-editor';
import { MobileReader } from './mobile-reader';
import { resetHandover } from './bass-storage';
import { resetReading } from './reading-position';
import { resetRuns } from './run-history';
import { MobileStopwatch } from './mobile-stopwatch';
import { MobileTransit } from './mobile-transit';
import { MobileWeather } from './mobile-weather';
import { MobileWorldClock } from './mobile-world-clock';
import { MultiStepForm } from './multi-step-form';
import { NotificationInboxDemo } from './notification-inbox';
import { OnlineShop } from './online-shop';
import { resetShop } from './shop-storage';
import { PosterEditor } from './poster-editor';
import { PresentationEditor } from './presentation-editor';
import { PageNotFoundDemo } from './page-not-found';
import { PortfolioPage } from './portfolio-page';
import { MagazineRecipe } from './magazine-recipe';
import { ReedbankPool } from './reedbank-pool';
import { SashHandbook } from './sash-handbook';
import { SearchableListDemo } from './searchable-list';
import { SettingsPage } from './settings-page';
import { SignInFormDemo } from './sign-in-form';
import { Theater } from './theater';
import { WebsiteHomepage } from './website-homepage';
import { WritingApp } from './writing-app';
import { WorkshopWorkbook } from './workshop-workbook';
import {
  CodeExamples,
  ExampleLinks,
  ComponentImports,
  exampleData,
  FavoriteImports,
  TemplateImports,
} from './component-imports';
import { ProgressDemo } from './progress';
import { ButtonDemo, DisclosureDemo, EmptyStateDemo, SidebarDemo } from './actions';
import { TabsDemo } from './tabs';
import { ActionMenuDemo } from './action-menu';
import { BadgeDemo } from './badge';
import { BreadcrumbsDemo } from './breadcrumbs';
import { CardDemo } from './card';
import { CheckboxDemo, RadioDemo, SegmentedControlDemo, SwitchDemo } from './choices';
import { SliderDemo } from './slider';
import { DialogDemo } from './dialog';
import { DataTableDemo } from './data-table';
import { FieldDemo, FormFieldDemo } from './fields';
import { ErrorSummaryDemo } from './error-summary';
import { FileInputDemo } from './file-input';
import { NoticeDemo } from './notice';
import { PaginationDemo } from './pagination';
import { SearchFieldDemo } from './search-field';
import { TeamInvitationsDemo } from './team-invitations';
import {
  AccentContext,
  accentStyle,
  GalleryAccent,
  type Accents,
  type GalleryTheme,
} from './gallery-accent';
import { ThemePreview } from './theme-preview';
import { ThemeVariables, type VariableFilter } from './theme-variables';

export type Example = { group: string; render: ComponentType; icon: string; fullWidth?: boolean };

declare const extraExamples: Record<string, Example>;

const examples: Record<string, Example> = {
  Button: {
    group: 'Actions',
    render: ButtonDemo,
    icon: 'M8 3v3 M3 8h3 M4 4l2 2 M9 9l12 5-5 2-2 5z',
  },
  ActionMenu: {
    group: 'Actions',
    render: ActionMenuDemo,
    icon: 'M3 5h18v14H3z M7 12h.2 M12 12h.2 M17 12h.2',
  },
  Switch: {
    group: 'Choices',
    render: SwitchDemo,
    icon: 'M8 6h8a6 6 0 0 1 0 12H8A6 6 0 0 1 8 6 M16 10a2 2 0 1 0 0 4 2 2 0 1 0 0-4',
  },
  Slider: {
    group: 'Choices',
    render: SliderDemo,
    icon: 'M3 12h8 M19 12h2 M11 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
  },
  Checkbox: { group: 'Choices', render: CheckboxDemo, icon: 'M4 4h16v16H4z M8 12l3 3 5-6' },
  TextField: {
    group: 'Fields',
    render: () => <FieldDemo type="TextField" />,
    icon: 'M5 8V5h14v3 M12 5v14 M9 19h6',
  },
  PasswordField: {
    group: 'Fields',
    render: () => <FieldDemo type="PasswordField" />,
    icon: 'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
  },
  SearchField: {
    group: 'Fields',
    render: SearchFieldDemo,
    icon: 'M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0 M15 15l6 6',
  },
  FileInput: {
    group: 'Fields',
    render: FileInputDemo,
    icon: 'M14 3H5v18h14V8z M14 3v5h5 M9 13h6 M9 17h4',
  },
  Textarea: {
    group: 'Fields',
    render: () => <FieldDemo type="Textarea" />,
    icon: 'M4 6h16M4 12h16M4 18h10',
  },
  Select: {
    group: 'Fields',
    render: () => <FieldDemo type="Select" />,
    icon: 'M4 5h16v14H4z M9 11l3 3 3-3',
  },
  Radio: {
    group: 'Choices',
    render: RadioDemo,
    icon: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0 M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  },
  SegmentedControl: {
    group: 'Choices',
    render: SegmentedControlDemo,
    icon: 'M6 6h12a4 4 0 0 1 4 4v4a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4v-4a4 4 0 0 1 4-4 M9 6v12 M15 6v12',
  },
  Breadcrumbs: {
    fullWidth: true,
    group: 'Navigation',
    render: BreadcrumbsDemo,
    icon: 'M3 12h3 M10 8l4 4-4 4 M18 12h3',
  },
  SidebarItem: { group: 'Navigation', render: SidebarDemo, icon: 'M3 5h18v14H3z M9 5v14' },
  Pagination: {
    fullWidth: true,
    group: 'Navigation',
    render: PaginationDemo,
    icon: 'M6 8l-4 4 4 4 M18 8l4 4-4 4 M10 9l2-1v8 M10 16h4',
  },
  Tabs: {
    fullWidth: true,
    group: 'Navigation',
    render: TabsDemo,
    icon: 'M3 19V5h8v4h10v10z M15 5h5',
  },
  FormField: { group: 'Fields', render: FormFieldDemo, icon: 'M3 4h9 M3 9h18v7H3z M3 20h9' },
  ErrorSummary: {
    group: 'Fields',
    render: ErrorSummaryDemo,
    icon: 'M4 5v8 M4 17v.5 M9 5h11 M9 11h11 M9 17h8',
  },
  Dialog: { group: 'Actions', render: DialogDemo, icon: 'M3 4h18v16H3z M3 9h18 M13 16h4' },
  Disclosure: {
    group: 'Navigation',
    render: DisclosureDemo,
    icon: 'M4 5h16M8 10l4 4 4-4 M4 19h16',
  },
  Progress: {
    group: 'Feedback',
    render: ProgressDemo,
    icon: 'M6 8h12a4 4 0 0 1 0 8H6a4 4 0 0 1 0-8 M6 12h7',
  },
  Card: {
    group: 'Layout',
    render: CardDemo,
    icon: 'M3 4h18v16H3z M7 8h6 M7 12h10 M7 16h4',
  },
  EmptyState: {
    group: 'Feedback',
    render: EmptyStateDemo,
    icon: 'M3 14l4-9h10l4 9v5H3z M3 14h6l1 2h4l1-2h6',
  },
  Notice: {
    group: 'Feedback',
    render: NoticeDemo,
    icon: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0 M12 8v.1 M12 12v4',
  },
  Badge: {
    group: 'Data',
    render: BadgeDemo,
    icon: 'M3 3h9l9 9-9 9-9-9z M8 7a1 1 0 1 0 0 2 1 1 0 0 0 0-2',
  },
  DataTable: {
    group: 'Data',
    render: DataTableDemo,
    icon: 'M3 4h18v16H3z M3 9h18 M3 14h18 M10 9v11',
  },
  ...extraExamples,
};

const aliases: Partial<Record<string, string[]>> = componentAliases;
const componentCards = Object.entries(examples).flatMap(([name, example]) => {
  const component = components.find((entry) => entry.name === name);
  const id = 'example-' + name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
  return component ? [{ ...component, ...example, id }] : [];
});
const componentsByName = new Map(componentCards.map((card) => [card.name, card]));
const stylesheetCards = new Map<string, { name: string; id: string }>();
for (const { name, id } of componentCards) {
  const stylesheets = exampleData(name).stylesheets;
  if (stylesheets) stylesheetCards.set(stylesheets.stylesheet, { name, id });
}
const templateCards = [
  {
    name: 'Presentation editor',
    group: 'Templates',
    id: 'example-presentation-editor',
    fullWidth: true,
    selector:
      'PresentationEditor SlideNavigator LayoutPicker Button IconButton Dialog FormField Textarea ' +
      'FocalPointPicker Notice TextField PageRangeField PrintPreview SegmentedControl replace photo crop ' +
      'thumbnails slide show rehearsal timer handouts',
    useWhen:
      'Compare layouts and edit text on the slide. Replace a photo from your device and ' +
      'choose the detail to keep in view. Add or duplicate after the selection. ' +
      'Move slides with buttons or drag thumbnails. Rehearse with speaker notes, a preview ' +
      'of the next slide and a timer. Print all, current or custom slides as handouts without notes. ' +
      'Present from the current slide. Use arrows to navigate and Escape to exit.',
    icon: 'M3 4h18v13H3z M12 17v4 M8 21h8 M10 8v5l5-2.5Z',
    render: PresentationEditor,
  },
  {
    name: 'Poster editor',
    group: 'Templates',
    id: 'example-poster-editor',
    fullWidth: true,
    selector:
      'PosterEditor desktop graphics app rulers guides ZoomableCanvas DocumentTabs Toolbar ' +
      'SelectionMarquee SelectionFrame TransformControls FontControls FillStrokeControls ' +
      'ColorSwatches ColorField PropertyInspector ExportSize ' +
      'ObjectAlignment LayerList EditHistory StatusBar rectangle ellipse',
    useWhen:
      'Draw shapes, edit inks and type, arrange layers and export a poster as SVG or scaled PNG.',
    icon: 'M4 3h16v18H4z M7 17l4-7 3 4 2-2 2 5z M8 7h3',
    render: PosterEditor,
  },
  {
    name: 'Writing app',
    group: 'Templates',
    id: 'example-writing-app',
    fullWidth: true,
    selector:
      'WritingApp RichTextEditor FindReplace ReorderableList SidebarItem ActionMenu StatusBar Toast ' +
      'MobileAppBar Textarea book chapters manuscript word processor long text outline word count',
    useWhen:
      'Write a book chapter by chapter. Drag chapters into order or press Alt+↑ and Alt+↓ on a name. ' +
      'Find and replace across the whole book with Ctrl+F or Command+F. ' +
      'Changes stay until you reset the example or reload the page.',
    icon: 'M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4z M20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z',
    render: WritingApp,
  },
  {
    name: 'Workspace settings',
    group: 'Templates',
    id: 'example-workspace-settings',
    fullWidth: true,
    selector: 'SettingsPage Tabs SettingRow Disclosure DescriptionList FormSaveBar Profile Alerts',
    useWhen:
      'Review and revert individual changes across both tabs. ' +
      'Undo discard is available until your next edit. Saves last until reset or reload.',
    icon: 'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10 M7 4h4v4H7z M13 10h4v4h-4z M7 16h4v4H7z',
    render: SettingsPage,
  },
  {
    name: 'Editing workspace',
    group: 'Templates',
    id: 'example-editing-workspace',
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
  },
  {
    name: 'Website homepage',
    group: 'Templates',
    id: 'example-website-homepage',
    fullWidth: true,
    selector:
      'WebsiteHomepage SiteHeader Hero Section SiteFooter landing page print studio workshop',
    useWhen: 'Separate the inks in a linocut, find the workshop and download a calendar reminder.',
    icon: 'M3 4h18v16H3z M3 9h18 M6 13h4 M6 16h3 M13 16l2-3 3 3z',
    render: WebsiteHomepage,
  },
  {
    name: 'Online shop',
    group: 'Templates',
    id: 'example-online-shop',
    fullWidth: true,
    selector:
      'OnlineShop SiteHeader ProductSpecs ImageGallery ChoiceCard Basket FormSteps ErrorSummary ' +
      'SiteFooter ecommerce store website product page cart checkout brooms',
    useWhen:
      'Match a broom to your floor, change your basket and place a sample order. ' +
      'Your basket and details stay on this device until you order or reset.',
    onReset: resetShop,
    icon: 'M3 9h18l-2 11H5z M8 9l3-6 M16 9l-3-6 M9 13v4 M15 13v4',
    render: () => <OnlineShop embedded />,
  },
  {
    name: 'Magazine feature',
    group: 'Templates',
    id: 'example-magazine-feature',
    fullWidth: true,
    selector:
      'MagazineFeature ArticleHeader Prose Figure Quotation RelatedReading website reportage photography',
    useWhen: 'Read how Apollo 8 captured Earthrise on two rolls of film and hear the crew on tape.',
    icon: 'M3 4h18v16H3z M6 8h5 M6 11h4 M14 7h4v5h-4z M6 16h12',
    render: () => <MagazineFeature embedded />,
  },
  {
    name: 'Online handbook',
    group: 'Templates',
    id: 'example-online-handbook',
    fullWidth: true,
    selector:
      'SashHandbook SiteHeader TableOfContents Footnotes Prose Figure DataTable SiteFooter ' +
      'manual guide chapters documentation print sash window repair',
    useWhen:
      'Find a fault on a sash window, follow the repair and look up weights. ' +
      'Read notes in place and print a chapter.',
    icon: 'M12 6q-4-3-9-2v14q5-1 9 2 4-3 9-2V4q-5-1-9 2v14',
    render: () => <SashHandbook embedded />,
  },
  {
    name: 'Magazine recipe',
    group: 'Templates',
    id: 'example-magazine-recipe',
    fullWidth: true,
    selector:
      'MagazineRecipe SiteHeader Hero Section DescriptionList SegmentedControl IllustratedSteps ' +
      'SiteFooter cooking website ingredients portions servings panzanella',
    useWhen: 'Scale a tomato bread salad for your table and follow the quantities in each step.',
    icon: 'M4 3v6a3 3 0 0 0 6 0V3 M7 3v18 M19 21V3q-5 2-5 10h5',
    render: () => <MagazineRecipe embedded />,
  },
  {
    name: 'Event website',
    group: 'Templates',
    id: 'example-event-website',
    fullWidth: true,
    selector:
      'EventWebsite SiteHeader EventSchedule PersonProfile SiteFooter contributors schedule directions',
    useWhen:
      'Plan a visit to a fictional canal print day. Find the programme, hosts and walking route.',
    icon: 'M3 5h18v16H3z M7 3v4 M17 3v4 M3 10h18 M7 14h3 M7 17h3 M13 14h4 M13 17h4',
    render: () => <EventWebsite embedded />,
  },
  {
    name: 'Reedbank Pool',
    group: 'Templates',
    id: 'example-reedbank-pool',
    fullWidth: true,
    selector:
      'ReedbankPool SiteHeader Hero Section DescriptionList Heatmap SiteFooter swimming website ' +
      'opening hours admission prices occupancy quiet times directions',
    useWhen: 'Plan a swim, check entry prices and find quieter hours across the week.',
    icon:
      'M6 14V5a2 2 0 0 1 4 0 M14 14V5a2 2 0 0 1 4 0 M6 8h8 M6 12h8 ' +
      'M2 16q2-2 5 0t5 0 5 0 5 0 M2 20q2-2 5 0t5 0 5 0 5 0',
    render: () => <ReedbankPool embedded />,
  },
  {
    name: 'Portfolio page',
    group: 'Templates',
    id: 'example-portfolio-page',
    fullWidth: true,
    selector:
      'PortfolioPage PortfolioSection StorySection SiteHeader SiteFooter website artist textile work',
    useWhen: 'Compare three wall quilts, see how Night Bus was made and email the artist.',
    icon: 'M3 4h18v16H3z M3 8h18 M7 8v7 M11 8v7 M3 15h18 M6 18h6',
    render: PortfolioPage,
  },
  {
    name: 'Benchmark comparison',
    group: 'Templates',
    id: 'example-benchmark-comparison',
    fullWidth: true,
    selector:
      'BenchmarkComparison Section SegmentedControl DataTable website desk fans measurements',
    useWhen: 'Compare air speed, noise and power side by side at either fan setting.',
    icon: 'M3 4v16h18 M7 16v-6 M13 16V4 M19 16V8',
    render: BenchmarkComparison,
  },
  {
    name: 'File manager',
    group: 'Templates',
    id: 'example-file-manager',
    fullWidth: true,
    selector:
      'FileManager desktop project archive folders TreeView Toolbar ' +
      'SearchField SegmentedControl ContextMenu Checkbox BatchRename VersionHistory ' +
      'TextDiff CommentThread ImageComments bulk move name conflicts trash restore ' +
      'back forward navigation history filter file type images documents',
    useWhen:
      'Review print details on Kingfisher.svg or compare versions of Reed beds.txt. ' +
      'Shift-click to select a range. Preview batch renames, move files to Trash or restore them. ' +
      'Choose Images, Documents or Folders to search the whole project by type. ' +
      'Search for Kingfisher, select both files and move them to Bindery to resolve a name conflict.',
    icon: 'M2 5h8l2 2h10v13H2z M2 10h20',
    render: FileManager,
  },
  {
    name: 'File upload',
    group: 'Templates',
    id: 'example-file-upload',
    selector:
      'FileUpload FileInput FormField UploadList Stack attachments drop zone progress cancel retry',
    useWhen: 'Pause, resume or cancel uploads in bulk. Retry a file or remove a finished entry.',
    icon: 'M12 16V3m-6 6 6-6 6 6M4 15v5h16v-5',
    render: FileUpload,
  },
  {
    name: 'Searchable list',
    group: 'Templates',
    id: 'example-searchable-list',
    selector:
      'SearchableList SearchField Select Highlight Switch Avatar Skeleton EmptyState Notice' +
      ' loading retry ignoreAccents role filter',
    useWhen:
      'Try “cafe theo” and turn on Ignore accents to match Café manager and Théo Davis in either order.',
    icon: 'M3 5h18M3 12h6M3 19h6M12 14a4 4 0 1 0 8 0 4 4 0 1 0-8 0M19 17l3 3',
    render: SearchableListDemo,
  },
  {
    name: 'Activity history',
    group: 'Templates',
    id: 'example-activity-history',
    selector:
      'ActivityHistory ActivityTimeline Highlight SearchField DateRangeField ActiveFilters EmptyState ' +
      'Switch ignoreAccents Select time zone',
    useWhen:
      'Choose 6 Mar and switch between UTC, Berlin and New York to see which events fall on that day.',
    icon: 'M3 11a9 9 0 1 1 2 7 M3 5v6h6 M12 7v5l4 2',
    render: ActivityHistoryDemo,
  },
  {
    name: 'Calendar app',
    group: 'Templates',
    id: 'example-calendar-app',
    fullWidth: true,
    selector:
      'Jetty Radio desktop smartphone appointments schedule Calendar DayView WeekView MonthView ResourceView ' +
      'SegmentedControl DateField TimeRangeField WeeklyRepeat Dialog',
    useWhen:
      'Book a studio once or weekly, check room conflicts and move individual sessions. ' +
      'Choose Rooms to compare openings and book a free time directly.',
    icon: 'M3 5h18v16H3z M3 9h18 M7 3v4 M17 3v4 M7 13h4v4H7z M14 13h3 M14 17h3',
    render: CalendarApp,
  },
  {
    name: 'Workshop workbook',
    group: 'Templates',
    id: 'example-workshop-workbook',
    fullWidth: true,
    selector:
      'WorkshopWorkbook spreadsheet project BudgetComparison materials cost worksheets EditableGrid Tabs ' +
      'SelectionSummary count sum average range clipboard copy paste ActionMenu duplicate ' +
      'rename remove fill down undo CSV import ColumnMapping',
    useWhen: 'Set project budgets and compare costs as you edit materials or import a local CSV.',
    icon: 'M3 4h18v16H3z M9 4v16 M9 9h12 M9 14h12 M15 9v11 M5 8h2 M5 12h2',
    render: WorkshopWorkbook,
  },
  {
    name: 'Mobile address book',
    group: 'Templates',
    id: 'example-mobile-address-book',
    fullWidth: true,
    selector:
      'MobileAddressBook smartphone Orchard Theatre theater crew contacts directory extensions ' +
      'AlphabeticalIndex MobileSearch MobileNavigationStack',
    useWhen:
      'Find the stage manager by role or jump to a surname. ' +
      'New contacts, edits and drafts stay here until reset or reload.',
    icon: 'M6 3h14v18H6z M3 7h5 M3 12h5 M3 17h5 M16 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M9 18a4 4 0 0 1 8 0',
    render: MobileAddressBook,
  },
  {
    name: 'Mobile bill splitter',
    group: 'Templates',
    id: 'example-mobile-bill-splitter',
    fullWidth: true,
    selector:
      'MobileBillSplitter smartphone Table Tally calculator restaurant check tip percentage cents ' +
      'NumericKeypad SegmentedControl Button IconButton Stack',
    useWhen:
      'Select the bill or tip and type or tap a new value. Adjust the party size to see who ' +
      'covers each extra cent. No payments are made.',
    icon: 'M5 3h14v18l-3-2-4 2-4-2-3 2z M8 8h8M8 12h3M14 12h2M8 16h8',
    render: MobileBillSplitter,
  },
  {
    name: 'Mobile document scanner',
    group: 'Templates',
    id: 'example-mobile-document-scanner',
    fullWidth: true,
    selector:
      'MobileDocumentScanner smartphone Spindle Cycle Works repair receipt perspective crop ' +
      'portrait landscape rotate download PNG CornerPicker FileInput Button IconButton Notice',
    useWhen:
      'Open a photo on your device or try the workshop receipt. ' +
      'Adjust four corners, turn the straightened page upright and download it as a PNG.',
    icon: 'M8 3H3v5 M16 3h5v5 M21 16v5h-5 M8 21H3v-5 M8 7h8v10H8Z M6 12h12',
    render: MobileDocumentScanner,
  },
  {
    name: 'Mobile instrument handover',
    group: 'Templates',
    id: 'example-mobile-handover',
    fullWidth: true,
    selector:
      'MobileHandover smartphone Tollgate Low Strings double bass loan checklist condition photo ' +
      'signature print record SignatureField ImageComments MobileNavigationStack Checkbox',
    useWhen:
      'Check a borrowed double bass against its last record, mark a difference with a photo, ' +
      'sign together and download the record.',
    icon: 'M6 2h12v20H6z M9 7l1.5 1.5L13 6 M9 13h6 M9 18c2 0 2-3 3-3s0 3 1 3 1-1 2-1',
    render: MobileHandover,
    onReset: resetHandover,
  },
  {
    name: 'Mobile inbox',
    group: 'Templates',
    id: 'example-mobile-inbox',
    selector:
      'MobileInbox smartphone mail archive compose drafts sent RecipientField TextField ' +
      'MobileNavigationStack MobileSearch SwipeRow ' +
      'Checkbox SelectionActions SegmentedControl Button FormField Textarea Stack Typography',
    useWhen:
      'Write a new email or reply, reopen it in Drafts and send it locally. ' +
      'Swipe for one message or select several to archive or restore together.',
    icon: 'M6 2h12v20H6z M3 7h18v10H3z M3 7l9 6 9-6',
    render: MobileInbox,
  },
  {
    name: 'Mobile messenger',
    group: 'Templates',
    id: 'example-mobile-messenger',
    selector:
      'MobileMessenger smartphone conversations chat messages unread drafts attachments quotes mentions ' +
      'ContactPicker MobileAppBar MobileSearch SegmentedControl Avatar MessageHistory MessageReactions ' +
      'MessageComposer AttachmentPreview AudioAttachment AudioWaveform VoiceRecorder Poll ' +
      'Typography Dialog FormField TextField',
    useWhen:
      'Vote in River stage or choose New poll in any group. Start a direct or group chat. ' +
      'Record a voice message with your microphone, ' +
      'listen back and attach it before sending. You can also attach an audio file. ' +
      'Search for “piano” or type @. ' +
      'Reply with the curved arrow and tap a quote to revisit it. ' +
      'Tap a reaction to toggle it or the smiley to choose an emoji. Tap a photo to enlarge it. ' +
      'Messages, votes, reactions and files stay on this page until reset or reload.',
    icon: 'M6 2h12v20H6z M3 6h12v8H8l-5 3z M9 18h6l6 3V10',
    render: MobileMessenger,
  },
  {
    name: 'Mobile reader',
    group: 'Templates',
    id: 'example-mobile-reader',
    fullWidth: true,
    selector:
      'MobileReader smartphone ebook The Bell Below book chapters bookmarks table of contents typography ' +
      'ReadingSettings text size line spacing width Button IconButton Dialog',
    useWhen:
      'Read The Bell Below. Save passages with the ribbon and find them in the contents. ' +
      'This browser remembers your bookmarks, reading position and Aa settings.',
    onReset: resetReading,
    icon: 'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
    render: MobileReader,
  },
  {
    name: 'Mobile stopwatch',
    group: 'Templates',
    id: 'example-mobile-stopwatch',
    fullWidth: true,
    selector:
      'MobileStopwatch smartphone Bendline track training running timer split history compare runs ' +
      'LapTimes Button Dialog',
    useWhen:
      'Start a track session and tap Lap at each crossing. Compare each split with a lap target. ' +
      'Pause to save a run in this browser. Compare two runs by lap and total time, ' +
      'or open one to review its target or delete it.',
    onReset: resetRuns,
    icon: 'M9 2h6m-3 0v3m6 2 2-2M12 9v5l3 2M21 14a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
    render: MobileStopwatch,
  },
  {
    name: 'Mobile transit planner',
    group: 'Templates',
    id: 'example-mobile-transit-planner',
    fullWidth: true,
    selector:
      'MobileTransit smartphone Brinewick bus tram ferry timetable connections transfers stops delays cancellations ' +
      'step-free access stairs accessibility Checkbox TransitMap DepartureBoard JourneyTimeline ' +
      'MobileNavigationStack FormField DateField TimeField SegmentedControl Select Stack IconButton Button Typography',
    useWhen:
      'Find Brinewick trips by departure or arrival and filter for step-free boarding, transfers and exit. ' +
      'Check access on the map or choose a stop for departures, delays and cancellations.',
    icon: 'M5 17V6Q5 3 8 3h8q3 0 3 3v11H5z M5 11h14 M8 14h1 M15 14h1 M8 17l-3 4 M16 17l3 4',
    render: MobileTransit,
  },
  {
    name: 'Mobile weather',
    group: 'Templates',
    id: 'example-mobile-weather',
    fullWidth: true,
    selector:
      'MobileWeather smartphone Gullmere Bay weekly forecast rain wind temperature sunrise sunset ' +
      'HourlyForecast SegmentedControl Stack Typography',
    useWhen:
      'Compare daylight, rain chances and wind for seven coastal walks. ' +
      'Choose a walk to see the hourly forecast from its start time.',
    icon: 'M12 3v2M4 6l2 2M2 13h2M20 6l-2 2M7 13a5 5 0 0 1 10-1 M7 20a3 3 0 0 1 0-6 5 5 0 0 1 10 0 3 3 0 0 1 0 6Z',
    render: MobileWeather,
  },
  {
    name: 'Mobile world clock',
    group: 'Templates',
    id: 'example-mobile-world-clock',
    fullWidth: true,
    selector:
      'MobileWorldClock smartphone Nightjar Radio meeting time zones daylight saving ' +
      'WorldClock FormField Select DateField TimeField NumberField SegmentedControl',
    useWhen:
      'Set a soundcheck start and duration in UTC or a studio’s local time. ' +
      'Compare start and end times, date changes and UTC offsets across five studios.',
    icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18 M12 7v5l4 2',
    render: MobileWorldClock,
  },
  {
    name: 'Theater seating',
    group: 'Templates',
    id: 'example-theater-seating',
    fullWidth: true,
    selector:
      'Theater theatre tickets stage Lantern Yard showtimes dates performances groups adjacent seats ' +
      'SeatMap Stack Typography SegmentedControl Checkbox DataTable ResponsiveGrid Button',
    useWhen:
      'Compare prices for groups seated together, including wheelchair spaces and companion seats.',
    icon: 'M3 3h18v18H3z M10 3Q10 10 5 14L8 21 M14 3Q14 10 19 14L16 21',
    render: Theater,
  },
  {
    name: 'Notification inbox',
    group: 'Templates',
    id: 'example-notification-inbox',
    fullWidth: true,
    selector:
      'NotificationInbox notifications unread SearchField Highlight SegmentedControl Avatar Badge ' +
      'Button EmptyState FormField Stack SettingRow Switch ignoreAccents',
    useWhen:
      'Search for “theo cafe” and turn on Ignore accents. Mark matches as read, then unread, and try Undo.',
    icon: 'M5 10a7 7 0 0 1 14 0v4l2 3H3l2-3z M9 20a4 4 0 0 0 6 0',
    render: NotificationInboxDemo,
  },
  {
    name: 'List and detail',
    group: 'Templates',
    id: 'example-list-detail',
    fullWidth: true,
    selector:
      'ListDetail SearchField Highlight Switch Button Card Badge DescriptionList workshops ignoreAccents',
    useWhen:
      'Try “macrame cafe ines” and turn on Ignore accents. At 320 px, open a workshop and go back.',
    icon: 'M3 4h18v16H3z M11 4v16 M6 8h2 M6 12h2 M6 16h2 M14 8h4 M14 12h3',
    render: ListDetailDemo,
  },
  {
    name: 'Metrics dashboard',
    group: 'Templates',
    id: 'example-metrics-dashboard',
    fullWidth: true,
    selector:
      'MetricsDashboard SegmentedControl ResponsiveGrid Metric BarChart DataTable ' +
      'SettingRow Switch Button Stack Typography KPI date range',
    useWhen: 'Compare visits, orders or conversion with an earlier month for each traffic source.',
    icon: 'M3 3v18h18 M7 17v-6h2v6z M12 17V5h2v12z M17 17V8h2v9z',
    render: MetricsDashboardDemo,
  },
  {
    name: 'Mobile audio player',
    group: 'Templates',
    id: 'example-mobile-audio-player',
    fullWidth: true,
    selector:
      'MobileAudioPlayer MiniPlayer PlaybackQueue BottomNavigation FileInput local recordings music',
    useWhen: 'Open local recordings, bookmark moments, loop passages and arrange what plays next.',
    icon: 'M6 2h12v20H6z M10 7v8l5-4z M10 19h4',
    render: MobileAudioPlayer,
  },
  {
    name: 'Mobile photo editor',
    group: 'Templates',
    id: 'example-mobile-photo-editor',
    fullWidth: true,
    selector:
      'MobilePhotoEditor PhotoCrop PhotoAdjustments ImageComparison MobileAppBar FileInput ' +
      'photo library favorites filmstrip histogram smartphone local',
    useWhen: 'Open a photo from your device, crop and adjust it, compare and save a PNG copy.',
    icon: 'M6 2h12v20H6z M6 16l4-5 3 3 2-2 3 4 M10 19h4 M13 7a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
    render: MobilePhotoEditor,
  },
  {
    name: 'Multi-step form',
    group: 'Templates',
    id: 'example-multi-step-form',
    fullWidth: true,
    selector:
      'MultiStepForm FormSteps ErrorSummary ResponsiveGrid FormField TextField Select Textarea ' +
      'Card DescriptionList wizard',
    useWhen:
      'Try Next with empty fields to see errors. Review and edit your workshop registration before submitting locally.',
    icon: 'M6 3h12v18H6z M9 7h6 M9 11h6 M9 15l2 2 4-4',
    render: MultiStepForm,
  },
  {
    name: 'Interrupted save',
    group: 'Templates',
    id: 'example-interrupted-save',
    selector:
      'DraftForm FormField TextField Textarea Button Notice Stack offline connection error retry',
    useWhen:
      'Save with a blank field to see its error. The first valid save simulates a lost connection. Try again.',
    icon: 'M3 3l18 18 M6 6a7 7 0 0 0-1 5 4 4 0 0 0 1 8h10 M10 4a7 7 0 0 1 8 6 5 5 0 0 1 3 8',
    render: InterruptedSaveDemo,
  },
  {
    name: 'Sign-in form',
    group: 'Templates',
    id: 'example-sign-in-form',
    selector:
      'SignInForm FormField TextField PasswordField Button Notice Stack login log in email loading error',
    useWhen:
      'Local demo only. Sign in with the sample details or change one to see an error. Never enter real credentials.',
    icon: 'M14 4h6v16h-6 M3 12h12 M10 7l5 5-5 5',
    render: SignInFormDemo,
  },
  {
    name: 'Team invitations',
    group: 'Templates',
    id: 'example-team-invitations',
    selector: 'TeamInvitations TagInput FormField Select Button Notice Stack invite members paste',
    useWhen: 'Invite teammates by email with a shared role. This local demo sends no email.',
    icon: 'M15 20v-2a6 6 0 0 0-12 0v2 M9 4a3 3 0 1 0 0 6 3 3 0 1 0 0-6 M16 9h6 M19 6v6',
    render: TeamInvitationsDemo,
  },
  {
    name: 'Page not found',
    group: 'Templates',
    id: 'example-page-not-found',
    selector: 'PageNotFound EmptyState Button 404 error missing page broken link',
    useWhen: 'Help visitors find their way back when a link leads to a missing page.',
    icon: 'M5 3h9l5 5v13H5z M14 3v5h5 M10 12l4 4 M14 12l-4 4',
    render: PageNotFoundDemo,
  },
  {
    name: 'Keyboard shortcuts',
    group: 'Templates',
    id: 'example-keyboard-shortcuts',
    selector: 'KeyboardShortcuts Dialog SearchField KeyboardShortcut Stack EmptyState hotkeys',
    useWhen:
      'Search by group, action, or key. Try “Navigation”, “Editing line ↑”, or “Ctrl+K Ctrl+C”.',
    icon: 'M2 5h20v14H2z M6 9h.1 M10 9h.1 M14 9h.1 M18 9h.1 M6 12h.1 M10 12h.1 M14 12h.1 M18 12h.1 M8 15h8',
    render: KeyboardShortcutsDemo,
  },
];
function resolveComponents(names?: string[]) {
  return names?.flatMap((name) => componentsByName.get(name) ?? []);
}

const cards = [...componentCards, ...templateCards].map((card) => {
  const example = exampleData(card.name);
  const imports = resolveComponents(example.imports);
  const related = resolveComponents(example.related);
  const linkedBy = resolveComponents(example.linkedBy);
  const links =
    imports ?? templateCards.filter(({ name }) => exampleData(name).imports?.includes(card.name));
  const variables = new Set(example.variables.map(({ name }) => name));
  const variablesWithImports = new Set(variables);
  if (example.stylesheets) {
    const { direct, indirect } = example.stylesheets;
    for (const path of [...direct, ...indirect]) {
      const source = stylesheetCards.get(path);
      if (!source) continue;
      for (const { name } of exampleData(source.name).variables) variablesWithImports.add(name);
    }
  }
  const code = {
    HTML: example.html.join(' ').toLowerCase(),
    React: example.react.join(' ').toLowerCase(),
  };
  const names = aliases[card.name] ?? [];
  const exactTerms =
    'spec' in card
      ? [`${card.name}Props`.toLowerCase(), ...Object.values(componentImportPaths(card.spec))]
      : [];
  const searchText = [card.name, ...names, card.selector, card.useWhen, ...variables]
    .join(' ')
    .toLowerCase();
  return {
    ...card,
    searchText,
    exactTerms,
    code,
    variables,
    variablesWithImports,
    links,
    imports,
    related,
    linkedBy,
  };
});
const groups = ['All', ...new Set(cards.map(({ group }) => group))];

function Icon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}

function Header({ mode, change }: { mode: string; change: (mode: string) => void }) {
  return (
    <header id="gallery-overview" tabIndex={-1} className="bar">
      <div>
        <strong>Slop2gether</strong>
        <h1>Component gallery</h1>
      </div>
      <SegmentedControl
        label="Theme"
        value={mode}
        onValueChange={change}
        items={[
          {
            value: 'keynote',
            label: (
              <>
                <Icon path="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z" />
                Keynote
              </>
            ),
          },
          {
            value: 'daylight',
            label: (
              <>
                <Icon
                  path={
                    'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0 ' +
                    'M12 2v1m0 18v1M2 12h1m18 0h1M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1'
                  }
                />
                Daylight
              </>
            ),
          },
          {
            value: 'system',
            label: (
              <>
                <Icon path="M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM12 17v4m-4 0h8" />
                System
              </>
            ),
          },
        ]}
      />
    </header>
  );
}

function Filters({ filter, change }: { filter: string; change: (group: string) => void }) {
  return (
    <div className="filters" role="group" aria-label="Filter examples">
      {groups.map((group) => (
        <button key={group} aria-pressed={group === filter} onClick={() => change(group)}>
          {group}
        </button>
      ))}
    </div>
  );
}

type Card = (typeof cards)[number];

function indexVariableExamples(usage: VariableFilter['usage']) {
  const index = new Map<string, Set<Card>>();
  for (const card of cards) {
    for (const name of card[usage]) {
      const uses = index.get(name) ?? new Set<Card>();
      uses.add(card);
      index.set(name, uses);
    }
  }
  return index;
}

const variableExamples = {
  variables: indexVariableExamples('variables'),
  variablesWithImports: indexVariableExamples('variablesWithImports'),
};

function examplesFor({ name, usage }: VariableFilter) {
  return variableExamples[usage].get(name);
}

function searchTerms(query: string) {
  return query.toLowerCase().match(/\S+/g) ?? [];
}

type CodeSearch = { enabled: boolean; language: string };

function searchableCode({ code }: Card, { enabled, language }: CodeSearch) {
  return {
    HTML: enabled && (language === 'Both' || language === 'HTML') ? code.HTML : '',
    React: enabled && (language === 'Both' || language === 'React') ? code.React : '',
  };
}

function matchesSearch(card: Card, terms: string[], search: CodeSearch) {
  const { HTML, React } = searchableCode(card, search);
  return terms.every(
    (term) =>
      card.searchText.includes(term) ||
      card.exactTerms.includes(term) ||
      HTML.includes(term) ||
      React.includes(term),
  );
}

function linkedCard() {
  return cards.find(({ id }) => id === location.hash.slice(1));
}

function useVariableExamples() {
  const [variable, setVariable] = useState<VariableFilter>();
  const origin = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const variableMatches = variable && examplesFor(variable);

  function show(filter: VariableFilter, button: HTMLButtonElement) {
    origin.current = button;
    setVariable(filter);
  }

  useLayoutEffect(() => {
    if (variable) {
      back.current?.focus();
      back.current?.scrollIntoView({ block: 'center' });
    } else if (origin.current) {
      origin.current.focus({ preventScroll: true });
      origin.current.scrollIntoView({ block: 'center' });
    }
  }, [variable]);

  return { variable, setVariable, variableMatches, show, back };
}

type ExampleVisit = {
  previous?: ExampleVisit;
  source: Card;
  destinationId: string;
  variable?: VariableFilter;
  filter: string;
  query: string;
  codeSearch: CodeSearch;
  only: boolean;
};

function useGalleryFilters() {
  const [query, setQuery] = useState('');
  const [codeSearch, setCodeSearch] = useState({ enabled: false, language: 'Both' });
  const [filter, setFilter] = useState('All');
  const [target, setTarget] = useState(linkedCard);
  const [visit, setVisit] = useState<ExampleVisit>();
  const usage = useVariableExamples();
  const { variableMatches, setVariable } = usage;
  const favorites = useFavorites(cards);
  const { names, only, setOnly } = favorites;
  const terms = searchTerms(query);
  const matches =
    variableMatches ??
    new Set(
      cards.filter(
        (card) =>
          (filter === 'All' || card.group === filter) &&
          (!only || names.has(card.name)) &&
          matchesSearch(card, terms, codeSearch),
      ),
    );
  const hidden = target && !matches.has(target);

  function visitExample(source: Card, destinationId: string) {
    if (visit?.destinationId === source.id && visit.source.id === destinationId) return;
    history.replaceState(history.state, '', '#' + source.id);
    const previous = visit?.destinationId === source.id ? visit : undefined;
    setVisit({
      source,
      destinationId,
      filter,
      query,
      codeSearch,
      only,
      variable: usage.variable,
      previous,
    });
  }

  useLayoutEffect(() => {
    function followLink() {
      const card = linkedCard();
      setTarget(card);
      if (card?.id !== visit?.destinationId) {
        setVisit(card === visit?.source ? visit?.previous : undefined);
      }
      if (!card || variableMatches?.has(card)) return;
      if (card === visit?.source) {
        setVariable(visit.variable);
        setFilter(visit.filter);
        setQuery(visit.query);
        setCodeSearch(visit.codeSearch);
        setOnly(visit.only && names.has(card.name));
        return;
      }
      setVariable(undefined);
      if (!names.has(card.name)) setOnly(false);
      setFilter((group) => (group === card.group ? group : 'All'));
      setQuery((text) => (matchesSearch(card, searchTerms(text), codeSearch) ? text : ''));
    }

    window.addEventListener('hashchange', followLink);
    return () => window.removeEventListener('hashchange', followLink);
  }, [variableMatches, codeSearch, names, setOnly, setVariable, visit]);

  useLayoutEffect(() => {
    if (!target) return;
    if (hidden) {
      history.replaceState(history.state, '', location.href.split('#')[0]);
      setTarget(undefined);
      return;
    }
    const article = document.getElementById(target.id);
    article?.focus({ preventScroll: true });
    article?.scrollIntoView();
  }, [target, hidden]);

  return {
    query,
    setQuery,
    codeSearch,
    setCodeSearch,
    codeTerms: codeSearch.enabled && !variableMatches ? terms : [],
    filter,
    setFilter,
    matches,
    target,
    favorites,
    usage,
    visit,
    visitExample,
  };
}

const resetIcon = 'M3 5v6h6 M3 11a9 9 0 1 1 2 7';

type ExampleCardProps = {
  card: Card;
  filters: ReturnType<typeof useGalleryFilters>;
  direction: string;
};

function ExampleCard({ card, filters, direction }: ExampleCardProps) {
  const { favorites, target, matches, visit, visitExample } = filters;
  const onVisit = (id: string) => visitExample(card, id);
  const current = target === card;
  const terms = matches.has(card) ? filters.codeTerms : [];
  const code = searchableCode(card, filters.codeSearch);
  const codeMatches = {
    HTML: terms.filter((term) => code.HTML.includes(term)),
    React: terms.filter((term) => code.React.includes(term)),
  };
  const [reset, setReset] = useState(0);
  const label = `Reset ${card.name} example`;
  function resetExample() {
    if ('onReset' in card) card.onReset?.();
    setReset(reset + 1);
  }

  return (
    <article
      id={card.id}
      tabIndex={-1}
      hidden={!matches.has(card)}
      data-full-width={card.fullWidth}
    >
      {current && visit?.destinationId === card.id && (
        <a className="template-back" href={'#' + visit.source.id}>
          ← Back to {visit.source.name}
        </a>
      )}
      <div className="example-heading">
        <h2>
          <a
            href={'#' + card.id}
            title={`Link to ${card.name} example`}
            aria-current={current ? 'location' : undefined}
          >
            <Icon path={card.icon} />
            {card.name}
            <Icon
              path={
                'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2 ' +
                'M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2'
              }
            />
          </a>
        </h2>
        <div className="row">
          <FavoriteButton name={card.name} state={favorites} />
          <IconButton label={label} title={label} onClick={resetExample}>
            <Icon path={resetIcon} />
          </IconButton>
        </div>
      </div>
      <p>{card.useWhen}</p>
      <div dir={direction}>
        <card.render key={reset} />
      </div>
      <ExampleLinks
        name={card.name}
        links={card.links}
        related={card.related}
        linkedBy={card.linkedBy}
        onVisit={onVisit}
      />
      {card.imports && card.imports.length > 0 && (
        <TemplateImports name={card.name} components={card.imports} />
      )}
      {'spec' in card ? (
        <ComponentImports
          name={card.name}
          spec={card.spec}
          codeMatches={codeMatches}
          stylesheetCards={stylesheetCards}
          onVisit={onVisit}
        />
      ) : (
        <CodeExamples name={card.name} codeMatches={codeMatches} />
      )}
    </article>
  );
}

type ResultsProps = {
  filters: ReturnType<typeof useGalleryFilters>;
  width: string;
  direction: string;
  reset: number;
};

function Results({ filters, width, direction, reset }: ResultsProps) {
  const { filter, setFilter, matches, favorites, usage } = filters;
  const { variable, setVariable, back } = usage;
  return (
    <>
      <div className="bar categories">
        {variable ? (
          <Button ref={back} onClick={() => setVariable(undefined)}>
            Back to variables
          </Button>
        ) : (
          <Filters filter={filter} change={setFilter} />
        )}
        <p role="status">
          {variable ? (
            <>
              {matches.size} {matches.size === 1 ? 'example uses' : 'examples use'}{' '}
              <code>{variable.name}</code>{' '}
              {variable.usage === 'variables' ? 'directly' : 'directly or through CSS imports'}
            </>
          ) : (
            <>
              {matches.size} of {cards.length} examples
            </>
          )}
        </p>
      </div>
      <main id="gallery-results" tabIndex={-1}>
        {matches.size === 0 &&
          (favorites.only && !favorites.names.size ? (
            <EmptyState
              heading="No favorites yet"
              description="Turn off Favorites and star a component or template to save it here."
            />
          ) : (
            <EmptyState
              heading="No matching examples"
              description={
                favorites.only
                  ? 'Try another search or category, or turn off Favorites.'
                  : 'Try another search or category.'
              }
            />
          ))}
        <div className="cards" data-width={width} key={reset}>
          {cards.map((card) => (
            <ExampleCard key={card.name} card={card} filters={filters} direction={direction} />
          ))}
        </div>
      </main>
    </>
  );
}

function ResetAllButton({ onConfirm }: { onConfirm: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  function confirmReset() {
    dialog.current?.close();
    onConfirm();
  }

  return (
    <>
      <Button aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <Icon path={resetIcon} />
        Reset all
      </Button>
      <Dialog ref={dialog} aria-labelledby="reset-title" aria-describedby="reset-description">
        <h2 className="s2g-dialog-title" id="reset-title">
          Reset all examples?
        </h2>
        <p className="s2g-dialog-description" id="reset-description">
          You’ll lose your edits to every example, including hidden ones. This can’t be undone.
        </p>
        <div className="s2g-dialog-actions">
          <Button onClick={() => dialog.current?.close()}>Cancel</Button>
          <Button variant="destructive" onClick={confirmReset}>
            Reset all
          </Button>
        </div>
      </Dialog>
    </>
  );
}

function GallerySearch({ filters }: Pick<ResultsProps, 'filters'>) {
  const { enabled, language } = filters.codeSearch;
  const formats = language === 'Both' ? 'HTML and React' : language;
  return (
    <div className="row gallery-search">
      <SearchField
        aria-label={
          enabled
            ? `Search examples by name, import path, props type, purpose, CSS class, CSS variable or ${formats} code`
            : 'Search examples by name, import path, props type, purpose, CSS class or CSS variable'
        }
        placeholder="Name, import path, props type, purpose, CSS class or variable"
        clearLabel="Clear example search"
        value={filters.query}
        onChange={(event) => filters.setQuery(event.target.value)}
      />
      <Button
        aria-pressed={enabled}
        variant={enabled ? 'primary' : 'secondary'}
        title={`Also search ${formats} code examples`}
        onClick={() => filters.setCodeSearch({ enabled: !enabled, language })}
      >
        Include code
      </Button>
      {enabled && (
        <SegmentedControl
          label="Code search language"
          items={[
            { value: 'Both', label: 'Both' },
            { value: 'HTML', label: 'HTML' },
            { value: 'React', label: 'React' },
          ]}
          value={language}
          onValueChange={(value) => filters.setCodeSearch({ enabled, language: value })}
        />
      )}
      <FavoritesFilter state={filters.favorites} />
    </div>
  );
}

const GalleryExamples = memo(function GalleryExamples({ theme }: { theme: GalleryTheme }) {
  const filters = useGalleryFilters();
  const [direction, setDirection] = useState('ltr');
  const [width, setWidth] = useState('auto');
  const [reset, setReset] = useState(0);

  return (
    <>
      <div className="bar tools">
        {!filters.usage.variable && <GallerySearch filters={filters} />}
        <div className="row">
          <SegmentedControl
            label="Example text direction"
            value={direction}
            onValueChange={setDirection}
            items={[
              { value: 'ltr', label: 'LTR' },
              { value: 'rtl', label: 'RTL' },
            ]}
          />
          <Select
            aria-label="Maximum card width"
            value={width}
            onChange={(e) => setWidth(e.target.value)}
          >
            <option value="auto">Auto width</option>
            <option value="320">320 px</option>
            <option value="240">240 px</option>
          </Select>
          <ResetAllButton
            onConfirm={() => {
              for (const card of templateCards) card.onReset?.();
              setReset(reset + 1);
            }}
          />
        </div>
      </div>
      <div hidden={!!filters.usage.variable}>
        <FavoriteImports cards={filters.favorites.selected} />
        <ThemeVariables
          favorites={filters.favorites.selected.filter(({ name }) => componentsByName.has(name))}
          countExamples={(filter) => examplesFor(filter)?.size ?? 0}
          onShow={filters.usage.show}
        />
        <ThemePreview theme={theme} reset={reset} />
      </div>
      <Results filters={filters} width={width} direction={direction} reset={reset} />
    </>
  );
});

function Gallery() {
  const [mode, setMode] = useState('keynote');
  const [systemTheme, setSystemTheme] = useState<GalleryTheme>('keynote');
  const [accents, setAccents] = useState<Accents>({});
  const theme = mode === 'keynote' || mode === 'daylight' ? mode : systemTheme;

  useLayoutEffect(() => {
    if (mode === 'system') return watchSystemTheme(setSystemTheme);
  }, [mode]);

  return (
    <div data-s2g-theme={theme} style={accentStyle(accents[theme])}>
      <SkipLink href="#gallery-results">Skip to examples</SkipLink>
      <div className="gallery-layout">
        <Header mode={mode} change={setMode} />
        {(['keynote', 'daylight'] as const).map((name) => (
          <div key={name} hidden={theme !== name}>
            <GalleryAccent
              theme={name}
              value={accents[name]}
              resetIcon={<Icon path={resetIcon} />}
              onChange={(value) => setAccents({ ...accents, [name]: value })}
            />
          </div>
        ))}
        <AccentContext.Provider value={accents}>
          <GalleryExamples theme={theme} />
        </AccentContext.Provider>
      </div>
    </div>
  );
}

createRoot(document.getElementById('gallery')!).render(<Gallery />);
