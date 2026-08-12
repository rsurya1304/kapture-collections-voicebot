import {
  CallRecord,
  Customer,
  DispositionRecord,
  EscalationRecord,
  Loan,
  PaymentPromise
} from "../types";

export interface DataStore {
  customers: Map<string, Customer>;
  loans: Map<string, Loan>;
  calls: Map<string, CallRecord>;
  paymentPromises: Map<string, PaymentPromise>;
  dispositions: Map<string, DispositionRecord>;
  escalations: Map<string, EscalationRecord>;
}

const now = (): Date => new Date();

const createSeedDataStore = (): DataStore => {
  const customer: Customer = {
    id: "cust_demo_001",
    reference: "cust_demo_001",
    fullName: "Rahul Sharma",
    verificationValue: "0426",
    preferredLanguage: "en",
    doNotCall: false,
    createdAt: now(),
    updatedAt: now()
  };

  const loan: Loan = {
    id: "loan_demo_001",
    customerId: customer.id,
    loanType: "Personal Loan",
    overdueAmount: 8499,
    daysPastDue: 12,
    status: "OVERDUE",
    createdAt: now(),
    updatedAt: now()
  };

  return {
    customers: new Map([[customer.id, customer]]),
    loans: new Map([[loan.id, loan]]),
    calls: new Map(),
    paymentPromises: new Map(),
    dispositions: new Map(),
    escalations: new Map()
  };
};

let dataStore = createSeedDataStore();

export const getDataStore = (): DataStore => dataStore;

export const resetDataStore = (): void => {
  dataStore = createSeedDataStore();
};
