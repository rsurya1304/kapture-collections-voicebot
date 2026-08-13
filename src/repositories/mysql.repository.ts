import { randomUUID } from "node:crypto";
import { RowDataPacket } from "mysql2";
import { getPool } from "../config/database";
import {
  CallRecord,
  CallState,
  Customer,
  DispositionRecord,
  DispositionType,
  EscalationRecord,
  IntentType,
  Loan,
  PaymentPromise
} from "../types";
import { CallRepository, CreateCallInput } from "./call.repository";
import { CustomerRepository } from "./customer.repository";
import { CreateDispositionInput, DispositionRepository } from "./disposition.repository";
import { CreateEscalationInput, EscalationRepository } from "./escalation.repository";
import { LoanRepository } from "./loan.repository";
import { CreatePaymentPromiseInput, PaymentRepository } from "./payment.repository";

interface CustomerRow extends RowDataPacket {
  id: string;
  reference: string;
  full_name: string;
  verification_value: string;
  preferred_language: "en" | "hi" | "hinglish";
  do_not_call: number | boolean;
  created_at: Date;
  updated_at: Date;
}

interface LoanRow extends RowDataPacket {
  id: string;
  customer_id: string;
  loan_type: string;
  overdue_amount: string | number;
  days_past_due: number;
  status: "OVERDUE" | "PAID" | "DISPUTED";
  created_at: Date;
  updated_at: Date;
}

interface CallRow extends RowDataPacket {
  id: string;
  customer_id: string | null;
  state: CallState;
  authenticated: number | boolean;
  auth_failures: number;
  language: "en" | "hi" | "hinglish";
  last_intent: IntentType | null;
  disposition: DispositionType | null;
  started_at: Date;
  ended_at: Date | null;
  metadata: string | Record<string, unknown> | null;
}

interface PaymentPromiseRow extends RowDataPacket {
  id: string;
  call_id: string;
  customer_id: string;
  amount: string | number;
  promise_date: Date | string;
  created_at: Date;
}

interface DispositionRow extends RowDataPacket {
  id: string;
  call_id: string;
  customer_id: string;
  disposition: DispositionType;
  notes: string | null;
  created_at: Date;
}

interface EscalationRow extends RowDataPacket {
  id: string;
  call_id: string;
  customer_id: string;
  reason: string;
  created_at: Date;
}

const parseMetadata = (value: CallRow["metadata"]): Record<string, unknown> => {
  if (!value) {
    return {};
  }
  if (typeof value === "object") {
    return value;
  }
  try {
    return JSON.parse(value) as Record<string, unknown>;
  } catch {
    return {};
  }
};

const formatDateOnly = (value: Date | string): string => {
  if (typeof value === "string") {
    return value.slice(0, 10);
  }
  return value.toISOString().slice(0, 10);
};

const mapCustomer = (row: CustomerRow): Customer => ({
  id: row.id,
  reference: row.reference,
  fullName: row.full_name,
  verificationValue: row.verification_value,
  preferredLanguage: row.preferred_language,
  doNotCall: Boolean(row.do_not_call),
  createdAt: row.created_at,
  updatedAt: row.updated_at
});

const mapLoan = (row: LoanRow): Loan => ({
  id: row.id,
  customerId: row.customer_id,
  loanType: row.loan_type,
  overdueAmount: Number(row.overdue_amount),
  daysPastDue: row.days_past_due,
  status: row.status,
  createdAt: row.created_at,
  updatedAt: row.updated_at
});

const mapCall = (row: CallRow): CallRecord => ({
  id: row.id,
  customerId: row.customer_id ?? undefined,
  state: row.state,
  authenticated: Boolean(row.authenticated),
  authFailures: row.auth_failures,
  language: row.language,
  lastIntent: row.last_intent ?? undefined,
  disposition: row.disposition ?? undefined,
  startedAt: row.started_at,
  endedAt: row.ended_at ?? undefined,
  metadata: parseMetadata(row.metadata)
});

