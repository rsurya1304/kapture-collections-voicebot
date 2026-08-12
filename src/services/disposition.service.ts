import { CallRepository } from "../repositories/call.repository";
import { DispositionRepository } from "../repositories/disposition.repository";
import { DispositionRecord, DispositionType } from "../types";
import { notFound } from "../utils/errors";
import { requireAuthenticatedCall, stateForDisposition, transitionCall } from "../state/stateMachine";
import { logger } from "../utils/logger";

const unauthenticatedAllowed: ReadonlySet<DispositionType> = new Set([
  "WRONG_PERSON",
  "CALLBACK_REQUESTED",
  "DNC",
  "HOSTILE",
  "NO_INPUT",
  "VOICEMAIL",
  "ESCALATED"
]);

export class DispositionService {
  constructor(
    private readonly dispositions: DispositionRepository,
    private readonly calls: CallRepository
  ) {}

  async markDisposition(input: {
    call_id: string;
    customer_id: string;
    disposition: DispositionType;
    notes?: string;
  }): Promise<DispositionRecord> {
    const call = await this.calls.findById(input.call_id);
    if (!call) {
      throw notFound("Call not found");
    }

    if (call.customerId && call.customerId !== input.customer_id) {
      throw notFound("Customer call not found");
    }

    if (!unauthenticatedAllowed.has(input.disposition)) {
      requireAuthenticatedCall(call);
    }

    const disposition = await this.dispositions.create({
      callId: input.call_id,
      customerId: input.customer_id,
      disposition: input.disposition,
      notes: input.notes
    });

    const nextState = stateForDisposition(input.disposition);
    const updatedCall = transitionCall(
      {
        ...call,
        customerId: call.customerId ?? input.customer_id,
        disposition: input.disposition
      },
      nextState
    );
    await this.calls.save(updatedCall);

    logger.info("disposition_marked", {
      call_id: input.call_id,
      customer_id: input.customer_id,
      disposition: input.disposition,
      state: updatedCall.state
    });

    return disposition;
  }
}
