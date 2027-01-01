import { useMemo, useRef, useState } from "react";
import { BsLaptop, BsPhone } from "react-icons/bs";
import Modal from "../../components/admin/Modal";
import { readPostContent } from "../../pages/content/PostForUserUI/postContent";
import useDecorate from "../content-blocks/useDecorate";
import type { DraftForm } from "./draft";

interface Props {
  form: DraftForm;
  onClose: () => void;
}

/** Xem trước đúng nội dung sẽ gửi đi, ở khổ máy tính hoặc điện thoại. */
export default function PreviewDialog({ form, onClose }: Props) {
  const [phone, setPhone] = useState(false);
  const content = useRef<HTMLDivElement>(null);
  const { html, minutes } = useMemo(
    () => readPostContent(form.content),
    [form.content],
  );
  const { markup } = useDecorate(content, html);
  return (
    <Modal title="Xem trước" size="xl" closeOnBackdrop onClose={onClose}>
      <div className="ed-preview">
        <div className="pl-views" role="group" aria-label="Khổ màn hình">
          <button
            type="button"
            aria-pressed={!phone}
            aria-label="Máy tính"
            title="Máy tính"
            onClick={() => setPhone(false)}
          >
            <BsLaptop aria-hidden />
          </button>
          <button
            type="button"
            aria-pressed={phone}
            aria-label="Điện thoại"
            title="Điện thoại"
            onClick={() => setPhone(true)}
          >
            <BsPhone aria-hidden />
          </button>
        </div>
        <article data-phone={phone || undefined}>
          {form.coverImageUrl && <img src={form.coverImageUrl} alt="" />}
          <h2>{form.name.trim() || "Chưa có tên"}</h2>
          <p>
            {minutes} phút đọc
            {form.description && `. ${form.description}`}
          </p>
          <div
            ref={content}
            className="post-content"
            dangerouslySetInnerHTML={markup}
          />
        </article>
      </div>
    </Modal>
  );
}
