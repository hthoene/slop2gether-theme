import { useState } from 'react';
import type { Example } from './gallery';
import { WorkshopBudgets } from './workshop-budgets';
import { projects, projectCosts } from './workshop-materials';

function WorkshopEstimates() {
  const [rows, setRows] = useState(() => projectCosts(projects));
  return (
    <WorkshopBudgets
      rows={rows}
      onBudget={(id, budget) =>
        setRows((current) => current.map((row) => (row.id === id ? { ...row, budget } : row)))
      }
    />
  );
}

export default {
  group: 'Data',
  render: WorkshopEstimates,
  icon: 'M3 4h18v16H3z M3 9h18 M3 15h18 M10 4v11 M16 4v11 M14 18h5',
} satisfies Example;
