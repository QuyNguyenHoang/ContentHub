/** Đổi chỗ một phần tử với phần tử đứng cách nó `step` vị trí. */
export const moveItem = <T>(list: T[], from: number, step: number): T[] => {
  const to = from + step;
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
};
