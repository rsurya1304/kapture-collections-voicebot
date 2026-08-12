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

describe("tool endpoints", () => {
  const app = createApp();

  beforeEach(() => {
    resetDataStore();
  });

  it("logs a promise to pay for an authenticated call", async () => {
    const { callId, customerId } = await authenticate(app);

    const response = await request(app)
      .post("/api/v1/tools/log-promise-to-pay")
      .send({
        call_id: callId,
        customer_id: customerId,
        amount: 8499,
        promise_date: "2026-08-14"
      })
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.ptp_id).toMatch(/^ptp_/);
  });

  it("sends a mock payment link only after authentication", async () => {
    const { callId, customerId } = await authenticate(app);

    const response = await request(app)
      .post("/api/v1/tools/send-payment-link")
      .send({ call_id: callId, customer_id: customerId, channel: "sms" })
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.payment_link).toContain("mock=true");
  });

  it("denies PTP without authenticated backend state", async () => {
    await request(app)
      .post("/api/v1/tools/log-promise-to-pay")
      .send({
        call_id: "call_fake",
        customer_id: "cust_demo_001",
        amount: 8499,
        promise_date: "2026-08-14"
      })
      .expect(404);
  });

  it("discloses loan details only after authentication", async () => {
    const { callId, customerId } = await authenticate(app);

    const response = await request(app)
      .get("/api/v1/tools/debt-disclosure")
      .query({ call_id: callId, customer_id: customerId })
      .expect(200);

    expect(response.body).toMatchObject({
      customer_id: customerId,
      loan_type: "Personal Loan",
      overdue_amount: 8499,
      days_past_due: 12
    });
  });
});
