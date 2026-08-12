import { CallRepository } from "../repositories/call.repository";
import { EscalationRepository } from "../repositories/escalation.repository";
import { EscalationRecord } from "../types";
import { notFound } from "../utils/errors";
import { transitionCall } from "../state/stateMachine";
import { logger } from "../utils/logger";

export class EscalationService {
  constructor(
    private readonly escalations: EscalationRepository,
    private readonly calls: CallRepository
  ) {}

  async escalateToAgent(input: {
    call_id: string;
    customer_id: string;
    reason: string;
  }): Promise<EscalationRecord> {
    const call = await this.calls.findById(input.call_id);
    if (!call) {
      throw notFound("Call not found");
    }
    if (call.customerId && call.customerId !== input.customer_id) {
      throw notFound("Customer call not found");
    }

    const escalation = await this.escalations.create({
      callId: input.call_id,
      customerId: input.customer_id,
      reason: input.reason
    });

    const updatedCall = transitionCall(
      {
        ...call,
        customerId: call.customerId ?? input.customer_id
      },
      "ESCALATED"
    );
    await this.calls.save(updatedCall);

    logger.info("call_escalated", {
      call_id: input.call_id,
      customer_id: input.customer_id,
      state: updatedCall.state,
      reason: input.reason
    });

    return escalation;
  }
}
