import { randomUUID } from "node:crypto";
import { PaymentPromise } from "../types";
import { getDataStore } from "./memoryStore";

export interface CreatePaymentPromiseInput {
  callId: string;
  customerId: string;
  amount: number;
  promiseDate: string;
}

export interface PaymentRepository {
  createPromise(input: CreatePaymentPromiseInput): Promise<PaymentPromise>;
  findPromisesByCallId(callId: string): Promise<PaymentPromise[]>;
}

export class InMemoryPaymentRepository implements PaymentRepository {
  async createPromise(input: CreatePaymentPromiseInput): Promise<PaymentPromise> {
    const promise: PaymentPromise = {
      id: `ptp_${randomUUID()}`,
      callId: input.callId,
      customerId: input.customerId,
      amount: input.amount,
      promiseDate: input.promiseDate,
      createdAt: new Date()
    };

    getDataStore().paymentPromises.set(promise.id, promise);
    return promise;
  }

  async findPromisesByCallId(callId: string): Promise<PaymentPromise[]> {
    return Array.from(getDataStore().paymentPromises.values()).filter(
      (promise) => promise.callId === callId
    );
  }
}
