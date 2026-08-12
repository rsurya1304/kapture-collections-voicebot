import { PaymentService } from "../services/payment.service";
import { sendPaymentLinkSchema } from "../schemas/payment.schema";
import { ToolExecutionResult } from "../types";

export const sendPaymentLinkTool = async (
  paymentService: PaymentService,
  input: unknown
): Promise<ToolExecutionResult> => {
  const parsed = sendPaymentLinkSchema.parse(input);
  const result = await paymentService.sendPaymentLink(parsed);

  return {
    success: result.success,
    payment_link: result.payment_link,
    message: "Mock payment link generated. This does not process a real payment."
  };
};
