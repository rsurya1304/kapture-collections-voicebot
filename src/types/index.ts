export const CALL_STATES = [
  "INIT",
  "IDENTITY_CONFIRMATION",
  "AUTH_PENDING",
  "AUTHENTICATED",
  "NEGOTIATION",
  "PTP_COLLECTED",
  "HARDSHIP",
  "DISPUTE",
  "ALREADY_PAID",
  "CALLBACK_REQUESTED",
  "WRONG_PERSON",
  "DNC",
  "ESCALATED",
  "CALL_ENDED"
] as const;

export type CallState = (typeof CALL_STATES)[number];

export const DISPOSITIONS = [
  "PTP",
  "HARDSHIP",
  "DISPUTE",
  "ALREADY_PAID",
  "WRONG_PERSON",
  "CALLBACK_REQUESTED",
  "DNC",
  "HOSTILE",
  "NO_INPUT",
  "VOICEMAIL",
  "ESCALATED",
  "COMPLETED"
] as const;

export type DispositionType = (typeof DISPOSITIONS)[number];

export const INTENTS = [
  "WILL_PAY",
  "CANNOT_PAY",
  "HARDSHIP",
  "DISPUTE",
  "ALREADY_PAID",
  "WRONG_PERSON",
  "CALLBACK_REQUEST",
  "DNC",
  "HOSTILE",
  "REQUEST_HUMAN",
  "NO_INPUT",
  "VOICEMAIL",
  "UNCLEAR",
  "ENGLISH_SWITCH",
  "HINDI_SWITCH"
] as const;

export type IntentType = (typeof INTENTS)[number];

export interface Customer {
  id: string;
  reference: string;
  fullName: string;
  verificationValue: string;
  preferredLanguage: "en" | "hi" | "hinglish";
  doNotCall: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Loan {
  id: string;
  customerId: string;
  loanType: string;
  overdueAmount: number;
  daysPastDue: number;
  status: "OVERDUE" | "PAID" | "DISPUTED";
  createdAt: Date;
  updatedAt: Date;
}

export interface CallRecord {
  id: string;
  customerId?: string;
  state: CallState;
  authenticated: boolean;
  authFailures: number;
  language: "en" | "hi" | "hinglish";
  lastIntent?: IntentType;
  disposition?: DispositionType;
  startedAt: Date;
  endedAt?: Date;
  metadata: Record<string, unknown>;
}

export interface PaymentPromise {
  id: string;
  callId: string;
  customerId: string;
  amount: number;
  promiseDate: string;
  createdAt: Date;
}

export interface PaymentLink {
  success: true;
  payment_link: string;
  expires_at: string;
}

export interface DispositionRecord {
  id: string;
  callId: string;
  customerId: string;
  disposition: DispositionType;
  notes?: string;
  createdAt: Date;
}

export interface EscalationRecord {
  id: string;
  callId: string;
  customerId: string;
  reason: string;
  createdAt: Date;
}

export interface LoanDisclosure {
  customer_id: string;
  loan_id: string;
  loan_type: string;
  overdue_amount: number;
  days_past_due: number;
}

export interface VerificationResult {
  verified: boolean;
  customer_id?: string;
  call_id: string;
  state: CallState;
}

export interface ToolExecutionResult {
  success?: boolean;
  verified?: boolean;
  customer_id?: string;
  call_id?: string;
  state?: CallState;
  ptp_id?: string;
  payment_link?: string;
  escalation_id?: string;
  disposition_id?: string;
  message?: string;
  error?: string;
}
