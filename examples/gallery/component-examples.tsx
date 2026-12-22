import { extraExamples } from './dist/examples';
import type { Example, LazyCard } from './gallery';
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

export const examples: Record<string, Example | LazyCard<Example>> = {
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
