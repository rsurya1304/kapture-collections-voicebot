import { CustomerService } from "../services/customer.service";
import { verifyCustomerSchema } from "../schemas/customer.schema";
import { ToolExecutionResult } from "../types";

export const verifyCustomerTool = async (
  customerService: CustomerService,
  input: unknown
): Promise<ToolExecutionResult> => {
  const parsed = verifyCustomerSchema.parse(input);
  const result = await customerService.verifyCustomer(parsed);

  return {
    verified: result.verified,
    customer_id: result.customer_id,
    call_id: result.call_id,
    state: result.state,
    message: result.verified
      ? "Customer verified. Debt information may now be requested through authenticated tools."
      : "Customer could not be verified. Do not disclose debt information."
  };
};
