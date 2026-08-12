import { randomUUID } from "node:crypto";
import { DispositionRecord, DispositionType } from "../types";
import { getDataStore } from "./memoryStore";

export interface CreateDispositionInput {
  callId: string;
  customerId: string;
  disposition: DispositionType;
  notes?: string;
}

export interface DispositionRepository {
  create(input: CreateDispositionInput): Promise<DispositionRecord>;
  findByCallId(callId: string): Promise<DispositionRecord[]>;
}

export class InMemoryDispositionRepository implements DispositionRepository {
  async create(input: CreateDispositionInput): Promise<DispositionRecord> {
    const disposition: DispositionRecord = {
      id: `disp_${randomUUID()}`,
      callId: input.callId,
      customerId: input.customerId,
      disposition: input.disposition,
      notes: input.notes,
      createdAt: new Date()
    };

    getDataStore().dispositions.set(disposition.id, disposition);
    return disposition;
  }

  async findByCallId(callId: string): Promise<DispositionRecord[]> {
    return Array.from(getDataStore().dispositions.values()).filter(
      (disposition) => disposition.callId === callId
    );
  }
}
