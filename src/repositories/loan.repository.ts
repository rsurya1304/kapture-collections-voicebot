import { Loan } from "../types";
import { getDataStore } from "./memoryStore";

export interface LoanRepository {
  findByCustomerId(customerId: string): Promise<Loan | undefined>;
  findById(id: string): Promise<Loan | undefined>;
  save(loan: Loan): Promise<Loan>;
}

export class InMemoryLoanRepository implements LoanRepository {
  async findByCustomerId(customerId: string): Promise<Loan | undefined> {
    return Array.from(getDataStore().loans.values()).find((loan) => loan.customerId === customerId);
  }

  async findById(id: string): Promise<Loan | undefined> {
    return getDataStore().loans.get(id);
  }

  async save(loan: Loan): Promise<Loan> {
    getDataStore().loans.set(loan.id, { ...loan, updatedAt: new Date() });
    return getDataStore().loans.get(loan.id) as Loan;
  }
}
