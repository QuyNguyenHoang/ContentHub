import { useState } from "react";
import { BsArrowDown, BsArrowUp } from "react-icons/bs";
import Button, { IconButton } from "../../components/admin/Button";
import Modal from "../../components/admin/Modal";
import { useLocalStore } from "../../services/localStore";
import {
  DEFAULT_LAYOUT,
  HOME_BLOCKS,
  homeStore,
  moveItem,
  type HomeBlock,
  type HomeBlockKey,
} from "./homeBlocks";
import "./HomeBlocksDialog.css";

export default function HomeBlocksDialog({ onClose }: { onClose: () => void }) {
  const layout = useLocalStore(homeStore);
  const [failed, setFailed] = useState(false);

  const save = (next: HomeBlock[]) => setFailed(!homeStore.set(next));
  const change = (key: HomeBlockKey, part: Partial<HomeBlock>) =>
    save(
      layout.map((block) =>
        block.key === key ? { ...block, ...part } : block,
      ),
    );

  return (
    <Modal
      kind="drawer"
      title="Sắp xếp trang chủ"
      description="Thay đổi hiện ngay và chỉ lưu trên trình duyệt này."
      closeOnBackdrop
      onClose={onClose}
      footer={
        <>
          <Button onClick={() => save(DEFAULT_LAYOUT)}>Về mặc định</Button>
          <Button variant="primary" onClick={onClose}>
            Xong
          </Button>
        </>
      }
    >
      {failed && (
        <p className="hb-error" role="alert">
          Trình duyệt không cho lưu. Kiểm tra chế độ ẩn danh hoặc dung lượng
          trống.
        </p>
      )}
      <ol className="hb-list">
        {layout.map(({ key, visible, compact }, index) => (
          <li key={key}>
            <label>
              <input
                type="checkbox"
                checked={visible}
                onChange={(event) =>
                  change(key, { visible: event.target.checked })
                }
              />
              {HOME_BLOCKS[key]}
            </label>
            <select
              className="ad-input"
              aria-label={`Kiểu hiển thị của ${HOME_BLOCKS[key]}`}
              disabled={!visible}
              value={compact ? "compact" : "roomy"}
              onChange={(event) =>
                change(key, { compact: event.target.value === "compact" })
              }
            >
              <option value="roomy">Thoáng</option>
              <option value="compact">Gọn</option>
            </select>
            <span>
              <IconButton
                label={`Đưa ${HOME_BLOCKS[key]} lên`}
                disabled={index === 0}
                onClick={() => save(moveItem(layout, index, -1))}
              >
                <BsArrowUp />
              </IconButton>
              <IconButton
                label={`Đưa ${HOME_BLOCKS[key]} xuống`}
                disabled={index === layout.length - 1}
                onClick={() => save(moveItem(layout, index, 1))}
              >
                <BsArrowDown />
              </IconButton>
            </span>
          </li>
        ))}
      </ol>
    </Modal>
  );
}
