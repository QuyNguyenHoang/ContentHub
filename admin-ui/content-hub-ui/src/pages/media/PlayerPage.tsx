import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  BsArrowDown,
  BsArrowUp,
  BsCamera,
  BsFilm,
  BsPip,
  BsRepeat,
  BsXLg,
} from "react-icons/bs";
import Button, { IconButton } from "../../components/admin/Button";
import PageHeader from "../../components/admin/PageHeader";
import useToast from "../../components/common/useToast";
import FileDrop from "../../components/ui/FileDrop";
import {
  markLoop,
  showTime,
  srtToVtt,
  type Loop,
} from "../../features/media/playback";
import { moveItem } from "../../services/list";
import { createLocalStore } from "../../services/localStore";
import SoonShelf from "../../components/ui/SoonShelf";
import "./Media.css";

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
const NO_LOOP: Loop = { from: null, to: null };
const MAX_PLACES = 50;
/** Xem dưới ngần này giây hoặc gần hết thì lần sau phát lại từ đầu. */
const EDGE = 5;

const KEYS = [
  { keys: "Cách", label: "Phát, dừng" },
  { keys: "← →", label: "Lùi, tới 5 giây" },
  { keys: "↑ ↓", label: "Âm lượng" },
  { keys: "< >", label: "Chậm, nhanh" },
  { keys: "L", label: "Đặt đoạn lặp" },
  { keys: "M, F", label: "Tắt tiếng, toàn màn hình" },
];

/** Chỗ đang xem dở, theo tên và dung lượng file. */
const placesStore = createLocalStore<Record<string, number>>(
  "video-places",
  {},
  (value): value is Record<string, number> =>
    typeof value === "object" &&
    value !== null &&
    Object.values(value).every((place) => typeof place === "number"),
  { perUser: true },
);

interface Item {
  id: string;
  key: string;
  name: string;
  url: string;
}

