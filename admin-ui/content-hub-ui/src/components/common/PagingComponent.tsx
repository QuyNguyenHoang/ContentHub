import {
  BsChevronDoubleLeft,
  BsChevronDoubleRight,
  BsChevronLeft,
  BsChevronRight,
} from "react-icons/bs";

interface PagingProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const MAX_VISIBLE_PAGES = 5;

export default function Paging({
  currentPage,
  totalPages,
  onPageChange,
}: PagingProps) {
  if (totalPages <= 0) return null;

  const startPage = Math.max(
    1,
    currentPage - Math.floor(MAX_VISIBLE_PAGES / 2),
  );
  const endPage = Math.min(totalPages, startPage + MAX_VISIBLE_PAGES - 1);
  const pages = Array.from(
    { length: Math.max(0, endPage - startPage + 1) },
    (_, index) => startPage + index,
  );
  const isFirst = currentPage === 1;
  const isLast = currentPage >= totalPages;

  const step = (
    label: string,
    page: number,
    disabled: boolean,
    icon: React.ReactNode,
  ) => (
    <li>
      <button
        type="button"
        aria-label={label}
        title={label}
        disabled={disabled}
        onClick={() => onPageChange(page)}
      >
        {icon}
      </button>
    </li>
  );

  const number = (page: number) => (
    <li key={page}>
      <button
        type="button"
        aria-label={`Page ${page}`}
        aria-current={currentPage === page ? "page" : undefined}
        onClick={() => onPageChange(page)}
      >
        {page}
      </button>
    </li>
  );

  return (
    <nav className="ad-paging" aria-label="Pages">
      <label>
        Page
        <select
          className="ad-input"
          value={currentPage}
          onChange={(event) => onPageChange(Number(event.target.value))}
        >
          {Array.from({ length: totalPages }, (_, index) => (
            <option key={index} value={index + 1}>
              {index + 1}
            </option>
          ))}
        </select>
        of {totalPages}
      </label>

      <ul>
        {step("First page", 1, isFirst, <BsChevronDoubleLeft />)}
        {step(
          "Previous page",
          Math.max(currentPage - 1, 1),
          isFirst,
          <BsChevronLeft />,
        )}
        {startPage > 1 && number(1)}
        {startPage > 2 && (
          <li aria-hidden>
            <span>…</span>
          </li>
        )}
        {pages.map(number)}
        {endPage < totalPages - 1 && (
          <li aria-hidden>
            <span>…</span>
          </li>
        )}
        {endPage < totalPages && number(totalPages)}
        {step(
          "Next page",
          Math.min(currentPage + 1, totalPages),
          isLast,
          <BsChevronRight />,
        )}
        {step("Last page", totalPages, isLast, <BsChevronDoubleRight />)}
      </ul>
    </nav>
  );
}
