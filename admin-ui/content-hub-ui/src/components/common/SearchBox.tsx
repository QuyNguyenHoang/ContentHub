import { BsSearch } from "react-icons/bs";
import Button from "../admin/Button";

interface SearchBoxProps {
  placeholder?: string;
  keyword: string;
  onChangeKeyword: (value: string) => void;
  loadData: () => void;
}

export default function SearchBox({
  placeholder = "Search...",
  keyword,
  onChangeKeyword,
  loadData,
}: SearchBoxProps) {
  return (
    <form
      className="ad-search"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        loadData();
      }}
    >
      <label>
        <span className="ad-sr">{placeholder}</span>
        <BsSearch aria-hidden />
        <input
          type="search"
          className="ad-input"
          placeholder={placeholder}
          value={keyword}
          onChange={(event) => onChangeKeyword(event.target.value)}
        />
      </label>
      <Button type="submit">Search</Button>
    </form>
  );
}
