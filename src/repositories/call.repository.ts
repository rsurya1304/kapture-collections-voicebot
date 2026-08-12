import { randomUUID } from "node:crypto";
import { CallRecord, CallState, IntentType } from "../types";
import { getDataStore } from "./memoryStore";

export interface CreateCallInput {
  customerId?: string;
  state?: CallState;
  language?: "en" | "hi" | "hinglish";
  metadata?: Record<string, unknown>;
}

export interface CallRepository {
  create(input?: CreateCallInput): Promise<CallRecord>;
  findById(id: string): Promise<CallRecord | undefined>;
  findLatestByCustomerId(customerId: string): Promise<CallRecord | undefined>;
  save(call: CallRecord): Promise<CallRecord>;
  recordIntent(callId: string, intent: IntentType): Promise<CallRecord | undefined>;
}

export class InMemoryCallRepository implements CallRepository {
  async create(input: CreateCallInput = {}): Promise<CallRecord> {
    const call: CallRecord = {
      id: `call_${randomUUID()}`,
      customerId: input.customerId,
      state: input.state ?? "INIT",
      authenticated: false,
      authFailures: 0,
      language: input.language ?? "en",
      startedAt: new Date(),
      metadata: input.metadata ?? {}
    };

    getDataStore().calls.set(call.id, call);
    return call;
  }

  async findById(id: string): Promise<CallRecord | undefined> {
    return getDataStore().calls.get(id);
  }

  async findLatestByCustomerId(customerId: string): Promise<CallRecord | undefined> {
    return Array.from(getDataStore().calls.values())
      .filter((call) => call.customerId === customerId)
      .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime())[0];
  }

  async save(call: CallRecord): Promise<CallRecord> {
    getDataStore().calls.set(call.id, call);
    return call;
  }

  async recordIntent(callId: string, intent: IntentType): Promise<CallRecord | undefined> {
    const call = getDataStore().calls.get(callId);
    if (!call) {
      return undefined;
    }
    const updated = { ...call, lastIntent: intent };
    getDataStore().calls.set(callId, updated);
    return updated;
  }
}
