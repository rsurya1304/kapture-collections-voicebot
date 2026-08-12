import { CallRepository } from "../repositories/call.repository";
import { CallRecord, IntentType } from "../types";
import { notFound } from "../utils/errors";
import { stateForIntent, transitionCall } from "../state/stateMachine";
import { logger } from "../utils/logger";

export class CallService {
  constructor(private readonly calls: CallRepository) {}

  async createCall(metadata: Record<string, unknown> = {}): Promise<CallRecord> {
    const call = await this.calls.create({ metadata });
    logger.info("call_created", { call_id: call.id, state: call.state });
    return call;
  }

  async getCall(callId: string): Promise<CallRecord> {
    const call = await this.calls.findById(callId);
    if (!call) {
      throw notFound("Call not found");
    }
    return call;
  }

  async recordIntent(callId: string, intent: IntentType): Promise<CallRecord> {
    const call = await this.getCall(callId);
    const targetState = stateForIntent(intent);
    const withIntent = { ...call, lastIntent: intent };
    const updated = targetState ? transitionCall(withIntent, targetState) : withIntent;
    await this.calls.save(updated);
    logger.info("intent_recorded", { call_id: callId, intent, state: updated.state });
    return updated;
  }

  async endCall(callId: string): Promise<CallRecord> {
    const call = await this.getCall(callId);
    const updated = transitionCall(call, "CALL_ENDED");
    await this.calls.save(updated);
    logger.info("call_ended", { call_id: callId, state: updated.state });
    return updated;
  }
}
