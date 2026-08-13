import { InMemoryCallRepository } from "./call.repository";
import { InMemoryCustomerRepository } from "./customer.repository";
import { InMemoryDispositionRepository } from "./disposition.repository";
import { InMemoryEscalationRepository } from "./escalation.repository";
import { InMemoryLoanRepository } from "./loan.repository";
import { InMemoryPaymentRepository } from "./payment.repository";
import { isDatabaseConfigured } from "../config/database";
import { env } from "../config/env";
import {
  MySqlCallRepository,
  MySqlCustomerRepository,
  MySqlDispositionRepository,
  MySqlEscalationRepository,
  MySqlLoanRepository,
  MySqlPaymentRepository
} from "./mysql.repository";

const shouldUseMySql = env.NODE_ENV !== "test" && isDatabaseConfigured();

export const repositories = shouldUseMySql
  ? {
      customers: new MySqlCustomerRepository(),
      loans: new MySqlLoanRepository(),
      calls: new MySqlCallRepository(),
      payments: new MySqlPaymentRepository(),
      dispositions: new MySqlDispositionRepository(),
      escalations: new MySqlEscalationRepository()
    }
  : {
  customers: new InMemoryCustomerRepository(),
  loans: new InMemoryLoanRepository(),
  calls: new InMemoryCallRepository(),
  payments: new InMemoryPaymentRepository(),
  dispositions: new InMemoryDispositionRepository(),
  escalations: new InMemoryEscalationRepository()
    };
