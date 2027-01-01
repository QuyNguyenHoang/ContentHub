import { createLocalStore, isStringList } from "../../services/localStore";

export interface TableView {
  hidden: string[];
  widths: Record<string, number>;
}

export const NO_VIEW: TableView = { hidden: [], widths: {} };
export const MIN_WIDTH = 80;
export const MAX_WIDTH = 640;

type Views = Record<string, TableView>;

const isView = (value: unknown): value is TableView => {
  const view = value as TableView | null;
  return (
    isStringList(view?.hidden) &&
    typeof view.widths === "object" &&
    view.widths !== null &&
    Object.values(view.widths).every((width) => Number.isFinite(width))
  );
};

/** Cột đang ẩn và độ rộng cột của từng bảng, nhớ trên trình duyệt này. */
export const tableStore = createLocalStore<Views>(
  "tables",
  {},
  (value): value is Views =>
    typeof value === "object" &&
    value !== null &&
    Object.values(value).every(isView),
);

export const changeView = (label: string, part: Partial<TableView>) =>
  tableStore.set((views) => ({
    ...views,
    [label]: { ...(views[label] ?? NO_VIEW), ...part },
  }));
