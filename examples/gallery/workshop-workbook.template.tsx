import type { Template } from './gallery';
import { WorkshopWorkbook } from './workshop-workbook';

export default {
  name: 'Workshop workbook',
  order: 200,
  fullWidth: true,
  selector:
    'WorkshopWorkbook spreadsheet project BudgetComparison materials cost worksheets EditableGrid Tabs ' +
    'SelectionSummary count sum average range clipboard copy paste ActionMenu duplicate ' +
    'rename remove fill down undo CSV import ColumnMapping',
  useWhen: 'Set project budgets and compare costs as you edit materials or import a local CSV.',
  icon: 'M3 4h18v16H3z M9 4v16 M9 9h12 M9 14h12 M15 9v11 M5 8h2 M5 12h2',
  render: WorkshopWorkbook,
} satisfies Template;