const mapPaymentPromise = (row: PaymentPromiseRow): PaymentPromise => ({
  id: row.id,
  callId: row.call_id,
  customerId: row.customer_id,
  amount: Number(row.amount),
  promiseDate: formatDateOnly(row.promise_date),
  createdAt: row.created_at
});

const mapDisposition = (row: DispositionRow): DispositionRecord => ({
  id: row.id,
  callId: row.call_id,
  customerId: row.customer_id,
  disposition: row.disposition,
  notes: row.notes ?? undefined,
  createdAt: row.created_at
});

const mapEscalation = (row: EscalationRow): EscalationRecord => ({
  id: row.id,
  callId: row.call_id,
  customerId: row.customer_id,
  reason: row.reason,
  createdAt: row.created_at
});

export class MySqlCustomerRepository implements CustomerRepository {
  async findById(id: string): Promise<Customer | undefined> {
    const [rows] = await getPool().query<CustomerRow[]>("SELECT * FROM customers WHERE id = ?", [id]);
    return rows[0] ? mapCustomer(rows[0]) : undefined;
  }

  async findByReference(reference: string): Promise<Customer | undefined> {
    const [rows] = await getPool().query<CustomerRow[]>(
      "SELECT * FROM customers WHERE reference = ?",
      [reference]
    );
    return rows[0] ? mapCustomer(rows[0]) : undefined;
  }

  async save(customer: Customer): Promise<Customer> {
    await getPool().execute(
      `INSERT INTO customers (id, reference, full_name, verification_value, preferred_language, do_not_call)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         reference = VALUES(reference),
         full_name = VALUES(full_name),
         verification_value = VALUES(verification_value),
         preferred_language = VALUES(preferred_language),
         do_not_call = VALUES(do_not_call)`,
      [
        customer.id,
        customer.reference,
        customer.fullName,
        customer.verificationValue,
        customer.preferredLanguage,
        customer.doNotCall
      ]
    );
    return (await this.findById(customer.id)) as Customer;
  }
}

export class MySqlLoanRepository implements LoanRepository {
  async findByCustomerId(customerId: string): Promise<Loan | undefined> {
    const [rows] = await getPool().query<LoanRow[]>(
      "SELECT * FROM loans WHERE customer_id = ? ORDER BY created_at DESC LIMIT 1",
      [customerId]
    );
    return rows[0] ? mapLoan(rows[0]) : undefined;
  }

  async findById(id: string): Promise<Loan | undefined> {
    const [rows] = await getPool().query<LoanRow[]>("SELECT * FROM loans WHERE id = ?", [id]);
    return rows[0] ? mapLoan(rows[0]) : undefined;
  }

  async save(loan: Loan): Promise<Loan> {
    await getPool().execute(
      `INSERT INTO loans (id, customer_id, loan_type, overdue_amount, days_past_due, status)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         customer_id = VALUES(customer_id),
         loan_type = VALUES(loan_type),
         overdue_amount = VALUES(overdue_amount),
         days_past_due = VALUES(days_past_due),
         status = VALUES(status)`,
      [loan.id, loan.customerId, loan.loanType, loan.overdueAmount, loan.daysPastDue, loan.status]
    );
    return (await this.findById(loan.id)) as Loan;
  }
}

export class MySqlCallRepository implements CallRepository {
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

