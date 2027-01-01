import { createLocalStore } from "../../services/localStore";

export interface SavedFilter {
  name: string;
  /** Phần sau dấu hỏi của địa chỉ trang. */
  search: string;
}

const isList = (value: unknown): value is SavedFilter[] =>
  Array.isArray(value) &&
  value.every(
    (item) =>
      typeof item?.name === "string" && typeof item?.search === "string",
  );

export const savedFiltersStore = createLocalStore("post-filters", [], isList, {
  perUser: true,
});
