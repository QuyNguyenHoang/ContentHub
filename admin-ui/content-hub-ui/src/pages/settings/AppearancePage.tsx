import { useRef, useState } from "react";
import { BsBookmarkPlus, BsTrash } from "react-icons/bs";
import { useOutletContext } from "react-router-dom";
import Button, { IconButton } from "../../components/admin/Button";
import Field from "../../components/admin/Field";
import PageHeader from "../../components/admin/PageHeader";
import useToast from "../../components/common/useToast";
import {
  THEMES,
  type ThemeControl,
} from "../../components/layouts/user/themes";
import FilterTabs from "../../components/ui/FilterTabs";
import {
  ACCENTS,
  appearanceStore,
  backgroundStore,
  CORNERS,
  DEFAULT_LOOK,
  DENSITIES,
  FONTS,
  PATTERNS,
  readAppearanceFile,
  SIZES,
  type Appearance,
  type Look,
  type Schedule,
} from "../../features/appearance/appearanceStore";
import { contrast } from "../../features/appearance/color";
import { shrinkPhoto } from "../../features/appearance/shrinkPhoto";
import { downloadText } from "../../services/download";
import { useLocalStore } from "../../services/localStore";
import { sidebarStore } from "../../services/shellStore";
import SoonShelf from "../../components/ui/SoonShelf";
import "./Appearance.css";

const CHOICES = [
  { name: "font", label: "Kiểu chữ", options: FONTS },
  { name: "size", label: "Cỡ chữ", options: SIZES },
  { name: "corner", label: "Góc bo", options: CORNERS },
  { name: "density", label: "Độ thưa", options: DENSITIES },
  { name: "pattern", label: "Nền trang", options: PATTERNS },
] as const;

const SWITCHES = [
  {
    name: "lessMotion",
    label: "Giảm chuyển động",
    hint: "Tắt các hiệu ứng trượt và mờ dần.",
  },
  {
    name: "highContrast",
    label: "Tương phản cao",
    hint: "Chữ phụ và đường kẻ đậm hơn.",
  },
] as const;

const MENUS = [
  { value: "full", label: "Đầy đủ" },
  { value: "icons", label: "Chỉ biểu tượng" },
] as const;

