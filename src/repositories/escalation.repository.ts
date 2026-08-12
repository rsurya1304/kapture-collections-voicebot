import { randomUUID } from "node:crypto";
import { EscalationRecord } from "../types";
import { getDataStore } from "./memoryStore";

export interface CreateEscalationInput {
  callId: string;
  customerId: string;
  reason: string;
}

export interface EscalationRepository {
  create(input: CreateEscalationInput): Promise<EscalationRecord>;
  findByCallId(callId: string): Promise<EscalationRecord[]>;
}

export class InMemoryEscalationRepository implements EscalationRepository {
  async create(input: CreateEscalationInput): Promise<EscalationRecord> {
    const escalation: EscalationRecord = {
      id: `esc_${randomUUID()}`,
      callId: input.callId,
      customerId: input.customerId,
      reason: input.reason,
      createdAt: new Date()
    };

    getDataStore().escalations.set(escalation.id, escalation);
    return escalation;
  }

  async findByCallId(callId: string): Promise<EscalationRecord[]> {
    return Array.from(getDataStore().escalations.values()).filter(
      (escalation) => escalation.callId === callId
    );
  }
}
