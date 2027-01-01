import { useCallback, useState } from "react";
import Button from "./Button";
import Modal from "./Modal";

interface ConfirmOptions {
  title: string;
  text: string;
  action: string;
}

interface Request extends ConfirmOptions {
  answer: (accepted: boolean) => void;
}

/** Thay cho window.confirm: `if (!(await confirm({...}))) return;` rồi đặt `dialog` vào trang. */
export default function useConfirm() {
  const [request, setRequest] = useState<Request | null>(null);

  const confirm = useCallback(
    (options: ConfirmOptions) =>
      new Promise<boolean>((resolve) => {
        setRequest({
          ...options,
          answer: (accepted) => {
            setRequest(null);
            resolve(accepted);
          },
        });
      }),
    [],
  );

  const dialog = request && (
    <Modal
      title={request.title}
      size="sm"
      onClose={() => request.answer(false)}
      footer={
        <>
          <Button data-autofocus onClick={() => request.answer(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={() => request.answer(true)}>
            {request.action}
          </Button>
        </>
      }
    >
      <p>{request.text}</p>
    </Modal>
  );

  return { confirm, dialog };
}
