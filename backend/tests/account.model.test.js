const Account = require("../src/models/account.model");

describe("Account balance validation", () => {
  test("permits a negative balance only for the SYSTEM account", async () => {
    await expect(
      new Account({ type: "SYSTEM", balance: -100 }).validate(),
    ).resolves.toBeUndefined();
    await expect(
      new Account({ type: "USER", balance: -100 }).validate(),
    ).rejects.toHaveProperty("errors.balance");
  });

  test("requires integer paise amounts", async () => {
    await expect(
      new Account({ type: "USER", balance: 12.5 }).validate(),
    ).rejects.toHaveProperty("errors.balance");
  });
});
