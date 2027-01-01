import { describe, expect, it } from "vitest";
import {
  filterNotes,
  mergeNotes,
  newNote,
  readNotesFile,
  readTags,
} from "./noteStore";

const notes = [
  newNote({ id: "a", title: "Mua cà phê", updatedAt: "2026-01-01T00:00:00Z" }),
  newNote({
    id: "b",
    kind: "todo",
    tasks: [{ id: "1", text: "Gửi CV", done: false }],
    tags: ["việc"],
    updatedAt: "2026-01-03T00:00:00Z",
  }),
  newNote({ id: "c", pinned: true, updatedAt: "2025-01-01T00:00:00Z" }),
  newNote({ id: "d", archived: true }),
];
const ids = (
  kind: Parameters<typeof filterNotes>[1]["kind"],
  query = "",
  tag = "",
) => filterNotes(notes, { kind, query, tag }).map(({ id }) => id);

describe("ghi chú", () => {
  it("ghim lên đầu, mới sửa đứng trước", () =>
    expect(ids("all")).toEqual(["c", "b", "a"]));

  it("lọc theo loại, thẻ và chữ không dấu", () => {
    expect(ids("todo")).toEqual(["b"]);
    expect(ids("archived")).toEqual(["d"]);
    expect(ids("all", "ca phe")).toEqual(["a"]);
    expect(ids("all", "gui cv")).toEqual(["b"]);
    expect(ids("all", "", "việc")).toEqual(["b"]);
  });

  it("đọc thẻ", () =>
    expect(readTags("#React, react,  Học tập ,")).toEqual([
      "react",
      "học tập",
    ]));

  it("nhập file giữ bản mới hơn", () => {
    const newer = {
      ...notes[0],
      title: "Mới",
      updatedAt: "2026-02-01T00:00:00Z",
    };
    const older = {
      ...notes[1],
      title: "Cũ",
      updatedAt: "2020-01-01T00:00:00Z",
    };
    const merged = mergeNotes(notes, [newer, older]);
    expect(merged).toHaveLength(4);
    expect(merged[0].title).toBe("Mới");
    expect(merged[1].title).toBe("");
  });

  it("từ chối file sai", () => {
    expect(readNotesFile('[{"id":1}]')).toBeNull();
    expect(readNotesFile("x")).toBeNull();
    expect(readNotesFile(JSON.stringify(notes))).toHaveLength(4);
  });
});
