import { describe, expect, it } from "vitest";
import {
  EMPTY_FORM,
  isEmptyForm,
  mergeDrafts,
  readMissing,
  readPublishMissing,
  type LocalDraft,
} from "./draft";

const form = { ...EMPTY_FORM, name: "Bài", content: "<p>Chữ</p>" };
const local = (part: Partial<LocalDraft> = {}): LocalDraft => ({
  postId: "1",
  form: { ...form, tags: ["t"], coverImageId: "c", coverImageUrl: "u" },
  savedAt: "2027-01-01T00:00:00Z",
  synced: true,
  ...part,
});

describe("điều kiện gửi bài", () => {
  it("kể đúng phần còn thiếu", () => {
    expect(readMissing(EMPTY_FORM).map(({ key }) => key)).toEqual([
      "name",
      "cover",
      "tags",
    ]);
    expect(readMissing(local().form)).toEqual([]);
  });

  it("đoạn trống không tính là nội dung, ảnh thì có", () => {
    const ready = local().form;
    expect(
      readPublishMissing({ ...ready, content: "<p></p>" }).map(
        ({ key }) => key,
      ),
    ).toEqual(["content"]);
    expect(readPublishMissing({ ...ready, content: '<img src="a">' })).toEqual(
      [],
    );
    expect(isEmptyForm({ ...EMPTY_FORM, content: "<p> </p>" })).toBe(true);
  });
});

describe("ghép bản nháp", () => {
  it("lấy ảnh bìa và thẻ từ bản trên máy khi cùng bài", () => {
    const merged = mergeDrafts({ id: "1", form }, local());
    expect(merged.form).toMatchObject({ coverImageId: "c", tags: ["t"] });
    expect(merged.restore).toBeNull();
  });

  it("không lấy của bài khác", () =>
    expect(mergeDrafts({ id: "2", form }, local()).form.coverImageId).toBe(""));

  it("bản chưa gửi được thì mời khôi phục", () => {
    const unsent = local({ synced: false, postId: null });
    expect(mergeDrafts(null, unsent)).toEqual({
      postId: null,
      form: EMPTY_FORM,
      restore: unsent,
    });
    expect(
      mergeDrafts(null, local({ synced: false, form: EMPTY_FORM })).restore,
    ).toBeNull();
  });
});
