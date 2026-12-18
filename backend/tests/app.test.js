process.env.DATABASE_URL = "postgresql://postgres:postgres@127.0.0.1:5432/wallet_test";
process.env.JWT_ACCESS_SECRET = "a".repeat(32);
process.env.JWT_REFRESH_SECRET = "b".repeat(32);
process.env.NODE_ENV = "test";

const request = require("supertest");
const app = require("../app");

describe("API setup", () => {
  test("serves a health response with a request id", async () => {
    const response = await request(app).get("/api/v1/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      data: { status: "ok" },
      error: null,
    });
    expect(response.headers["x-request-id"]).toBeTruthy();
  });

  test("allows the deployed frontend origin", async () => {
    const response = await request(app)
      .get("/api/v1/health")
      .set("Origin", "https://double-ledger.vercel.app");

    expect(response.headers["access-control-allow-origin"]).toBe(
      "https://double-ledger.vercel.app",
    );
  });

  test("returns the standard error envelope for invalid registration input", async () => {
    const response = await request(app)
      .post("/api/v1/auth/register")
      .send({ name: "", email: "invalid", password: "short" });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });
});
