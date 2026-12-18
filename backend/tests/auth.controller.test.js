process.env.DATABASE_URL = "postgresql://postgres:postgres@127.0.0.1:5432/wallet_test";
process.env.JWT_ACCESS_SECRET = "a".repeat(32);
process.env.JWT_REFRESH_SECRET = "b".repeat(32);

jest.mock("bcrypt", () => ({ hash: jest.fn().mockResolvedValue("hashed-password") }));
jest.mock("../lib/prisma", () => ({
  $transaction: jest.fn(),
  account: { create: jest.fn() },
  user: {
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
  },
}));

const prisma = require("../lib/prisma");
const { register } = require("../controllers/auth.controller");

describe("authentication controller", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("creates the user and wallet account in one transaction", async () => {
    const user = {
      id: "77a0e38e-0ed2-49e1-9b26-13e4e93a52be",
      name: "Ravi",
      email: "ravi@example.com",
      role: "USER",
      passwordHash: "hashed-password",
    };
    prisma.user.create = jest.fn().mockResolvedValue(user);
    prisma.account.create = jest.fn().mockResolvedValue({});
    prisma.$transaction.mockImplementation((callback) => callback(prisma));
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await register(
      { body: { name: user.name, email: user.email, password: "passphrase123" } },
      response,
    );

    expect(prisma.account.create).toHaveBeenCalledWith({
      data: { userId: user.id },
    });
    expect(response.status).toHaveBeenCalledWith(201);
    expect(response.json.mock.calls[0][0].data.user).toEqual({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  });

  test("maps a PostgreSQL unique-email conflict to the existing API error", async () => {
    prisma.$transaction.mockRejectedValue({ code: "P2002" });

    await expect(
      register(
        { body: { name: "Ravi", email: "ravi@example.com", password: "passphrase123" } },
        {},
      ),
    ).rejects.toMatchObject({ statusCode: 409, code: "EMAIL_IN_USE" });
  });
});
