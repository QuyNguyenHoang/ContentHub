import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { BsArrowClockwise, BsArrowCounterclockwise } from "react-icons/bs";
import Button, { IconButton } from "./Button";
import { clampCrop, drawCrop, MAX_ZOOM, START, type Crop } from "./crop";
import Modal from "./Modal";
import "./CropDialog.css";

interface Props {
  file: File;
  onClose: () => void;
  onDone: (file: File) => void;
}

const SIZE = 512;
const STEP = 0.03;
const KEYS: Record<string, [number, number]> = {
  ArrowLeft: [-STEP, 0],
  ArrowRight: [STEP, 0],
  ArrowUp: [0, -STEP],
  ArrowDown: [0, STEP],
};

export default function CropDialog({ file, onClose, onDone }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [crop, setCrop] = useState<Crop>(START);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    const next = new Image();
    next.onload = () => setImage(next);
    next.onerror = () => setError("This image could not be opened.");
    next.src = url;
    return () => {
      next.onload = null;
      next.onerror = null;
      URL.revokeObjectURL(url);
    };
  }, [file]);

  useEffect(() => {
    if (image && canvas.current) drawCrop(canvas.current, image, crop);
  }, [image, crop]);

  const change = (update: (current: Crop) => Crop) => {
    if (!image) return;
    const size = { width: image.naturalWidth, height: image.naturalHeight };
    setCrop((current) => clampCrop(update(current), size));
  };
  const rotate = (turn: 1 | -1) =>
    change((current) => ({ ...current, turns: current.turns + turn }));

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const from = drag.current;
    if (!from) return;
    const side = event.currentTarget.clientWidth;
    const dx = (event.clientX - from.x) / side;
    const dy = (event.clientY - from.y) / side;
    drag.current = { x: event.clientX, y: event.clientY };
    change((current) => ({ ...current, x: current.x + dx, y: current.y + dy }));
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const move = KEYS[event.key];
    if (!move) return;
    event.preventDefault();
    change((current) => ({
      ...current,
      x: current.x + move[0],
      y: current.y + move[1],
    }));
  };

  const finish = () => {
    setBusy(true);
    // Giữ nền trong suốt của PNG, các loại khác chuyển sang JPG cho nhẹ
    const type = file.type === "image/png" ? "image/png" : "image/jpeg";
    canvas.current?.toBlob(
      (blob) => {
        setBusy(false);
        if (!blob) return setError("This image could not be saved.");
        onDone(
          new File([blob], `avatar.${type === "image/png" ? "png" : "jpg"}`, {
            type,
          }),
        );
      },
      type,
      0.9,
    );
  };

  return (
    <Modal
      size="sm"
      title="Adjust photo"
      description="Drag the photo or use the arrow keys to position it."
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            variant="primary"
            disabled={!image}
            loading={busy}
            onClick={finish}
          >
            Use photo
          </Button>
        </>
      }
    >
      <div className="ad-crop">
        {error && <p role="alert">{error}</p>}
        <div className="ad-crop-frame" hidden={Boolean(error)}>
          <canvas
            ref={canvas}
            width={SIZE}
            height={SIZE}
            tabIndex={0}
            role="img"
            aria-label="Photo preview. Use the arrow keys to move the photo."
            onKeyDown={onKeyDown}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              drag.current = { x: event.clientX, y: event.clientY };
            }}
            onPointerMove={onPointerMove}
            onPointerUp={() => {
              drag.current = null;
            }}
            onPointerCancel={() => {
              drag.current = null;
            }}
          />
        </div>
        <div className="ad-crop-tools">
          <IconButton
            label="Rotate left"
            disabled={!image}
            onClick={() => rotate(-1)}
          >
            <BsArrowCounterclockwise />
          </IconButton>
          <label>
            <span className="ad-sr">Zoom</span>
            <input
              type="range"
              min={1}
              max={MAX_ZOOM}
              step={0.01}
              disabled={!image}
              value={crop.zoom}
              onChange={(event) => {
                const zoom = Number(event.target.value);
                change((current) => ({ ...current, zoom }));
              }}
            />
          </label>
          <IconButton
            label="Rotate right"
            disabled={!image}
            onClick={() => rotate(1)}
          >
            <BsArrowClockwise />
          </IconButton>
        </div>
      </div>
    </Modal>
  );
}
