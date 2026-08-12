import { URL } from "node:url";
import { env } from "../config/env";
import { CallRepository } from "../repositories/call.repository";
import { PaymentRepository } from "../repositories/payment.repository";
import { PaymentLink, PaymentPromise } from "../types";
import { badRequest, notFound } from "../utils/errors";
import { requireAuthenticatedCall, transitionCall } from "../state/stateMachine";
import { logger } from "../utils/logger";

export class PaymentService {
  constructor(
    private readonly payments: PaymentRepository,
    private readonly calls: CallRepository
  ) {}

  async logPromiseToPay(input: {
    customer_id: string;
    call_id: string;
    amount: number;
    promise_date: string;
  }): Promise<PaymentPromise> {
    const call = await this.calls.findById(input.call_id);
    if (!call || call.customerId !== input.customer_id) {
      throw notFound("Authenticated customer call not found");
    }
    requireAuthenticatedCall(call);

    if (input.amount <= 0) {
      throw badRequest("Promise amount must be positive");
    }

    const promise = await this.payments.createPromise({
      callId: input.call_id,
      customerId: input.customer_id,
      amount: input.amount,
      promiseDate: input.promise_date
    });

    const updatedCall = transitionCall(
      call.state === "AUTHENTICATED" ? transitionCall(call, "NEGOTIATION") : call,
      "PTP_COLLECTED"
    );
    await this.calls.save(updatedCall);

    logger.info("promise_to_pay_logged", {
      call_id: input.call_id,
      customer_id: input.customer_id,
      state: updatedCall.state,
      amount: input.amount,
      promise_date: input.promise_date
    });

    return promise;
  }

  async sendPaymentLink(input: {
    customer_id: string;
    call_id: string;
    channel: "sms" | "whatsapp" | "email";
  }): Promise<PaymentLink> {
    const call = await this.calls.findById(input.call_id);
    if (!call || call.customerId !== input.customer_id) {
      throw notFound("Authenticated customer call not found");
    }
    requireAuthenticatedCall(call);

    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString();
    const url = new URL(env.PAYMENT_BASE_URL || "https://payments.example.invalid/pay");
    url.searchParams.set("customer", input.customer_id);
    url.searchParams.set("call", input.call_id);
    url.searchParams.set("mock", "true");

    logger.info("payment_link_generated", {
      call_id: input.call_id,
      customer_id: input.customer_id,
      channel: input.channel,
      expires_at: expiresAt
    });

    return {
      success: true,
      payment_link: url.toString(),
      expires_at: expiresAt
    };
  }
}
