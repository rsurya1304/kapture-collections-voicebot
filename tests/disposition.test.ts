import request from "supertest";
import { createApp } from "../src/app";
import { resetDataStore } from "../src/repositories/memoryStore";

const authenticate = async (app: ReturnType<typeof createApp>) => {
  const response = await request(app)
    .post("/api/v1/tools/verify-customer")
    .send({ customer_reference: "cust_demo_001", verification_value: "0426" })
    .expect(200);

  return {
    callId: response.body.call_id as string,
    customerId: response.body.customer_id as string
  };
};

describe("dispositions and escalation", () => {
  const app = createApp();

  beforeEach(() => {
    resetDataStore();
  });

  it("marks already paid disposition after authentication", async () => {
    const { callId, customerId } = await authenticate(app);

    const response = await request(app)
      .post("/api/v1/tools/mark-disposition")
      .send({
        call_id: callId,
        customer_id: customerId,
        disposition: "ALREADY_PAID",
        notes: "Customer says EMI was paid yesterday."
      })
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.disposition_id).toMatch(/^disp_/);
  });

  it("marks DNC immediately", async () => {
    const verification = await request(app)
      .post("/api/v1/tools/verify-customer")
      .send({ customer_reference: "cust_demo_001", verification_value: "bad" })
      .expect(200);

    const response = await request(app)
      .post("/api/v1/tools/mark-disposition")
      .send({
        call_id: verification.body.call_id,
        customer_id: "cust_demo_001",
        disposition: "DNC",
        notes: "Customer requested do not call."
      })
      .expect(200);

    expect(response.body.success).toBe(true);
  });

  it("escalates hardship to a human queue", async () => {
    const { callId, customerId } = await authenticate(app);

    const response = await request(app)
      .post("/api/v1/tools/escalate")
      .send({
        call_id: callId,
        customer_id: customerId,
        reason: "Customer reported job loss hardship."
      })
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.escalation_id).toMatch(/^esc_/);
  });
});
