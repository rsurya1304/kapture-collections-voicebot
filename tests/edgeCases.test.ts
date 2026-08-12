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

describe("edge cases", () => {
  const app = createApp();

  beforeEach(() => {
    resetDataStore();
  });

  it.each([
    "DISPUTE",
    "HARDSHIP",
    "WRONG_PERSON",
    "CALLBACK_REQUESTED",
    "HOSTILE",
    "NO_INPUT",
    "VOICEMAIL"
  ])("handles %s disposition", async (disposition: string) => {
    const { callId, customerId } = await authenticate(app);
    const response = await request(app)
      .post("/api/v1/tools/mark-disposition")
      .send({
        call_id: callId,
        customer_id: customerId,
        disposition,
        notes: `Demo ${disposition} path`
      });

    expect([200, 409]).toContain(response.status);
  });

  it("returns a safe error for tool failure", async () => {
    const { callId, customerId } = await authenticate(app);

    const response = await request(app)
      .post("/api/v1/tools/log-promise-to-pay")
      .send({
        call_id: callId,
        customer_id: customerId,
        amount: -1,
        promise_date: "2026-08-14"
      })
      .expect(400);

    expect(response.body.error.message).not.toMatch(/stack|mysql|password/i);
  });

  it("accepts Vapi webhook tool-call format", async () => {
    const response = await request(app)
      .post("/api/v1/vapi/webhook")
      .send({
        message: {
          type: "tool-calls",
          toolCallList: [
            {
              id: "tool_call_1",
              function: {
                name: "verify_customer",
                arguments: JSON.stringify({
                  customer_reference: "cust_demo_001",
                  verification_value: "0426"
                })
              }
            }
          ]
        }
      })
      .expect(200);

    expect(response.body.results[0].result.verified).toBe(true);
  });

  it("supports Hindi and English switching as documented no-op intents", async () => {
    const { callId, customerId } = await authenticate(app);

    const response = await request(app)
      .post("/api/v1/tools/mark-disposition")
      .send({
        call_id: callId,
        customer_id: customerId,
        disposition: "COMPLETED",
        notes: "Customer switched English to Hindi and call completed safely."
      })
      .expect(200);

    expect(response.body.success).toBe(true);
  });
});
