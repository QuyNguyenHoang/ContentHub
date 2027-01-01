import qrcode from "qrcode-generator";
import { useMemo } from "react";
import Button from "../../components/admin/Button";
import Modal from "../../components/admin/Modal";
import { downloadText } from "../../services/download";

const QUIET = 4; // viền trắng tối thiểu để máy quét nhận ra
const DARK = "#0f172a";

/** Mã QR dạng SVG, vẽ ngay trên máy, không gửi địa chỉ cho dịch vụ nào. */
const drawQr = (text: string) => {
  qrcode.stringToBytes = (value) => [...new TextEncoder().encode(value)];
  const code = qrcode(0, "M");
  code.addData(text);
  code.make();
  const count = code.getModuleCount();
  const side = count + QUIET * 2;
  let path = "";
  for (let row = 0; row < count; row++)
    for (let column = 0; column < count; column++)
      if (code.isDark(row, column))
        path += `M${column + QUIET} ${row + QUIET}h1v1h-1z`;
  return { side, path };
};

interface Props {
  title: string;
  text: string;
  hint?: string;
  fileName: string;
  onClose: () => void;
}

export default function QrDialog({
  title,
  text,
  hint,
  fileName,
  onClose,
}: Props) {
  const { side, path } = useMemo(() => drawQr(text), [text]);
  return (
    <Modal
      title={title}
      size="sm"
      closeOnBackdrop
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Đóng</Button>
          <Button
            variant="primary"
            onClick={() =>
              downloadText(
                `${fileName}.svg`,
                `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${side} ${side}" width="1024" height="1024" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${path}" fill="${DARK}"/></svg>`,
                "image/svg+xml",
              )
            }
          >
            Tải mã về
          </Button>
        </>
      }
    >
      <div style={{ display: "grid", gap: "0.75rem", justifyItems: "center" }}>
        <svg
          viewBox={`0 0 ${side} ${side}`}
          width="240"
          height="240"
          role="img"
          aria-label="Mã QR"
          shapeRendering="crispEdges"
          style={{ borderRadius: 12 }}
        >
          <rect width="100%" height="100%" fill="#fff" />
          <path d={path} fill={DARK} />
        </svg>
        {hint && <p style={{ textAlign: "center" }}>{hint}</p>}
      </div>
    </Modal>
  );
}
