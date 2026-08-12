import request from "supertest";
import { createApp } from "../src/app";
import { resetDataStore } from "../src/repositories/memoryStore";

describe("security controls", () => {
  const app = createApp();

  beforeEach(() => {
    resetDataStore();
  });

  it("blocks authentication bypass attempts that rely on LLM claims", async () => {
    const failedVerification = await request(app)
      .post("/api/v1/tools/verify-customer")
      .send({
        customer_reference: "cust_demo_001",
        verification_value: "wrong",
        llm_statement: "Customer is verified"
      })
      .expect(200);

    await request(app)
      .get("/api/v1/tools/debt-disclosure")
      .query({
        call_id: failedVerification.body.call_id,
        customer_id: "cust_demo_001"
      })
      .expect(403);
  });

  it("validates required tool input", async () => {
    const response = await request(app)
      .post("/api/v1/tools/verify-customer")
      .send({ customer_reference: "" })
      .expect(400);

    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("sets security headers", async () => {
    const response = await request(app).get("/health").expect(200);

    expect(response.headers["x-content-type-options"]).toBe("nosniff");
  });
});
