/** RGB in [0,1], matplotlib viridis-ish. */
export function viridis(t: number): [number, number, number] {
  const c = [
    [68, 1, 84],
    [59, 82, 139],
    [33, 145, 140],
    [94, 201, 98],
    [253, 231, 37],
  ];
  const x = Math.max(0, Math.min(1, t)) * (c.length - 1);
  const i = Math.min(Math.floor(x), c.length - 2);
  const f = x - i;
  const a = c[i];
  const b = c[i + 1];
  return [
    (a[0] + f * (b[0] - a[0])) / 255,
    (a[1] + f * (b[1] - a[1])) / 255,
    (a[2] + f * (b[2] - a[2])) / 255,
  ];
}
