import { useState } from "react";
import Button from "../../../components/admin/Button";
import Field from "../../../components/admin/Field";
import Modal from "../../../components/admin/Modal";

interface Props {
  visible: boolean;
  onClose: () => void;
  onSave: (name: string) => void;
  selectedId: string | null;
  name: string;
  setName: (value: string) => void;
}

export default function TagCreateDrawer({
  visible,
  name,
  setName,
  onClose,
  onSave,
  selectedId,
}: Props) {
  const [loading, setLoading] = useState(false);

  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^\w-]+/g, "");
  };

  const slug = generateSlug(name);

  const handleClose = () => {
    setName("");
    onClose();
  };

  const handleSubmit = async () => {
    if (!name.trim()) return;

    try {
      setLoading(true);

      await onSave(name);

      setTimeout(() => {
        handleClose();
      }, 800);
    } finally {
      setLoading(false);
    }
  };

  if (!visible) return null;

  return (
    <Modal
      kind="drawer"
      title={selectedId ? "Edit tag" : "New tag"}
      busy={loading}
      onClose={handleClose}
      onSubmit={(event) => {
        event.preventDefault();
        void handleSubmit();
      }}
      footer={
        <>
          <Button onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            loading={loading}
            disabled={!name}
          >
            {loading ? "Saving..." : selectedId ? "Save changes" : "Create tag"}
          </Button>
        </>
      }
    >
      <div className="ad-form">
        <Field label="Name" required>
          {(id) => (
            <input
              id={id}
              data-autofocus
              className="ad-input"
              required
              value={name}
              disabled={loading}
              onChange={(e) => setName(e.target.value)}
            />
          )}
        </Field>
        <Field
          label="Slug"
          hint="The part used in the web address, made from the name."
        >
          {(id) => <input id={id} className="ad-input" value={slug} readOnly />}
        </Field>
      </div>
    </Modal>
  );
}
