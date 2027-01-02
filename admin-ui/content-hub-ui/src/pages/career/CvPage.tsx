import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  BsDownload,
  BsFileEarmarkPerson,
  BsPrinter,
  BsThreeDots,
} from "react-icons/bs";
import { useSearchParams } from "react-router-dom";
import { portfolioApi } from "../../api/content/portfolio.api";
import Button from "../../components/admin/Button";
import Field from "../../components/admin/Field";
import PageHeader from "../../components/admin/PageHeader";
import useToast from "../../components/common/useToast";
import HeaderMenu from "../../components/layouts/store/header/HeaderMenu";
import EmptyState from "../../components/ui/EmptyState";
import FilterTabs from "../../components/ui/FilterTabs";
import CvPaper from "../../features/cv/CvPaper";
import CvPreview from "../../features/cv/CvPreview";
import CvSections from "../../features/cv/CvSections";
import {
  COLORS,
  cvStore,
  FONTS,
  fromPortfolio,
  newCv,
  PERSON,
  readCvFile,
  TEMPLATES,
  toVcard,
  type Cv,
  type Person,
} from "../../features/cv/cvStore";
import { matchKeywords } from "../../features/cv/keywords";
import QrDialog from "../../features/share/QrDialog";
import { downloadText } from "../../services/download";
import { explainError } from "../../services/explainError";
import { useLocalStore } from "../../services/localStore";
import SoonShelf from "../../components/ui/SoonShelf";
import "../media/Media.css";
import "./Career.css";

const TABS = [
  { value: "content", label: "Nội dung" },
  { value: "look", label: "Giao diện" },
  { value: "match", label: "So với tin tuyển dụng" },
] as const;

const LANGS = [
  { value: "vi", label: "Tiếng Việt" },
  { value: "en", label: "Tiếng Anh" },
] as const;

