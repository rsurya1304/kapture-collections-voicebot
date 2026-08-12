import { CALL_STATES, CallState } from "../types";

export { CALL_STATES, CallState };

export const PRE_AUTH_STATES: ReadonlySet<CallState> = new Set([
  "INIT",
  "IDENTITY_CONFIRMATION",
  "AUTH_PENDING"
]);

export const DEBT_ALLOWED_STATES: ReadonlySet<CallState> = new Set([
  "AUTHENTICATED",
  "NEGOTIATION",
  "PTP_COLLECTED",
  "HARDSHIP",
  "DISPUTE",
  "ALREADY_PAID",
  "CALLBACK_REQUESTED",
  "ESCALATED"
]);

export const isCallState = (value: string): value is CallState =>
  CALL_STATES.includes(value as CallState);

export const debtInformationAllowed = (state: CallState, authenticated: boolean): boolean => {
  return authenticated && DEBT_ALLOWED_STATES.has(state);
};
