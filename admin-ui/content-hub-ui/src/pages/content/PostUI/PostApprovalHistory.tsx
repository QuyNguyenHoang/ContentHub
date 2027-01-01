import Modal from "../../../components/admin/Modal";
import PostActivityLogManagement from "../../../features/content/PostActivityLogManagement";

interface Props {
  selectedPostId: string | null;
  setSelectedPostId: (id: string | null) => void;
}

export default function PostApprovalHistory({
  selectedPostId,
  setSelectedPostId,
}: Props) {
  if (!selectedPostId) return null;
  return (
    <Modal
      title="Approval history"
      description="Who changed the status of this post, and when."
      size="lg"
      flush
      onClose={() => setSelectedPostId(null)}
    >
      <PostActivityLogManagement postId={selectedPostId} />
    </Modal>
  );
}
