import { Customer } from "../types";
import { getDataStore } from "./memoryStore";

export interface CustomerRepository {
  findById(id: string): Promise<Customer | undefined>;
  findByReference(reference: string): Promise<Customer | undefined>;
  save(customer: Customer): Promise<Customer>;
}

export class InMemoryCustomerRepository implements CustomerRepository {
  async findById(id: string): Promise<Customer | undefined> {
    return getDataStore().customers.get(id);
  }

  async findByReference(reference: string): Promise<Customer | undefined> {
    return Array.from(getDataStore().customers.values()).find(
      (customer) => customer.reference === reference
    );
  }

  async save(customer: Customer): Promise<Customer> {
    getDataStore().customers.set(customer.id, { ...customer, updatedAt: new Date() });
    return getDataStore().customers.get(customer.id) as Customer;
  }
}
