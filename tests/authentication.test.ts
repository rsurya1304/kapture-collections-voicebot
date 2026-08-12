import request from "supertest";
import { createApp } from "../src/app";
import { resetDataStore } from "../src/repositories/memoryStore";

describe("customer authentication", () => {
  const app = createApp();

  beforeEach(() => {
    resetDataStore();
  });

  it("verifies the safe demo customer and returns no debt fields", async () => {
    const response = await request(app)
      .post("/api/v1/tools/verify-customer")
      .send({ customer_reference: "cust_demo_001", verification_value: "0426" })
      .expect(200);

    expect(response.body.verified).toBe(true);
    expect(response.body.customer_id).toBe("cust_demo_001");
    expect(response.body.call_id).toMatch(/^call_/);
    expect(response.body.overdue_amount).toBeUndefined();
  });

  it("does not return debt information when verification fails", async () => {
    const response = await request(app)
      .post("/api/v1/tools/verify-customer")
      .send({ customer_reference: "cust_demo_001", verification_value: "wrong" })
      .expect(200);

    expect(response.body.verified).toBe(false);
    expect(response.body.customer_id).toBeUndefined();
    expect(response.body.overdue_amount).toBeUndefined();
  });

  it("escalates after repeated authentication failure", async () => {
    const first = await request(app)
      .post("/api/v1/tools/verify-customer")
      .send({ customer_reference: "cust_demo_001", verification_value: "bad" })
      .expect(200);

    await request(app)
      .post("/api/v1/tools/verify-customer")
      .send({
        customer_reference: "cust_demo_001",
        verification_value: "bad",
        call_id: first.body.call_id
      })
      .expect(200);

    const third = await request(app)
      .post("/api/v1/tools/verify-customer")
      .send({
        customer_reference: "cust_demo_001",
        verification_value: "bad",
        call_id: first.body.call_id
      })
      .expect(200);

    expect(third.body.verified).toBe(false);
    expect(third.body.state).toBe("ESCALATED");
  });
});
