import {
  BsArrowsAngleContract,
  BsArrowsAngleExpand,
  BsEyeglasses,
  BsLink45Deg,
  BsPrinter,
  BsQrCode,
  BsThreeDots,
} from "react-icons/bs";
import HeaderMenu from "../../components/layouts/store/header/HeaderMenu";
import { useLocalStore } from "../../services/localStore";
import { readerStore, SIZES } from "./readerStore";

interface Props {
  onFocus: () => void;
  onCopyLink: () => void;
  onQr: () => void;
}

export default function ReaderMenu({ onFocus, onCopyLink, onQr }: Props) {
  const { size, wide } = useLocalStore(readerStore);
  const resize = (step: number) =>
    readerStore.set((current) => ({ ...current, size: current.size + step }));

  return (
    <HeaderMenu
      label="Tùy chọn đọc"
      buttonClass="post-tools-btn"
      button={<BsThreeDots aria-hidden />}
    >
      {(close) => (
        <>
          <div className="post-tools-size" role="group" aria-label="Cỡ chữ">
            <span>Cỡ chữ</span>
            <button
              type="button"
              aria-label="Chữ nhỏ hơn"
              disabled={size === 0}
              onClick={() => resize(-1)}
            >
              A−
            </button>
            <button
              type="button"
              aria-label="Chữ lớn hơn"
              disabled={size === SIZES.length - 1}
              onClick={() => resize(1)}
            >
              A+
            </button>
          </div>
          <button
            type="button"
            aria-pressed={wide}
            onClick={() =>
              readerStore.set((current) => ({
                ...current,
                wide: !current.wide,
              }))
            }
          >
            {wide ? (
              <BsArrowsAngleContract aria-hidden />
            ) : (
              <BsArrowsAngleExpand aria-hidden />
            )}
            {wide ? "Thu hẹp cột chữ" : "Mở rộng cột chữ"}
          </button>
          <button
            type="button"
            onClick={() => {
              close();
              onFocus();
            }}
          >
            <BsEyeglasses aria-hidden /> Chế độ tập trung
          </button>
          <hr />
          <button
            type="button"
            onClick={() => {
              close();
              onCopyLink();
            }}
          >
            <BsLink45Deg aria-hidden /> Sao chép liên kết
          </button>
          <button
            type="button"
            onClick={() => {
              close();
              onQr();
            }}
          >
            <BsQrCode aria-hidden /> Mã QR
          </button>
          <button
            type="button"
            onClick={() => {
              close();
              // Đợi menu đóng hẳn rồi mới in
              requestAnimationFrame(() => window.print());
            }}
          >
            <BsPrinter aria-hidden /> In bài
          </button>
        </>
      )}
    </HeaderMenu>
  );
}