export default function PlayerPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [current, setCurrent] = useState<string | null>(null);
  const [speed, setSpeed] = useState(1);
  const [loop, setLoop] = useState(NO_LOOP);
  const [caption, setCaption] = useState<string | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const captionInput = useRef<HTMLInputElement>(null);
  const urls = useRef(new Set<string>());
  const { notify, toast } = useToast();

  const index = items.findIndex(({ id }) => id === current);
  const item = items[index];

  useEffect(() => {
    const all = urls.current;
    return () => {
      all.forEach((url) => URL.revokeObjectURL(url));
      all.clear();
    };
  }, []);

  const keepUrl = (blob: Blob) => {
    const url = URL.createObjectURL(blob);
    urls.current.add(url);
    return url;
  };

  const play = (id: string) => {
    setCurrent(id);
    setLoop(NO_LOOP);
    setCaption(null);
  };

  const add = (files: File[]) => {
    const videos = files.filter(({ type }) => /^(video|audio)\//.test(type));
    if (videos.length < files.length)
      notify("Đã bỏ qua file không phải video", "danger");
    if (videos.length === 0) return;
    const next = videos.map((file) => ({
      id: crypto.randomUUID(),
      key: `${file.name}:${file.size}`,
      name: file.name,
      url: keepUrl(file),
    }));
    setItems((list) => [...list, ...next]);
    if (!item) play(next[0].id);
  };

  const savePlace = () => {
    const player = video.current;
    if (!player || !item || !player.duration) return;
    const { currentTime, duration } = player;
    placesStore.set((places) => {
      const entries = Object.entries(places).filter(
        ([key]) => key !== item.key,
      );
      const unfinished = currentTime > EDGE && currentTime < duration - EDGE;
      return Object.fromEntries(
        (unfinished
          ? [[item.key, currentTime] as const, ...entries]
          : entries
        ).slice(0, MAX_PLACES),
      );
    });
  };

  const changeSpeed = (value: number) => {
    setSpeed(value);
    if (video.current) video.current.playbackRate = value;
  };

  const mark = () => {
    if (video.current) setLoop(markLoop(loop, video.current.currentTime));
  };

  const capture = () => {
    const player = video.current;
    if (!player?.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = player.videoWidth;
    canvas.height = player.videoHeight;
    canvas.getContext("2d")?.drawImage(player, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob) return notify("Chưa chụp được khung hình này", "danger");
      const link = document.createElement("a");
      link.href = keepUrl(blob);
      link.download = `${item?.name.replace(/\.[^.]+$/, "")}-${showTime(player.currentTime).replaceAll(":", "-")}.png`;
      link.click();
      notify("Đã lưu khung hình");
    }, "image/png");
  };

  const shrink = async () => {
    try {
      if (document.pictureInPictureElement)
        await document.exitPictureInPicture();
      else await video.current?.requestPictureInPicture();
    } catch {
      notify("Trình duyệt không mở được cửa sổ nhỏ", "danger");
    }
  };

  const loadCaption = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    setCaption(
      keepUrl(
        new Blob([/^\ufeff?WEBVTT/.test(text) ? text : srtToVtt(text)], {
          type: "text/vtt",
        }),
      ),
    );
    notify("Đã thêm phụ đề");
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const player = video.current;
    // Đang đứng ở nút hoặc ô chọn thì để phím làm việc của nó
    if (
      !player ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      (event.target as HTMLElement).closest("button, select, input")
    )
      return;
    const speedAt = SPEEDS.indexOf(speed);
    const actions: Record<string, () => void> = {
      " ": () => void (player.paused ? player.play() : player.pause()),
      ArrowLeft: () => (player.currentTime -= 5),
      ArrowRight: () => (player.currentTime += 5),
      ArrowUp: () => (player.volume = Math.min(1, player.volume + 0.1)),
      ArrowDown: () => (player.volume = Math.max(0, player.volume - 0.1)),
      "<": () => changeSpeed(SPEEDS[Math.max(0, speedAt - 1)]),
      ">": () => changeSpeed(SPEEDS[Math.min(SPEEDS.length - 1, speedAt + 1)]),
      l: mark,
      m: () => (player.muted = !player.muted),
      f: () =>
        void (document.fullscreenElement
          ? document.exitFullscreen()
          : player.requestFullscreen()),
    };
    const action = actions[event.key] ?? actions[event.key.toLowerCase()];
    if (!action) return;
    event.preventDefault();
    action();
  };

  const remove = (target: Item) => {
    URL.revokeObjectURL(target.url);
    urls.current.delete(target.url);
    const rest = items.filter(({ id }) => id !== target.id);
    setItems(rest);
    if (target.id === current && rest.length > 0)
      play(rest[Math.min(index, rest.length - 1)].id);
  };

  return (
    <div className="ux-page ad-page">
      <PageHeader
        title="Xem video"
        description="Phát video có sẵn trên máy, có đoạn lặp, phụ đề và nhớ chỗ đang xem. Video không được tải lên đâu cả."
      />
      {!item ? (
        <FileDrop
          multiple
          accept="video/*,audio/*"
          icon={<BsFilm aria-hidden />}
          title="Thả video vào đây"
          hint="MP4, WebM, MOV. Chọn nhiều file để tạo danh sách phát."
          button="Chọn video"
          onFiles={add}
        />
      ) : (
        <div className="me-editor">
          <div
            className="ad-card me-player"
            role="group"
            aria-label="Trình phát"
            onKeyDown={onKeyDown}
          >
            <video
              key={item.id}
              ref={video}
              src={item.url}
              controls
              autoPlay
              playsInline
              onLoadedMetadata={(event) => {
                const player = event.currentTarget;
                player.playbackRate = speed;
                const place = placesStore.get()[item.key];
                if (!place || place > player.duration) return;
                player.currentTime = place;
                notify(`Xem tiếp từ ${showTime(place)}`, "success", {
                  label: "Từ đầu",
                  run: () => (player.currentTime = 0),
                });
              }}
              onTimeUpdate={(event) => {
                const player = event.currentTarget;
                if (
                  loop.from !== null &&
                  loop.to !== null &&
                  player.currentTime >= loop.to
                )
                  player.currentTime = loop.from;
              }}
              onPause={savePlace}
              onEnded={() => {
                savePlace();
                if (items[index + 1]) play(items[index + 1].id);
              }}
              onError={() =>
                notify("Trình duyệt không phát được file này", "danger")
              }
            >
              {caption && (
                <track
                  key={caption}
                  default
                  kind="subtitles"
                  label="Phụ đề"
                  srcLang="vi"
                  src={caption}
                />
              )}
            </video>
            <footer>
              <select
                className="ad-input"
                aria-label="Tốc độ"
                value={speed}
                onChange={(event) => changeSpeed(Number(event.target.value))}
              >
                {SPEEDS.map((value) => (
                  <option key={value} value={value}>
                    {value.toLocaleString("vi-VN")}x
                  </option>
                ))}
              </select>
              <Button icon={<BsRepeat aria-hidden />} onClick={mark}>
                {loop.from === null
                  ? "Lặp từ đây"
                  : loop.to === null
                    ? `Lặp ${showTime(loop.from)} tới đây`
                    : `Lặp ${showTime(loop.from)} - ${showTime(loop.to)}`}
              </Button>
              {loop.from !== null && (
                <Button variant="ghost" onClick={() => setLoop(NO_LOOP)}>
                  Bỏ lặp
                </Button>
              )}
              <Button onClick={() => captionInput.current?.click()}>
                Phụ đề
              </Button>
              <IconButton label="Chụp khung hình" onClick={capture}>
                <BsCamera />
              </IconButton>
              <IconButton label="Cửa sổ nhỏ" onClick={() => void shrink()}>
                <BsPip />
              </IconButton>
              <input
                ref={captionInput}
                type="file"
                hidden
                accept=".vtt,.srt"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  void loadCaption(file);
                }}
              />
            </footer>
            <details>
              <summary>Phím tắt</summary>
              <dl>
                {KEYS.map(({ keys, label }) => (
                  <div key={keys}>
                    <dt>{label}</dt>
                    <dd>
                      <kbd>{keys}</kbd>
                    </dd>
                  </div>
                ))}
              </dl>
            </details>
          </div>
          <aside className="ad-card me-tools">
            <h2>Danh sách phát</h2>
            <ol className="me-list">
              {items.map((entry, at) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    aria-current={entry.id === current || undefined}
                    onClick={() => play(entry.id)}
                  >
                    {entry.name}
                  </button>
                  <IconButton
                    label={`Đưa ${entry.name} lên`}
                    disabled={at === 0}
                    onClick={() => setItems(moveItem(items, at, -1))}
                  >
                    <BsArrowUp />
                  </IconButton>
                  <IconButton
                    label={`Đưa ${entry.name} xuống`}
                    disabled={at === items.length - 1}
                    onClick={() => setItems(moveItem(items, at, 1))}
                  >
                    <BsArrowDown />
                  </IconButton>
                  <IconButton
                    label={`Bỏ ${entry.name}`}
                    onClick={() => remove(entry)}
                  >
                    <BsXLg />
                  </IconButton>
                </li>
              ))}
            </ol>
            <FileDrop
              multiple
              accept="video/*,audio/*"
              title="Thêm video"
              hint="Thả vào đây hoặc chọn file."
              button="Chọn video"
              onFiles={add}
            />
          </aside>
        </div>
      )}
      <SoonShelf place="player" />
      {toast}
    </div>
  );
}
