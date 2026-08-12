import { CallRepository } from "../repositories/call.repository";
import { LoanRepository } from "../repositories/loan.repository";
import { LoanDisclosure } from "../types";
import { notFound } from "../utils/errors";
import { assertDebtAccess } from "../state/stateMachine";

export class LoanService {
  constructor(
    private readonly loans: LoanRepository,
    private readonly calls: CallRepository
  ) {}

  async getDisclosureForCall(callId: string, customerId: string): Promise<LoanDisclosure> {
    const call = await this.calls.findById(callId);
    if (!call) {
      throw notFound("Call not found");
    }
    if (call.customerId !== customerId) {
      throw notFound("Authenticated customer call not found");
    }

    assertDebtAccess(call);

    const loan = await this.loans.findByCustomerId(customerId);
    if (!loan) {
      throw notFound("Loan not found");
    }

    return {
      customer_id: customerId,
      loan_id: loan.id,
      loan_type: loan.loanType,
      overdue_amount: loan.overdueAmount,
      days_past_due: loan.daysPastDue
    };
  }
}
