import { useState, useRef, useEffect } from "react";
import { BsCheck2, BsChevronDown, BsX } from "react-icons/bs";
import { tagApi, type TagList } from "../../../api/content/tag.api";
import "./PostTagUI.css";

interface Props {
  value: string[];
  onChange: (tags: string[]) => void;
}

export default function TagList({ value, onChange }: Props) {
  const [loading, setLoading] = useState(false);
  const [tags, setTags] = useState<TagList[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>(value || []);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Load tags
  useEffect(() => {
    const fetchTags = async () => {
      try {
        setLoading(true);
        const res = await tagApi.getDropdown();
        setTags(res.data);
      } catch (err) {
        console.error("Error loading tags:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchTags();
  }, []);

  // Sync với parent
  useEffect(() => {
    setSelectedTags(value || []);
  }, [value]);

  // Toggle tag
  const toggleTag = (id: string) => {
    const newTags = selectedTags.includes(id)
      ? selectedTags.filter((t) => t !== id)
      : [...selectedTags, id];

    setSelectedTags(newTags); // update local state
    onChange(newTags); // gọi ngoài (an toàn)
  };
  const getTagName = (id: string) => tags.find((t) => t.id === id)?.name;

  // Click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="tag-picker" ref={dropdownRef}>
      <strong id="tag-picker-label">Tags</strong>

      {selectedTags.length > 0 && !loading && (
        <ul className="tag-picker-chosen">
          {selectedTags.map((id) => (
            <li key={id}>
              #{getTagName(id)}
              <button
                type="button"
                aria-label={`Remove tag ${getTagName(id)}`}
                onClick={() => toggleTag(id)}
              >
                <BsX aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Input */}
      <button
        type="button"
        className="tag-picker-open"
        aria-expanded={dropdownOpen}
        onClick={() => setDropdownOpen(!dropdownOpen)}
      >
        {loading ? "Loading tags..." : "Choose tags"}
        <BsChevronDown aria-hidden="true" />
      </button>

      {/* Dropdown */}
      {dropdownOpen && !loading && (
        <ul className="tag-picker-menu" aria-labelledby="tag-picker-label">
          {tags.map((tag) => {
            const isSelected = selectedTags.includes(tag.id);
            return (
              <li key={tag.id}>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => toggleTag(tag.id)}
                >
                  #{tag.name}
                  {isSelected && <BsCheck2 aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
