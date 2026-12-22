type Care = 'contract' | 'residents' | 'frontage';
type Street = { name: string; planted: number; alive: number; care: Care };

export const streets: Street[] = [
  { name: 'Bypass Road', planted: 74, alive: 27, care: 'contract' },
  { name: 'Mill Rise', planted: 44, alive: 29, care: 'contract' },
  { name: 'Station Approach', planted: 41, alive: 14, care: 'contract' },
  { name: 'Tanhouse Lane', planted: 38, alive: 22, care: 'contract' },
  { name: 'Chapel Hill', planted: 37, alive: 31, care: 'residents' },
  { name: 'Corn Street', planted: 36, alive: 13, care: 'contract' },
  { name: 'Almoner’s Row', planted: 31, alive: 29, care: 'residents' },
  { name: 'School Lane', planted: 30, alive: 21, care: 'frontage' },
  { name: 'Fuller Street', planted: 28, alive: 24, care: 'residents' },
  { name: 'Foundry Way', planted: 23, alive: 12, care: 'contract' },
  { name: 'Brewery Yard', planted: 18, alive: 9, care: 'frontage' },
  { name: 'Exchange Square', planted: 12, alive: 4, care: 'contract' },
];

const careLabels: Record<Care, string> = {
  residents: 'Watered by residents',
  frontage: 'Watered by the school or a business',
  contract: 'Watered by the contractor only',
};

function sum(list: Street[], field: 'planted' | 'alive') {
  return list.reduce((total, street) => total + street[field], 0);
}

export const planted = sum(streets, 'planted');
export const dead = planted - sum(streets, 'alive');

export const survival = (Object.keys(careLabels) as Care[]).map((care) => {
  const own = streets.filter((street) => street.care === care);
  const alive = sum(own, 'alive');
  const total = sum(own, 'planted');
  return {
    id: care,
    label: `${careLabels[care]}, ${alive} of ${total}`,
    value: Math.round((alive / total) * 100),
  };
});
