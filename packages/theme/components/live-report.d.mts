export const liveReportTexts: {
  latest: (time: string) => string;
  show: (count: number) => string;
  waiting: (count: number) => string;
};
export function goToLiveEntry(entry: HTMLElement): void;
export function connectLiveReport(root: HTMLElement): () => void;
