import { AxiosError, AxiosHeaders, type AxiosResponse } from "axios";
import { expect, it } from "vitest";
import { explainError } from "./explainError";

const fail = (status: number, data: unknown = null) =>
  new AxiosError("x", "x", undefined, null, {
    status,
    data,
    statusText: "",
    headers: {},
    config: { headers: new AxiosHeaders() },
  } as AxiosResponse);

it("mỗi mã lỗi có câu riêng", () => {
  const texts = [401, 403, 404, 409, 422, 429, 500].map((status) =>
    explainError(fail(status), "khác"),
  );
  expect(new Set(texts).size).toBe(7);
  expect(texts).not.toContain("khác");
  expect(explainError(fail(400), "khác")).toBe("khác");
  expect(explainError(new Error("lỗi"), "khác")).toBe("khác");
});

it("dịch câu đã biết, không lộ chi tiết máy chủ", () => {
  const error = fail(500, { message: "Name already exists at Npgsql" });
  expect(explainError(error, "khác", { "already exists": "Trùng tên" })).toBe(
    "Trùng tên",
  );
  expect(explainError(error, "khác")).not.toContain("Npgsql");
});
