import { describe, test, expect } from "vitest";
import {
  isValidPatientId,
  isValidDate,
  isValidAge,
  isValidSex,
  isValidName,
} from "./regex.js";

describe("patient ID", () => {
  test.each(["PAT-0001-AB", "PAT-9999-ZZ", "PAT-1234-QX"])(
    "accepts %s",
    (id) => {
      expect(isValidPatientId(id)).toBe(true);
    },
  );

  test.each([
    "PAT-123-AB", // too few digits
    "PAT-12345-AB", // too many digits
    "PAT-1234-A", // one letter
    "PAT-1234-ABC", // three letters
    "PAT-1234-ab", // lowercase
    "pat-1234-AB", // lowercase prefix
    "PAT1234AB", // missing hyphens
    " PAT-1234-AB", // leading space
    "PAT-1234-AB\n", // trailing newline
    "",
  ])("rejects %j", (id) => {
    expect(isValidPatientId(id)).toBe(false);
  });

  test("rejects non-strings", () => {
    expect(isValidPatientId(null)).toBe(false);
    expect(isValidPatientId(undefined)).toBe(false);
    expect(isValidPatientId(1234)).toBe(false);
  });
});

describe("date", () => {
  test.each(["2026-11-14", "2026-01-01", "2026-12-31"])("accepts %s", (d) => {
    expect(isValidDate(d)).toBe(true);
  });

  test.each([
    "2026-13-01",
    "2026-00-10",
    "2026-11-32",
    "14-11-2026",
    "2026/11/14",
    "",
  ])("rejects %j", (d) => {
    expect(isValidDate(d)).toBe(false);
  });
});

describe("age", () => {
  test.each([0, 7, 45, 99, 130, "64"])("accepts %s", (a) => {
    expect(isValidAge(a)).toBe(true);
  });

  test.each([-1, 131, 200, "007", "abc", "", 4.5])("rejects %j", (a) => {
    expect(isValidAge(a)).toBe(false);
  });
});

describe("sex", () => {
  test("accepts M and F", () => {
    expect(isValidSex("M")).toBe(true);
    expect(isValidSex("F")).toBe(true);
  });

  test("rejects everything else", () => {
    expect(isValidSex("m")).toBe(false);
    expect(isValidSex("X")).toBe(false);
    expect(isValidSex("")).toBe(false);
  });
});

describe("name", () => {
  test.each(["Maria", "Juan dela Cruz", "O'Brien", "Anne-Marie"])(
    "accepts %s",
    (n) => {
      expect(isValidName(n)).toBe(true);
    },
  );

  test.each(["", "R2D2", "John  Smith", "-John", "John-", "123"])(
    "rejects %j",
    (n) => {
      expect(isValidName(n)).toBe(false);
    },
  );
});
