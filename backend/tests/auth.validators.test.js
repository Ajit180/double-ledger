const { loginSchema, registerSchema } = require("../src/validators/auth.validators");

describe("authentication request validation", () => {
  test("normalizes registration name and email", () => {
    expect(
      registerSchema.parse({
        name: "  Ravi  ",
        email: "  RAVI@example.com ",
        password: "passphrase123",
      }),
    ).toEqual({
      name: "Ravi",
      email: "ravi@example.com",
      password: "passphrase123",
    });
  });

  test("rejects weak passwords and unexpected fields", () => {
    expect(
      registerSchema.safeParse({
        name: "Ravi",
        email: "ravi@example.com",
        password: "short",
        role: "ADMIN",
      }).success,
    ).toBe(false);
  });

  test("rejects malformed login emails", () => {
    expect(loginSchema.safeParse({ email: "not-an-email", password: "x" }).success).toBe(
      false,
    );
  });

  test("rejects passwords that exceed bcrypt's UTF-8 input limit", () => {
    expect(
      registerSchema.safeParse({
        name: "Ravi",
        email: "ravi@example.com",
        password: "é".repeat(37),
      }).success,
    ).toBe(false);
  });
});
