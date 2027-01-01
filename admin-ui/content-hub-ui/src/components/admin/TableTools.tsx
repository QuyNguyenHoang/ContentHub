import { BsDownload, BsLayoutThreeColumns } from "react-icons/bs";
import HeaderMenu from "../layouts/store/header/HeaderMenu";
import { toCsv } from "../../services/csv";
import { downloadText } from "../../services/download";
import Button from "./Button";
import type { Column } from "./DataTable";

interface Props<T> {
  label: string;
  columns: Column<T>[];
  hidden: string[];
  onToggle: (key: string) => void;
  onReset: () => void;
  rows: T[];
  /** Có dòng đang chọn thì chỉ xuất những dòng đó. */
  picked: T[];
}

/** Chọn cột muốn xem và xuất các dòng đang hiện ra file CSV. */
export default function TableTools<T>({
  label,
  columns,
  hidden,
  onToggle,
  onReset,
  rows,
  picked,
}: Props<T>) {
  const exported = picked.length > 0 ? picked : rows;

  const download = () => {
    const shown = columns.filter(
      (column) => column.values && !hidden.includes(column.key),
    );
    const names = shown.map((column) => Object.keys(column.values!(rows[0])));
    downloadText(
      `${label.toLowerCase()}.csv`,
      toCsv([
        names.flat(),
        ...exported.map((row) =>
          shown.flatMap((column) => Object.values(column.values!(row))),
        ),
      ]),
      "text/csv;charset=utf-8",
    );
  };

  return (
    <div className="ad-table-tools">
      <HeaderMenu
        label="Choose columns"
        buttonClass="ad-btn is-ghost"
        button={
          <>
            <BsLayoutThreeColumns aria-hidden /> Columns
          </>
        }
      >
        {() => (
          <>
            {columns
              .filter(({ key, primary }) => !primary && key !== "actions")
              .map(({ key, header }) => (
                <label key={key}>
                  <input
                    type="checkbox"
                    checked={!hidden.includes(key)}
                    onChange={() => onToggle(key)}
                  />
                  {header}
                </label>
              ))}
            <button type="button" onClick={onReset}>
              Reset columns
            </button>
          </>
        )}
      </HeaderMenu>
      <Button
        variant="ghost"
        icon={<BsDownload aria-hidden />}
        title="Download these rows as a CSV file"
        onClick={download}
      >
        {picked.length > 0
          ? `Export ${picked.length} selected`
          : "Export this page"}
      </Button>
    </div>
  );
}