    await this.save(call);
    return call;
  }

  async findById(id: string): Promise<CallRecord | undefined> {
    const [rows] = await getPool().query<CallRow[]>("SELECT * FROM calls WHERE id = ?", [id]);
    return rows[0] ? mapCall(rows[0]) : undefined;
  }

  async findLatestByCustomerId(customerId: string): Promise<CallRecord | undefined> {
    const [rows] = await getPool().query<CallRow[]>(
      "SELECT * FROM calls WHERE customer_id = ? ORDER BY started_at DESC LIMIT 1",
      [customerId]
    );
    return rows[0] ? mapCall(rows[0]) : undefined;
  }

  async save(call: CallRecord): Promise<CallRecord> {
    await getPool().execute(
      `INSERT INTO calls (
         id, customer_id, state, authenticated, auth_failures, language,
         last_intent, disposition, started_at, ended_at, metadata
       )
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         customer_id = VALUES(customer_id),
         state = VALUES(state),
         authenticated = VALUES(authenticated),
         auth_failures = VALUES(auth_failures),
         language = VALUES(language),
         last_intent = VALUES(last_intent),
         disposition = VALUES(disposition),
         ended_at = VALUES(ended_at),
         metadata = VALUES(metadata)`,
      [
        call.id,
        call.customerId ?? null,
        call.state,
        call.authenticated,
        call.authFailures,
        call.language,
        call.lastIntent ?? null,
        call.disposition ?? null,
        call.startedAt,
        call.endedAt ?? null,
        JSON.stringify(call.metadata)
      ]
    );
    return (await this.findById(call.id)) as CallRecord;
  }

  async recordIntent(callId: string, intent: IntentType): Promise<CallRecord | undefined> {
    const call = await this.findById(callId);
    if (!call) {
      return undefined;
    }
    return this.save({ ...call, lastIntent: intent });
  }
}

export class MySqlPaymentRepository implements PaymentRepository {
  async createPromise(input: CreatePaymentPromiseInput): Promise<PaymentPromise> {
    const id = `ptp_${randomUUID()}`;
    await getPool().execute(
      `INSERT INTO payment_promises (id, call_id, customer_id, amount, promise_date)
       VALUES (?, ?, ?, ?, ?)`,
      [id, input.callId, input.customerId, input.amount, input.promiseDate]
    );

    const [rows] = await getPool().query<PaymentPromiseRow[]>(
      "SELECT * FROM payment_promises WHERE id = ?",
      [id]
    );
    return mapPaymentPromise(rows[0]);
  }

  async findPromisesByCallId(callId: string): Promise<PaymentPromise[]> {
    const [rows] = await getPool().query<PaymentPromiseRow[]>(
      "SELECT * FROM payment_promises WHERE call_id = ? ORDER BY created_at DESC",
      [callId]
    );
    return rows.map(mapPaymentPromise);
  }
}

export class MySqlDispositionRepository implements DispositionRepository {
  async create(input: CreateDispositionInput): Promise<DispositionRecord> {
    const id = `disp_${randomUUID()}`;
    await getPool().execute(
      `INSERT INTO dispositions (id, call_id, customer_id, disposition, notes)
       VALUES (?, ?, ?, ?, ?)`,
      [id, input.callId, input.customerId, input.disposition, input.notes ?? null]
    );

    const [rows] = await getPool().query<DispositionRow[]>(
      "SELECT * FROM dispositions WHERE id = ?",
      [id]
    );
    return mapDisposition(rows[0]);
  }

  async findByCallId(callId: string): Promise<DispositionRecord[]> {
    const [rows] = await getPool().query<DispositionRow[]>(
      "SELECT * FROM dispositions WHERE call_id = ? ORDER BY created_at DESC",
      [callId]
    );
    return rows.map(mapDisposition);
  }
}

export class MySqlEscalationRepository implements EscalationRepository {
  async create(input: CreateEscalationInput): Promise<EscalationRecord> {
    const id = `esc_${randomUUID()}`;
    await getPool().execute(
      `INSERT INTO escalations (id, call_id, customer_id, reason)
       VALUES (?, ?, ?, ?)`,
      [id, input.callId, input.customerId, input.reason]
    );

    const [rows] = await getPool().query<EscalationRow[]>(
      "SELECT * FROM escalations WHERE id = ?",
      [id]
    );
    return mapEscalation(rows[0]);
  }

  async findByCallId(callId: string): Promise<EscalationRecord[]> {
    const [rows] = await getPool().query<EscalationRow[]>(
      "SELECT * FROM escalations WHERE call_id = ? ORDER BY created_at DESC",
      [callId]
    );
    return rows.map(mapEscalation);
  }
}
