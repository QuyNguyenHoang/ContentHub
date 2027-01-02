import { HUB_ITEMS, type GroupCode, type HubItem } from "../../config/soon";

/** Chia một nhóm thành phần đang dùng được và phần sắp có. */
export const splitGroup = (
  code: GroupCode,
  canSee: (item: HubItem) => boolean,
  withRoadmap = false,
) => {
  const items = HUB_ITEMS.filter((item) => item.group === code && canSee(item));
  return {
    live: items.filter(({ status }) => status !== "soon"),
    // Mục chỉ dành cho trang lộ trình thì không hiện ở khu người dùng
    soon: items.filter(
      ({ status, placement }) =>
        status === "soon" && (withRoadmap || placement !== "roadmap"),
    ),
  };
};