export default function AppearancePage() {
  const { theme, onTheme } = useOutletContext<ThemeControl>();
  const data = useLocalStore(appearanceStore);
  const collapsed = useLocalStore(sidebarStore);
  const [name, setName] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const photo = useLocalStore(backgroundStore);
  const { notify, toast } = useToast();
  const { look, schedule, presets } = data;

  const save = (part: Partial<Appearance>) => {
    const saved = appearanceStore.set((current) => ({ ...current, ...part }));
    if (!saved) notify("Trình duyệt không cho lưu", "danger");
    return saved;
  };
  const change = (part: Partial<Look>) => save({ look: { ...look, ...part } });
  const setSchedule = (part: Partial<Schedule>) =>
    save({ schedule: { ...schedule, ...part } });
  const undoable = (message: string, part: Partial<Appearance>) => {
    if (save(part))
      notify(message, "success", {
        label: "Hoàn tác",
        run: () => save(data),
      });
  };

  const addPreset = () => {
    const title = name.trim();
    if (!title) return;
    save({
      presets: [
        ...presets.filter((preset) => preset.name !== title),
        { name: title, look },
      ],
    });
    setName("");
    notify(`Đã lưu cấu hình "${title}"`);
  };

  const importFile = async (file: File | undefined) => {
    if (!file) return;
    const next =
      file.size < 200_000 ? readAppearanceFile(await file.text()) : null;
    if (!next)
      return notify("File này không phải cấu hình giao diện", "danger");
    undoable("Đã nhập cấu hình", next);
  };

  const pickPhoto = async (file: File | undefined) => {
    if (!file) return;
    try {
      if (!backgroundStore.set(await shrinkPhoto(file)))
        return notify("Ảnh quá nặng, trình duyệt không lưu được", "danger");
      change({ pattern: "photo" });
    } catch {
      notify("Không đọc được ảnh này", "danger");
    }
  };

  // Màu có sẵn đã được chọn kỹ, chỉ nhắc khi người dùng tự chọn
  const light =
    !Object.hasOwn(ACCENTS, look.accent) &&
    contrast(look.accent, "#ffffff") < 4.5;

  return (
    <div className="ux-page ad-page">
      <PageHeader
        title="Tùy chỉnh giao diện"
        description="Thay đổi có hiệu lực ngay trên cả trang và được nhớ trên trình duyệt này."
      >
        <Button onClick={() => fileInput.current?.click()}>Nhập</Button>
        <Button
          onClick={() =>
            downloadText(
              "giao-dien-contenthub.json",
              JSON.stringify(data, null, 2),
              "application/json",
            )
          }
        >
          Xuất
        </Button>
        <Button
          onClick={() =>
            undoable("Đã về giao diện mặc định", { look: DEFAULT_LOOK })
          }
        >
          Về mặc định
        </Button>
      </PageHeader>

      <div className="ap-page">
        <section className="ad-card">
          <h2>Nền sáng, tối</h2>
          <FilterTabs
            label="Nền"
            options={THEMES.map(({ value, label }) => ({ value, label }))}
            value={schedule.on ? "" : theme}
            onChange={onTheme}
          />
          <label className="ap-switch">
            <input
              type="checkbox"
              role="switch"
              checked={schedule.on}
              onChange={(event) => setSchedule({ on: event.target.checked })}
            />
            <span>
              Tự đổi theo giờ
              <small>Chọn nền bằng tay thì lịch này tự tắt.</small>
            </span>
          </label>
          {schedule.on && (
            <div className="ap-times">
              {(["from", "to"] as const).map((key) => (
                <Field
                  key={key}
                  label={key === "from" ? "Tối từ" : "Sáng lại lúc"}
                >
                  {(id) => (
                    <input
                      id={id}
                      type="time"
                      required
                      className="ad-input"
                      value={schedule[key]}
                      onChange={(event) => {
                        if (event.target.value)
                          setSchedule({ [key]: event.target.value });
                      }}
                    />
                  )}
                </Field>
              ))}
            </div>
          )}
        </section>

        <section className="ad-card">
          <h2>Màu nhấn</h2>
          <div className="ap-colors" role="group" aria-label="Màu nhấn">
            {Object.entries(ACCENTS).map(([color, label]) => (
              <button
                key={color}
                type="button"
                style={{ background: color }}
                title={label}
                aria-label={label}
                aria-pressed={look.accent === color}
                onClick={() => change({ accent: color })}
              />
            ))}
          </div>
          <label className="ap-custom">
            <input
              type="color"
              value={look.accent}
              onChange={(event) => change({ accent: event.target.value })}
            />
            Tự chọn màu
          </label>
          {light && (
            <p role="status" className="ap-note">
              Màu này hơi nhạt, chữ trắng đặt lên sẽ khó đọc. Nút và chữ tự dùng
              bản đậm hơn của nó.
            </p>
          )}
        </section>

        <section className="ad-card">
          <h2>Chữ và bố cục</h2>
          {CHOICES.map(({ name: key, label, options }) => (
            <div key={key} className="ap-choice">
              <span>{label}</span>
              <FilterTabs
                label={label}
                options={Object.entries(options).map(([value, option]) => ({
                  value,
                  label: option.label,
                }))}
                value={look[key]}
                onChange={(value) => {
                  // Chưa có ảnh thì hỏi ảnh trước, chọn xong mới đổi nền
                  if (value === "photo" && !photo) photoInput.current?.click();
                  else change({ [key]: value });
                }}
              />
            </div>
          ))}
          {photo && (
            <div className="ap-choice">
              <span>Ảnh nền</span>
              <div className="ad-actions">
                <Button onClick={() => photoInput.current?.click()}>
                  Đổi ảnh
                </Button>
                <Button
                  onClick={() => {
                    backgroundStore.set("");
                    if (look.pattern === "photo") change({ pattern: "none" });
                  }}
                >
                  Bỏ ảnh
                </Button>
              </div>
            </div>
          )}
          <div className="ap-choice ap-wide">
            <span>Menu trái</span>
            <FilterTabs
              label="Menu trái"
              options={[...MENUS]}
              value={collapsed ? "icons" : "full"}
              onChange={(value) => sidebarStore.set(value === "icons")}
            />
          </div>
        </section>

        <section className="ad-card">
          <h2>Dễ nhìn hơn</h2>
          {SWITCHES.map(({ name: key, label, hint }) => (
            <label key={key} className="ap-switch">
              <input
                type="checkbox"
                role="switch"
                checked={look[key]}
                onChange={(event) => change({ [key]: event.target.checked })}
              />
              <span>
                {label}
                <small>{hint}</small>
              </span>
            </label>
          ))}
        </section>

        <section className="ad-card">
          <h2>Cấu hình đã lưu</h2>
          {presets.length === 0 && (
            <p>Lưu lại lựa chọn hiện tại để đổi qua lại nhanh.</p>
          )}
          <ul className="ap-presets">
            {presets.map((preset) => (
              <li key={preset.name}>
                <i style={{ background: preset.look.accent }} aria-hidden />
                <span>{preset.name}</span>
                <Button
                  onClick={() =>
                    undoable(`Đang dùng "${preset.name}"`, {
                      look: preset.look,
                    })
                  }
                >
                  Dùng
                </Button>
                <IconButton
                  label={`Xóa ${preset.name}`}
                  tone="danger"
                  onClick={() =>
                    undoable("Đã xóa cấu hình", {
                      presets: presets.filter((item) => item !== preset),
                    })
                  }
                >
                  <BsTrash />
                </IconButton>
              </li>
            ))}
          </ul>
          <form
            className="ap-save"
            onSubmit={(event) => {
              event.preventDefault();
              addPreset();
            }}
          >
            <input
              className="ad-input"
              aria-label="Tên cấu hình"
              placeholder="Tên, ví dụ: Ban đêm"
              maxLength={40}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <Button
              type="submit"
              icon={<BsBookmarkPlus aria-hidden />}
              disabled={!name.trim()}
            >
              Lưu
            </Button>
          </form>
        </section>
      </div>
      <SoonShelf place="appearance" />
      <input
        ref={fileInput}
        type="file"
        hidden
        accept="application/json,.json"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          void importFile(file);
        }}
      />
      <input
        ref={photoInput}
        type="file"
        hidden
        accept="image/jpeg,image/png,image/webp"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          void pickPhoto(file);
        }}
      />
      {toast}
    </div>
  );
}
