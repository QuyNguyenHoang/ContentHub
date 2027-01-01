import Modal from "../../../components/admin/Modal";
import DeletedPostComponent from "../../../features/content/DeletedPostComponent";

interface Props {
  showDeletedPost: boolean;
  setShowDeletedPost: (value: boolean) => void;
  loadPosts: () => void;
}

export default function DeletedPost({
  showDeletedPost,
  setShowDeletedPost,
  loadPosts,
}: Props) {
  if (!showDeletedPost) return null;
  return (
    <Modal
      title="Recycle bin"
      description="Restore a post, or delete it forever."
      size="xl"
      flush
      onClose={() => setShowDeletedPost(false)}
    >
      <DeletedPostComponent loadPosts={loadPosts} />
    </Modal>
  );
}
