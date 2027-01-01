import PortfolioDialog from "./PortfolioDialog";

interface Props {
  title: string;
  text: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Hỏi lại trước khi bỏ những gì chưa lưu. */
export default function PortfolioConfirm({
  title,
  text,
  confirmLabel,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <PortfolioDialog title={title} onClose={onCancel} small>
      <div className="pf-confirm">
        <p>{text}</p>
        <div>
          <button type="button" className="btn pf-soft" onClick={onCancel}>
            Keep editing
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </PortfolioDialog>
  );
}
