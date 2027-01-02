import type { Role } from "../../config/features";
import { HUB_GROUPS, soonOfPlace, type PlaceKey } from "../../config/soon";
import SoonTip from "./SoonTip";

interface Props {
  place: PlaceKey;
  roles: Role[];
}

export default function SoonShelfList({ place, roles }: Props) {
  const isAdmin = roles.includes("admin");
  return (
    <ul>
      {soonOfPlace(place).map(
        ({ id, name, problem, capabilities, group, status }) => (
          <li key={id}>
            <SoonTip
              // Mục đã chạy một phần thì chỉ phần mở rộng là sắp có
              name={status === "partial" ? `Mở rộng: ${name}` : name}
              text={problem}
              points={capabilities}
              to={
                isAdmin
                  ? `/admin/roadmap/${id}`
                  : `/hub/${HUB_GROUPS[group].slug}`
              }
              linkLabel={isAdmin ? "Xem chi tiết" : "Xem cả nhóm chức năng"}
            />
          </li>
        ),
      )}
    </ul>
  );
}
