import { describe, expect, it } from "vitest";
import {
  isFirstStep,
  measurePassword,
  validateRegister,
} from "./registerRules";

const form = {
  firstName: "An",
  lastName: "Nguyễn",
  userName: "an_nguyen",
  email: "an@example.com",
  password: "Abc@1234",
  confirmPassword: "Abc@1234",
  dob: null,
};

describe("đăng ký", () => {
  it("dữ liệu đúng thì không báo lỗi", () => {
    expect(validateRegister(form)).toEqual({});
  });

  it("báo lỗi theo từng ô và từng bước", () => {
    const errors = validateRegister({
      ...form,
      email: "sai",
      userName: "có dấu",
      confirmPassword: "khác",
    });
    expect(Object.keys(errors).sort()).toEqual([
      "confirmPassword",
      "email",
      "userName",
    ]);
    expect(Object.keys(errors).filter(isFirstStep)).toEqual(["email"]);
  });

  it("đo độ mạnh mật khẩu", () => {
    expect(measurePassword("")).toBe(0);
    expect(measurePassword("dai-nhung-thieu-chu-hoa")).toBe(0);
    expect(measurePassword("Aa1!Aa1!Aa1!Aa1!")).toBe(0);
    expect(measurePassword("Abc@1234")).toBe(1);
    expect(measurePassword("Abc@123456")).toBe(2);
    expect(measurePassword("Abc@1234567890")).toBe(3);
  });
});
