import { Customer, VerificationResult } from "../types";
import { CustomerRepository } from "../repositories/customer.repository";
import { CallRepository } from "../repositories/call.repository";
import { transitionCall } from "../state/stateMachine";
import { notFound } from "../utils/errors";
import { logger } from "../utils/logger";

export class CustomerService {
  constructor(
    private readonly customers: CustomerRepository,
    private readonly calls: CallRepository
  ) {}

  async getDemoCustomer(): Promise<Omit<Customer, "verificationValue">> {
    const customer = await this.customers.findById("cust_demo_001");
    if (!customer) {
      throw notFound("Demo customer not found");
    }

    const { verificationValue: _verificationValue, ...safeCustomer } = customer;
    return safeCustomer;
  }

  async verifyCustomer(input: {
    customer_reference: string;
    verification_value: string;
    call_id?: string;
  }): Promise<VerificationResult> {
    const customer = await this.customers.findByReference(input.customer_reference);
    const existingCall = input.call_id ? await this.calls.findById(input.call_id) : undefined;
    const baseCall = existingCall ?? (await this.calls.create({ state: "IDENTITY_CONFIRMATION" }));
    const authPendingCall =
      baseCall.state === "IDENTITY_CONFIRMATION" || baseCall.state === "INIT"
        ? transitionCall(baseCall, "AUTH_PENDING")
        : baseCall;

    if (!customer || customer.verificationValue !== input.verification_value) {
      const failedCall = {
        ...authPendingCall,
        customerId: customer?.id ?? authPendingCall.customerId,
        authenticated: false,
        authFailures: authPendingCall.authFailures + 1
      };
      const nextCall =
        failedCall.authFailures >= 3 ? transitionCall(failedCall, "ESCALATED") : failedCall;
      await this.calls.save(nextCall);

      logger.warn("customer_verification_failed", {
        call_id: nextCall.id,
        state: nextCall.state,
        auth_failures: nextCall.authFailures
      });

      return {
        verified: false,
        call_id: nextCall.id,
        state: nextCall.state
      };
    }

    const authenticatedCall = transitionCall(
      {
        ...authPendingCall,
        customerId: customer.id,
        authenticated: true,
        authFailures: 0
      },
      "AUTHENTICATED"
    );
    await this.calls.save(authenticatedCall);

    logger.info("customer_verified", {
      call_id: authenticatedCall.id,
      customer_id: customer.id,
      state: authenticatedCall.state
    });

    return {
      verified: true,
      customer_id: customer.id,
      call_id: authenticatedCall.id,
      state: authenticatedCall.state
    };
  }
}
