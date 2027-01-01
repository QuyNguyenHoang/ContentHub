import type { CategoryResponse } from "../../api/content/category.api";

export interface CategoryRow extends CategoryResponse {
  parentName: string | null;
  childCount: number;
}

/** Bỏ dấu và chữ hoa để tìm "lap trinh" vẫn ra "Lập trình". */
export const plainText = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .trim();

export const toSlug = (name: string) =>
  plainText(name)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const byOrder = (a: CategoryResponse, b: CategoryResponse) =>
  (a.sortOrder ?? Infinity) - (b.sortOrder ?? Infinity) ||
  a.name.localeCompare(b.name, "vi");

/** Xếp mỗi mục con ngay dưới mục cha. Mục có cha đã mất được xem như mục gốc. */
export const toRows = (categories: CategoryResponse[]): CategoryRow[] => {
  const ids = new Set(categories.map(({ id }) => id));
  const sorted = [...categories].sort(byOrder);
  const roots = sorted.filter(
    ({ parentId }) => !parentId || !ids.has(parentId),
  );
  return roots.flatMap((root) => {
    const children = sorted.filter(({ parentId }) => parentId === root.id);
    return [
      { ...root, parentName: null, childCount: children.length },
      ...children.map((child) => ({
        ...child,
        parentName: root.name,
        childCount: 0,
      })),
    ];
  });
};
