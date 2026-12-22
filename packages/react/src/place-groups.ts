type Spot = { id: string; x: number; y: number };
type Size = { width: number; height: number };

/** A radius above zero spreads the places on a ring around their shared center. */
export type PlaceGroup<T extends Spot> = { places: T[]; x: number; y: number; radius: number };

// A 44 px touch target plus a visible gap, in screen pixels.
const spacing = 48;

const distance = (a: Omit<Spot, 'id'>, b: Omit<Spot, 'id'>) =>
  Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

function gather<T extends Spot>(places: T[], radius = 0): PlaceGroup<T> {
  const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
  return { places, x: mean(places.map(({ x }) => x)), y: mean(places.map(({ y }) => y)), radius };
}

function merge<T extends Spot>(places: readonly T[], scale: number) {
  const groups = places.map((place) => gather([place]));
  for (let first = 0; first < groups.length; first++) {
    const next = groups.findIndex(
      (group, index) => index > first && distance(group, groups[first]) * scale < spacing,
    );
    if (next < 0) continue;
    const [other] = groups.splice(next, 1);
    groups[first] = gather([...groups[first].places, ...other.places]);
    // The center moved, so compare every group again.
    first = -1;
  }
  return groups;
}

function spread<T extends Spot>(places: T[]) {
  return gather(places, Math.max(28, 26 / Math.sin(Math.PI / places.length)));
}

function nearFan<T extends Spot>(fan: PlaceGroup<T>, spot: Omit<Spot, 'id'>, scale: number) {
  return distance(fan, spot) * scale < fan.radius + spacing;
}

/** Combines places that would overlap at this scale and spreads the opened group. */
export function groupPlaces<T extends Spot>(
  places: readonly T[],
  scale: number,
  opened: readonly string[],
) {
  const groups = merge(places, scale);
  const members = places.filter(({ id }) => opened.includes(id));
  const complete = members.length > 1 && members.length === opened.length;
  if (!complete || merge(members, scale).length === members.length) return groups;
  const fan = spread(members);
  const others = places.filter(({ id }) => !opened.includes(id));
  if (others.some((place) => nearFan(fan, place, scale))) return groups;
  return [fan, ...merge(others, scale)];
}

function scaleToSeparate(from: readonly Spot[], others: readonly Spot[], limit: number) {
  const gaps = from.flatMap((place) => others.map((other) => distance(place, other)));
  // Places that stay together even at the limit are spread out instead.
  const separable = gaps.filter((gap) => gap * limit >= spacing);
  return separable.length ? (spacing * 1.01) / Math.min(...separable) : 0;
}

function roomScale(places: readonly Spot[], room: Size) {
  const { width, height } = middle(places);
  return Math.min(
    (room.width - 2 * spacing) / Math.max(1, width),
    (room.height - 2 * spacing) / Math.max(1, height),
  );
}

function middle(places: readonly Spot[]) {
  const xs = places.map(({ x }) => x);
  const ys = places.map(({ y }) => y);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  const [top, bottom] = [Math.min(...ys), Math.max(...ys)];
  return {
    x: (left + right) / 2,
    y: (top + bottom) / 2,
    width: right - left,
    height: bottom - top,
  };
}

function openFan<T extends Spot>(places: readonly T[], group: T[], scale: number, limit: number) {
  let fan = spread(group);
  const gaps = places.filter((place) => !group.includes(place)).map((p) => distance(fan, p));
  const clear = (fan.radius + spacing) / Math.min(...gaps);
  const zoom = Math.min(limit, Math.max(scale, clear));
  for (;;) {
    // Take in neighbors that the ring would still cover.
    const covered = places.filter((p) => fan.places.includes(p) || nearFan(fan, p, zoom));
    if (covered.length === fan.places.length) break;
    fan = spread(covered);
  }
  return {
    ...{ x: fan.x, y: fan.y, width: 0, height: 0 },
    ...{ radius: fan.radius, scale: zoom, opened: fan.places.map(({ id }) => id) },
  };
}

/** Finds the view that separates one place from the rest, or a group into its places. */
export function separatePlaces<T extends Spot>(
  places: readonly T[],
  members: readonly T[],
  { scale, limit, room }: { scale: number; limit: number; room: Size },
) {
  const single = members.length === 1;
  const needed = scaleToSeparate(members, single ? places : members, limit);
  const available = single ? Infinity : roomScale(members, room);
  const zoom = Math.max(scale, Math.min(limit, needed, available));
  const groups = merge(places, zoom).filter((item) => members.some((m) => item.places.includes(m)));
  const together = groups.filter((item) => item.places.length > 1).map((item) => item.places);
  if (groups.length === 1 && together.length) return openFan(places, together[0], zoom, limit);
  const view = { ...middle(members), radius: 0, scale: zoom, opened: [] };
  // Spread the last places that share a spot too, so one step shows every place.
  if (together.length !== 1 || scaleToSeparate(together[0], together[0], limit)) return view;
  const { scale: next, radius, opened } = openFan(places, together[0], zoom, limit);
  return next > available ? view : { ...view, scale: next, radius, opened };
}
