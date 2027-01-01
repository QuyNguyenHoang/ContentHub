import { beforeEach, describe, expect, it, vi } from "vitest";
import { createLocalStore, isStringList } from "./localStore";
import { MAX_RECENT, pushRecent, toggleItem } from "./shellStore";

const data = new Map<string, string>();

beforeEach(() => {
  data.clear();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  });
});

describe("createLocalStore", () => {
  it("lưu, đọc lại và báo cho nơi đang theo dõi", () => {
    const store = createLocalStore("a", [], isStringList);
    const listener = vi.fn();
    const stop = store.subscribe(listener);
    expect(store.set((list) => [...list, "x"])).toBe(true);
    expect(store.get()).toEqual(["x"]);
    expect(store.get()).toBe(store.get());
    expect(listener).toHaveBeenCalledTimes(1);
    stop();
    store.set([]);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("dữ liệu hỏng thì quay về mặc định", () => {
    const store = createLocalStore("b", ["mặc định"], isStringList);
    data.set("contenthub:b", "{hỏng");
    expect(store.get()).toEqual(["mặc định"]);
    data.set("contenthub:b", "[1]");
    expect(store.get()).toEqual(["mặc định"]);
  });

  it("báo false khi hết chỗ lưu", () => {
    const store = createLocalStore("c", [], isStringList);
    vi.stubGlobal("localStorage", {
      getItem: () => null,
      setItem: () => {
        throw new Error("quota");
      },
    });
    expect(store.set(["x"])).toBe(false);
  });
});

describe("danh sách của khung", () => {
  it("ghim rồi bỏ ghim", () => {
    expect(toggleItem(["a"], "b")).toEqual(["a", "b"]);
    expect(toggleItem(["a", "b"], "a")).toEqual(["b"]);
  });

  it("mục mới mở lên đầu, không lặp và có giới hạn", () => {
    expect(pushRecent(["a", "b"], "b")).toEqual(["b", "a"]);
    const many = Array.from({ length: 10 }, (_, index) => `${index}`);
    expect(pushRecent(many, "x")).toHaveLength(MAX_RECENT);
  });
});
