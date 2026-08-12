import { InMemoryCallRepository } from "./call.repository";
import { InMemoryCustomerRepository } from "./customer.repository";
import { InMemoryDispositionRepository } from "./disposition.repository";
import { InMemoryEscalationRepository } from "./escalation.repository";
import { InMemoryLoanRepository } from "./loan.repository";
import { InMemoryPaymentRepository } from "./payment.repository";

export const repositories = {
  customers: new InMemoryCustomerRepository(),
  loans: new InMemoryLoanRepository(),
  calls: new InMemoryCallRepository(),
  payments: new InMemoryPaymentRepository(),
  dispositions: new InMemoryDispositionRepository(),
  escalations: new InMemoryEscalationRepository()
};
