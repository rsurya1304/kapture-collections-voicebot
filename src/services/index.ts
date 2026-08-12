import { repositories } from "../repositories";
import { CallService } from "./call.service";
import { CustomerService } from "./customer.service";
import { DispositionService } from "./disposition.service";
import { EscalationService } from "./escalation.service";
import { LoanService } from "./loan.service";
import { PaymentService } from "./payment.service";

export const services = {
  calls: new CallService(repositories.calls),
  customers: new CustomerService(repositories.customers, repositories.calls),
  loans: new LoanService(repositories.loans, repositories.calls),
  payments: new PaymentService(repositories.payments, repositories.calls),
  dispositions: new DispositionService(repositories.dispositions, repositories.calls),
  escalations: new EscalationService(repositories.escalations, repositories.calls)
};
