import { CallRecord, CallState, DispositionType, IntentType } from "../types";
import { conflict, forbidden } from "../utils/errors";
import { debtInformationAllowed } from "./callState";

const transitionMap: Record<CallState, CallState[]> = {
  INIT: ["IDENTITY_CONFIRMATION", "AUTH_PENDING", "CALL_ENDED"],
  IDENTITY_CONFIRMATION: ["AUTH_PENDING", "WRONG_PERSON", "DNC", "CALLBACK_REQUESTED", "CALL_ENDED"],
  AUTH_PENDING: ["AUTHENTICATED", "ESCALATED", "DNC", "WRONG_PERSON", "CALLBACK_REQUESTED", "CALL_ENDED"],
  AUTHENTICATED: [
    "NEGOTIATION",
    "HARDSHIP",
    "DISPUTE",
    "ALREADY_PAID",
    "CALLBACK_REQUESTED",
    "DNC",
    "ESCALATED",
    "CALL_ENDED"
  ],
  NEGOTIATION: [
    "PTP_COLLECTED",
    "HARDSHIP",
    "DISPUTE",
    "ALREADY_PAID",
    "CALLBACK_REQUESTED",
    "DNC",
    "ESCALATED",
    "CALL_ENDED"
  ],
  PTP_COLLECTED: ["CALL_ENDED", "ESCALATED"],
  HARDSHIP: ["ESCALATED", "CALL_ENDED"],
  DISPUTE: ["ESCALATED", "CALL_ENDED"],
  ALREADY_PAID: ["ESCALATED", "CALL_ENDED"],
  CALLBACK_REQUESTED: ["CALL_ENDED"],
  WRONG_PERSON: ["CALL_ENDED"],
  DNC: ["CALL_ENDED"],
  ESCALATED: ["CALL_ENDED"],
  CALL_ENDED: []
};

const dispositionStateMap: Partial<Record<DispositionType, CallState>> = {
  PTP: "PTP_COLLECTED",
  HARDSHIP: "HARDSHIP",
  DISPUTE: "DISPUTE",
  ALREADY_PAID: "ALREADY_PAID",
  WRONG_PERSON: "WRONG_PERSON",
  CALLBACK_REQUESTED: "CALLBACK_REQUESTED",
  DNC: "DNC",
  HOSTILE: "ESCALATED",
  ESCALATED: "ESCALATED",
  COMPLETED: "CALL_ENDED",
  NO_INPUT: "CALL_ENDED",
  VOICEMAIL: "CALL_ENDED"
};

const intentStateMap: Partial<Record<IntentType, CallState>> = {
  WILL_PAY: "NEGOTIATION",
  CANNOT_PAY: "NEGOTIATION",
  HARDSHIP: "HARDSHIP",
  DISPUTE: "DISPUTE",
  ALREADY_PAID: "ALREADY_PAID",
  WRONG_PERSON: "WRONG_PERSON",
  CALLBACK_REQUEST: "CALLBACK_REQUESTED",
  DNC: "DNC",
  HOSTILE: "ESCALATED",
  REQUEST_HUMAN: "ESCALATED",
  NO_INPUT: "CALL_ENDED",
  VOICEMAIL: "CALL_ENDED"
};

export const canTransition = (from: CallState, to: CallState): boolean => {
  return transitionMap[from].includes(to) || from === to;
};

export const transitionCall = (call: CallRecord, to: CallState): CallRecord => {
  if (!canTransition(call.state, to)) {
    throw conflict(`Invalid call state transition from ${call.state} to ${to}`);
  }

  return {
    ...call,
    state: to,
    endedAt: to === "CALL_ENDED" ? new Date() : call.endedAt
  };
};

export const stateForDisposition = (disposition: DispositionType): CallState =>
  dispositionStateMap[disposition] ?? "CALL_ENDED";

export const stateForIntent = (intent: IntentType): CallState | undefined => intentStateMap[intent];

export const assertDebtAccess = (call: CallRecord): void => {
  if (!debtInformationAllowed(call.state, call.authenticated)) {
    throw forbidden("Debt information is denied until backend authentication succeeds.");
  }
};

export const requireAuthenticatedCall = (call: CallRecord): void => {
  if (!call.authenticated || call.state === "INIT" || call.state === "AUTH_PENDING") {
    throw forbidden("This operation requires an authenticated active call.");
  }
};
