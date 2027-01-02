import Badge from "../../components/admin/Badge";
import SoonBadge from "../../components/ui/SoonBadge";
import type { HubStatus } from "../../config/soon";

export default function HubBadge({ status }: { status: HubStatus }) {
  if (status === "soon") return <SoonBadge />;
  return status === "ready" ? (
    <Badge tone="success">Đang dùng được</Badge>
  ) : (
    <Badge tone="info">Có một phần</Badge>
  );
}