const safeName = (name: string) =>
  name.replace(/[\\/:*?"<>|]+/g, " ").trim() || "CV";

export default function CvPage() {
  const cvs = useLocalStore(cvStore);
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = useState<(typeof TABS)[number]["value"]>("content");
  const [loading, setLoading] = useState(false);
  const [job, setJob] = useState("");
  const [showQr, setShowQr] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const { notify, toast } = useToast();

  const cv = cvs.find(({ id }) => id === params.get("v")) ?? cvs[0];
  const select = (id: string) => setParams({ v: id }, { replace: true });

  const save = (next: Parameters<typeof cvStore.set>[0]) => {
    const saved = cvStore.set(next);
    if (!saved)
      notify("Trình duyệt hết chỗ lưu, thay đổi chưa được giữ", "danger");
    return saved;
  };

  const add = (next: Cv) => {
    if (save((list) => [...list, next])) select(next.id);
  };

  const change = (part: Partial<Cv>) =>
    save((list) =>
      list.map((item) =>
        item.id === cv.id
          ? { ...item, ...part, updatedAt: new Date().toISOString() }
          : item,
      ),
    );

  const addFromPortfolio = async () => {
    setLoading(true);
    try {
      const { data } = await portfolioApi.get();
      add(fromPortfolio(data, data.headline || "CV của tôi"));
      notify("Đã lấy thông tin từ hồ sơ nghề nghiệp");
    } catch (error) {
      notify(explainError(error, "Chưa lấy được hồ sơ nghề nghiệp"), "danger");
    } finally {
      setLoading(false);
    }
  };

  const importFile = async (file: File | undefined) => {
    if (!file) return;
    const next = file.size < 1024 * 1024 ? readCvFile(await file.text()) : null;
    if (!next)
      return notify("File này không phải CV xuất từ ContentHub", "danger");
    add(next);
    notify(`Đã nhập "${next.name}"`);
  };

  const remove = () => {
    const before = cvs;
    save(cvs.filter(({ id }) => id !== cv.id));
    notify(`Đã xóa "${cv.name}"`, "success", {
      label: "Hoàn tác",
      run: () => {
        save(before);
        select(cv.id);
      },
    });
  };

  const fileField = (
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
  );

  if (!cv)
    return (
      <div className="ux-page ad-page">
        <PageHeader
          title="Tạo CV theo mẫu"
          description="Chọn mẫu, xem trước khổ A4 rồi in hoặc lưu thành PDF."
        />
        <section className="ad-card">
          <EmptyState
            icon={<BsFileEarmarkPerson aria-hidden />}
            title="Bạn chưa có CV nào"
            hint="Lấy sẵn thông tin từ hồ sơ nghề nghiệp, sau đó chỉnh riêng cho từng nơi ứng tuyển."
          >
            <div className="me-row">
              <Button
                variant="primary"
                loading={loading}
                onClick={() => void addFromPortfolio()}
              >
                Tạo từ hồ sơ
              </Button>
              <Button onClick={() => add(newCv("CV của tôi"))}>
                Bắt đầu trống
              </Button>
              <Button onClick={() => fileInput.current?.click()}>
                Nhập file JSON
              </Button>
            </div>
          </EmptyState>
        </section>
        <SoonShelf place="cv" />
        {fileField}
        {toast}
      </div>
    );

  const match = tab === "match" && job.trim() ? matchKeywords(job, cv) : null;
  const total = match ? match.found.length + match.missing.length : 0;

  return (
    <div className="ux-page ad-page">
      <PageHeader
        title="Tạo CV theo mẫu"
        description="Tự lưu trên trình duyệt này. Xuất file JSON để mang sang máy khác."
      >
        <Button
          variant="primary"
          icon={<BsPrinter aria-hidden />}
          onClick={() => window.print()}
        >
          In hoặc lưu PDF
        </Button>
      </PageHeader>

      <div className="cb-bar">
        <select
          className="ad-input"
          aria-label="Bản CV đang sửa"
          value={cv.id}
          onChange={(event) => select(event.target.value)}
        >
          {cvs.map(({ id, name }) => (
            <option key={id} value={id}>
              {name || "Chưa đặt tên"}
            </option>
          ))}
        </select>
        <Button
          onClick={() =>
            add({
              ...structuredClone(cv),
              id: crypto.randomUUID(),
              name: `${cv.name} (bản sao)`,
            })
          }
        >
          Nhân bản
        </Button>
        <HeaderMenu
          label="Việc khác với CV"
          buttonClass="ad-btn"
          button={<BsThreeDots aria-hidden />}
        >
          {(close) => {
            const actions: [string, () => void][] = [
              ["Bản mới từ hồ sơ", () => void addFromPortfolio()],
              ["Bản mới để trống", () => add(newCv("CV mới"))],
              ["Nhập file JSON", () => fileInput.current?.click()],
              [
                "Xuất file JSON",
                () =>
                  downloadText(
                    `${safeName(cv.name)}.json`,
                    JSON.stringify(cv, null, 2),
                    "application/json",
                  ),
              ],
              ["Xóa bản này", remove],
            ];
            return actions.map(([label, run]) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  close();
                  run();
                }}
              >
                {label}
              </button>
            ));
          }}
        </HeaderMenu>
      </div>

      <div className="cb-layout">
        <div className="ad-card me-tools">
          <FilterTabs
            label="Phần đang sửa"
            options={[...TABS]}
            value={tab}
            onChange={setTab}
          />

          {tab === "content" && (
            <>
              <Field
                label="Tên bản CV"
                hint="Chỉ để bạn phân biệt, không in ra."
              >
                {(id) => (
                  <input
                    id={id}
                    className="ad-input"
                    value={cv.name}
                    onChange={(event) => change({ name: event.target.value })}
                  />
                )}
              </Field>
              <div className="cb-person">
                {(Object.keys(PERSON) as (keyof Person)[]).map((name) => (
                  <Field key={name} label={PERSON[name]}>
                    {(id) => (
                      <input
                        id={id}
                        className="ad-input"
                        value={cv.person[name]}
                        onChange={(event) =>
                          change({
                            person: {
                              ...cv.person,
                              [name]: event.target.value,
                            },
                          })
                        }
                      />
                    )}
                  </Field>
                ))}
              </div>
              <CvSections
                key={cv.id}
                cv={cv}
                onChange={change}
                onRemoved={(run) =>
                  notify("Đã xóa một mục", "success", {
                    label: "Hoàn tác",
                    run,
                  })
                }
              />
              <div className="me-row">
                <Button
                  icon={<BsDownload aria-hidden />}
                  disabled={!cv.person.fullName.trim()}
                  onClick={() =>
                    downloadText(
                      `${safeName(cv.person.fullName)}.vcf`,
                      toVcard(cv.person),
                      "text/vcard",
                    )
                  }
                >
                  Tải danh thiếp
                </Button>
                <Button
                  disabled={!cv.person.fullName.trim()}
                  onClick={() => setShowQr(true)}
                >
                  Mã QR danh thiếp
                </Button>
              </div>
            </>
          )}

          {tab === "look" && (
            <>
              <div className="cb-choice">
                <h2>Mẫu</h2>
                <FilterTabs
                  label="Mẫu"
                  options={Object.entries(TEMPLATES).map(([value, label]) => ({
                    value,
                    label,
                  }))}
                  value={cv.template}
                  onChange={(template) =>
                    change({ template: template as Cv["template"] })
                  }
                />
              </div>
              <div className="cb-choice">
                <h2>Màu</h2>
                <div className="me-row" role="group" aria-label="Màu">
                  {Object.entries(COLORS).map(([color, label]) => (
                    <button
                      key={color}
                      type="button"
                      className="cb-color"
                      style={{ background: color }}
                      title={label}
                      aria-label={label}
                      aria-pressed={cv.color === color}
                      onClick={() => change({ color })}
                    />
                  ))}
                </div>
              </div>
              <div className="cb-choice">
                <h2>Kiểu chữ</h2>
                <FilterTabs
                  label="Kiểu chữ"
                  options={Object.entries(FONTS).map(([value, { label }]) => ({
                    value,
                    label,
                  }))}
                  value={cv.font}
                  onChange={(font) => change({ font: font as Cv["font"] })}
                />
              </div>
              <div className="cb-choice">
                <h2>Ngôn ngữ của tiêu đề</h2>
                <FilterTabs
                  label="Ngôn ngữ của tiêu đề"
                  options={[...LANGS]}
                  value={cv.lang}
                  onChange={(lang) => change({ lang })}
                />
                <p>Nội dung bạn viết không tự dịch.</p>
              </div>
            </>
          )}

          {tab === "match" && (
            <>
              <Field
                label="Mô tả công việc"
                hint="Dán tin tuyển dụng vào đây. Chữ bạn dán không được lưu hay gửi đi."
              >
                {(id) => (
                  <textarea
                    id={id}
                    className="ad-input"
                    rows={9}
                    value={job}
                    onChange={(event) => setJob(event.target.value)}
                  />
                )}
              </Field>
              {match && total === 0 && (
                <p>Không thấy từ khóa kỹ thuật nào trong đoạn này.</p>
              )}
              {match && total > 0 && (
                <div role="status" className="cb-match">
                  <strong>
                    CV có {match.found.length} trên {total} từ khóa
                  </strong>
                  {match.missing.length > 0 && (
                    <>
                      <h3>Chưa có trong CV</h3>
                      <ul>
                        {match.missing.map((word) => (
                          <li key={word}>{word}</li>
                        ))}
                      </ul>
                      <p>Chỉ thêm những gì bạn thật sự biết.</p>
                    </>
                  )}
                  {match.found.length > 0 && (
                    <>
                      <h3>Đã có</h3>
                      <ul className="is-found">
                        {match.found.map((word) => (
                          <li key={word}>{word}</li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </div>
        <CvPreview cv={cv} />
      </div>

      <SoonShelf place="cv" />
      {createPortal(
        <div className="cv-print">
          <CvPaper cv={cv} />
        </div>,
        document.body,
      )}
      {showQr && (
        <QrDialog
          title="Mã QR danh thiếp"
          text={toVcard(cv.person)}
          hint="Quét bằng điện thoại để lưu vào danh bạ."
          fileName="danh-thiep"
          onClose={() => setShowQr(false)}
        />
      )}
      {fileField}
      {toast}
    </div>
  );
}
