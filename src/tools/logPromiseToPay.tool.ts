import { PaymentService } from "../services/payment.service";
import { promiseToPaySchema } from "../schemas/payment.schema";
import { ToolExecutionResult } from "../types";

export const logPromiseToPayTool = async (
  paymentService: PaymentService,
  input: unknown
): Promise<ToolExecutionResult> => {
  const parsed = promiseToPaySchema.parse(input);
  const promise = await paymentService.logPromiseToPay(parsed);

  return {
    success: true,
    ptp_id: promise.id,
    message: "Promise to pay logged."
  };
};
