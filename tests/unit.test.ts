import assert from "node:assert/strict";
import { test } from "node:test";
import { formatPaise, paiseToInput, parseRupees } from "../lib/money.ts";
import { checkEmail, checkPhone, isSlug, parseEnquiry } from "../lib/validations.ts";

test("rupees convert to exact paise", () => {
  assert.equal(parseRupees("10000"), 1_000_000);
  assert.equal(parseRupees("4000.5"), 400_050);
  assert.equal(parseRupees("0.07"), 7);
  assert.equal(parseRupees("1.10"), 110);
  assert.equal(parseRupees("10000000"), 1_000_000_000);
});

test("bad amounts are refused", () => {
  for (const value of ["", "-1", "1.234", "1,000", "1e5", "abc", "10000000.01", "99999999", " . "]) {
    assert.equal(parseRupees(value), null, value);
  }
});

test("money displays in Indian format", () => {
  assert.equal(formatPaise(1_000_000 - 400_000), "₹6,000");
  assert.equal(formatPaise(10_000_000), "₹1,00,000");
  assert.equal(paiseToInput(400_050), "4000.50");
  assert.equal(paiseToInput(null), "");
});

test("demo mode accepts only fictional contact details", () => {
  assert.equal(checkEmail("a@example.invalid", true), null);
  assert.ok(checkEmail("a@gmail.com", true));
  assert.equal(checkEmail("a@gmail.com", false), null);
  assert.equal(checkPhone("0000000012", true), null);
  assert.ok(checkPhone("9876543210", true));
  assert.equal(checkPhone("+919876543210", false), null);
});

test("web names follow the database rule", () => {
  assert.ok(isSlug("quantity-surveying"));
  for (const value of ["", "Bad", "a--b", "-a", "a b"]) assert.equal(isSlug(value), false, value);
});

const valid = {
  full_name: "Demo Person",
  email: "Demo@Example.invalid",
  phone: "0000000033",
  interest: "general",
  message: "Hello",
};

test("enquiries are cleaned and validated", () => {
  const result = parseEnquiry(valid, true);
  assert.ok("data" in result);
  assert.equal(result.data.email, "demo@example.invalid");
  assert.equal(result.data.course_id, null);
});

test("invalid enquiries report each field", () => {
  for (const [change, field] of [
    [{ interest: "constructor" }, "interest"],
    [{ interest: "course" }, "interest"],
    [{ interest: "service", item_id: "nope" }, "interest"],
    [{ message: "x".repeat(2001) }, "message"],
    [{ full_name: 5 }, "full_name"],
  ] as const) {
    const result = parseEnquiry({ ...valid, ...change }, true);
    assert.ok("errors" in result && result.errors[field], field);
  }
  assert.ok("errors" in parseEnquiry(null, true));
});
