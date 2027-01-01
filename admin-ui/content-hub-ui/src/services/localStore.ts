import { useSyncExternalStore } from "react";

const PREFIX = "contenthub:";
const listeners = new Map<string, Set<() => void>>();
let owner = "";

export interface LocalStore<T> {
  get: () => T;
  /** Trả về false khi trình duyệt chặn hoặc hết chỗ lưu. */
  set: (next: T | ((current: T) => T)) => boolean;
  subscribe: (listener: () => void) => () => void;
}

const notify = (name: string) =>
  listeners.get(name)?.forEach((listener) => listener());

const notifyAll = () => listeners.forEach((_, name) => notify(name));

/** Dữ liệu riêng được tách theo tài khoản, người dùng chung máy không thấy của nhau. */
export const setStorageOwner = (userId: string) => {
  if (userId === owner) return;
  owner = userId;
  notifyAll();
};

if (typeof window !== "undefined")
  // Giữ các tab đang mở khớp nhau
  window.addEventListener("storage", ({ key }) => {
    if (key === null || key.startsWith(PREFIX)) notifyAll();
  });

/**
 * Dữ liệu chỉ nằm trên trình duyệt này, không gửi lên máy chủ.
 * `isValid` loại dữ liệu cũ hoặc hỏng để trang không bị lỗi.
 */
export const createLocalStore = <T>(
  name: string,
  initial: T,
  isValid: (value: unknown) => value is T,
  { perUser = false } = {},
): LocalStore<T> => {
  const readKey = () => PREFIX + (perUser ? `${owner}:` : "") + name;
  let raw: string | null | undefined;
  let value = initial;

  const get = () => {
    let next: string | null = null;
    try {
      next = localStorage.getItem(readKey());
    } catch {
      return value;
    }
    if (next === raw) return value;
    raw = next;
    try {
      const parsed: unknown = next === null ? initial : JSON.parse(next);
      value = isValid(parsed) ? parsed : initial;
    } catch {
      value = initial;
    }
    return value;
  };

  return {
    get,
    set: (next) => {
      const result =
        typeof next === "function" ? (next as (current: T) => T)(get()) : next;
      try {
        localStorage.setItem(readKey(), JSON.stringify(result));
      } catch {
        return false;
      }
      notify(name);
      return true;
    },
    subscribe: (listener) => {
      const group = listeners.get(name) ?? new Set();
      group.add(listener);
      listeners.set(name, group);
      return () => group.delete(listener);
    },
  };
};

export const useLocalStore = <T>(store: LocalStore<T>) =>
  useSyncExternalStore(store.subscribe, store.get);

export const isStringList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

/** Khóa của người đang dùng và các khóa chung, không đụng dữ liệu người khác trên cùng máy. */
const readMyKeys = () =>
  Object.keys(localStorage).filter((key) => {
    if (!key.startsWith(PREFIX)) return false;
    const parts = key.slice(PREFIX.length).split(":");
    return parts.length === 1 || parts[0] === owner;
  });

export const exportLocalData = () =>
  Object.fromEntries(
    readMyKeys().map((key) => {
      const text = localStorage.getItem(key) ?? "null";
      try {
        return [key, JSON.parse(text) as unknown];
      } catch {
        return [key, text];
      }
    }),
  );

export const clearLocalData = () => {
  readMyKeys().forEach((key) => localStorage.removeItem(key));
  notifyAll();
};
