import { useState } from "react";
import { useLocalStore } from "../../services/localStore";
import { postNoteStore } from "./readerStore";

export default function PostNote({ postId }: { postId: string }) {
  const note = useLocalStore(postNoteStore)[postId] ?? "";
  const [failed, setFailed] = useState(false);

  return (
    <div className="post-note">
      <label htmlFor="post-note">Ghi chú riêng</label>
      <textarea
        id="post-note"
        rows={4}
        maxLength={5000}
        placeholder="Điều bạn muốn nhớ từ bài này"
        value={note}
        onChange={(event) => {
          const { value } = event.target;
          setFailed(
            !postNoteStore.set((notes) => {
              const next = { ...notes, [postId]: value };
              if (!value) delete next[postId];
              return next;
            }),
          );
        }}
      />
      <small role={failed ? "alert" : undefined}>
        {failed
          ? "Trình duyệt không cho lưu thêm"
          : "Tự lưu, chỉ có trên trình duyệt này."}
      </small>
    </div>
  );
}
