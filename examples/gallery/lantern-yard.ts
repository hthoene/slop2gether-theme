const rows = [
  { label: 'A', pounds: 34 },
  { label: 'B', pounds: 34 },
  { label: 'C', pounds: 34 },
  { label: 'D', pounds: 26 },
  { label: 'E', pounds: 26 },
  { label: 'F', pounds: 18 },
];

const places = new Map<string, 'wheelchair' | 'companion'>([
  ['C1', 'wheelchair'],
  ['C2', 'companion'],
  ['E5', 'companion'],
  ['E6', 'wheelchair'],
]);

function performance(dateTime: string, taken: string[]) {
  const date = new Date(dateTime);
  const day = date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' });
  const time = dateTime.slice(11);
  const stalls = rows.map(({ label, pounds }, row) => ({
    label,
    price: `£${pounds}`,
    aisleBefore: label === 'D',
    seats: Array.from({ length: 6 }, (_, index) => ({
      id: label + (index + 1),
      kind: places.get(label + (index + 1)),
      label: String(index + 1),
      unavailable: taken[row].includes(String(index + 1)),
      pounds,
    })),
  }));
  const seats = stalls.flatMap((row) => row.seats);
  return { dateTime, day, time, stalls, seats, soldOut: seats.every((seat) => seat.unavailable) };
}

export const performances = [
  performance(
    '2027-03-12T19:30',
    rows.map(() => '123456'),
  ),
  performance('2027-03-13T14:30', ['15', '34', '', '', '35', '25']),
  performance('2027-03-13T19:30', ['234', '126', '45', '12', '3', '56']),
  performance('2027-03-14T14:30', ['2356', '1345', '34', '125', '245', '1346']),
];

export function price(selection: { pounds: number }[]) {
  return selection.reduce((sum, seat) => sum + seat.pounds, 0);
}

export function showtimes(size: number, withPair: boolean) {
  return performances.map((show) => {
    const groups = together(show.stalls, size, withPair);
    const lowest = groups.length ? Math.min(...groups.map((group) => group.total)) : null;
    return { ...show, groups, lowest };
  });
}

function together(
  stalls: (typeof performances)[number]['stalls'],
  size: number,
  withPair: boolean,
) {
  return stalls.flatMap((row) =>
    row.seats.flatMap((first, start) => {
      const group = row.seats.slice(start, start + size);
      if (group.length !== size) return [];
      if (
        group.some((seat, i) => seat.unavailable || Number(seat.label) !== Number(first.label) + i)
      ) {
        return [];
      }
      const wheelchair = group.find((seat) => seat.kind === 'wheelchair');
      const companion = group.find((seat) => seat.kind === 'companion');
      if (withPair) {
        if (
          !wheelchair ||
          !companion ||
          Math.abs(Number(wheelchair.label) - Number(companion.label)) !== 1
        ) {
          return [];
        }
      } else if (wheelchair || companion) {
        return [];
      }
      return [
        {
          wheelchair: wheelchair?.label,
          companion: companion?.label,
          row: row.label,
          range: first.label + '–' + group[size - 1].label,
          ids: group.map((seat) => seat.id),
          total: price(group),
        },
      ];
    }),
  );
}
