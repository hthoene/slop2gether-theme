import { BenchmarkComparison } from './benchmark-comparison';
import type { Template } from './gallery';

export default {
  name: 'Benchmark comparison',
  order: 140,
  fullWidth: true,
  selector: 'BenchmarkComparison Section SegmentedControl DataTable website desk fans measurements',
  useWhen: 'Compare air speed, noise and power side by side at either fan setting.',
  icon: 'M3 4v16h18 M7 16v-6 M13 16V4 M19 16V8',
  render: BenchmarkComparison,
} satisfies Template;
