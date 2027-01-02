import type { IconType } from "react-icons";
import type { GroupCode, PlaceKey } from "./places";
import type { SkillKey } from "./skills";

export type Level = 1 | 2 | 3 | 4;

/** ready: đang chạy. partial: chạy được một phần, phần thiếu là Soon. soon: chưa có. */
export type HubStatus = "ready" | "partial" | "soon";

/** Ai dùng chức năng này. Chỉ để ẩn hiện, quyền thật do máy chủ kiểm tra. */
export type HubArea = "public" | "member" | "admin";

/** Nơi người dùng thấy mục Soon. */
type Placement =
  | { placement: "page"; route: string }
  | { placement: "inline"; place: PlaceKey }
  /** roadmap: chỉ ở trang lộ trình quản trị. live: đã chạy, không có phần Soon. */
  | { placement: "roadmap" | "live" };

interface HubBase {
  /** Mã trong danh mục, ví dụ B07. */
  id: string;
  name: string;
  group: GroupCode;
  icon: IconType;
  status: HubStatus;
  area: HubArea;
  problem: string;
  /** Việc sẽ làm được. Mục partial chỉ ghi phần còn thiếu. */
  capabilities: string[];
  /** Phần đang dùng được và nơi mở nó. */
  have?: string;
  open?: string;
  /** Mã chức năng đang dùng được trong config/features. */
  related: string[];
  /** Kỹ năng ghi trong danh mục, và nhóm kỹ năng để lọc. */
  skills: string[];
  tracks: SkillKey[];
  level: Level;
  doneWhen: string;
}

export type HubItem = HubBase & Placement;
