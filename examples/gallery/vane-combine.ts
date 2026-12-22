import { formatPath, parsePath, type VectorPath } from '@slop2gether/react';
import {
  FillRule,
  PathBoolean,
  PathBooleanOperation,
  pathFromPathData,
  pathToPathData,
} from 'path-bool';

/** Joins outlines or cuts the later ones out of the first. Curves stay curves. */
export function combine(paths: readonly VectorPath[], operation: 'unite' | 'subtract'): VectorPath {
  const result = new PathBoolean(
    paths.map((path) => ({
      // The library ignores open outlines, so close them the way their fill already looks.
      path: pathFromPathData(
        formatPath(
          path.map((contour) => ({ ...contour, closed: true })),
          4,
        ),
      ),
      fillRule: FillRule.EvenOdd,
    })),
  ).get(operation === 'unite' ? PathBooleanOperation.Union : PathBooleanOperation.Difference);
  // Rounding removes hairline segments where outlines only just touch.
  return result
    .flatMap((path) => parsePath(pathToPathData(path)))
    .map((contour) => ({
      ...contour,
      points: contour.points.filter((point, index, all) => {
        const next = all[(index + 1) % all.length];
        return point.in || point.out || Math.hypot(next.x - point.x, next.y - point.y) > 0.01;
      }),
    }))
    .filter((contour) => contour.points.length > 1);
}
