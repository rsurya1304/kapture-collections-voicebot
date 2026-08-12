import { z } from "zod";
import { escalationSchema, dispositionSchema } from "./disposition.schema";
import { verifyCustomerSchema } from "./customer.schema";
import { promiseToPaySchema, sendPaymentLinkSchema } from "./payment.schema";

export const toolNameSchema = z.enum([
  "verify_customer",
  "log_promise_to_pay",
  "send_payment_link",
  "mark_disposition",
  "escalate_to_agent"
]);

export type ToolName = z.infer<typeof toolNameSchema>;

export const toolInputSchemas = {
  verify_customer: verifyCustomerSchema,
  log_promise_to_pay: promiseToPaySchema,
  send_payment_link: sendPaymentLinkSchema,
  mark_disposition: dispositionSchema,
  escalate_to_agent: escalationSchema
} as const;

export const vapiWebhookSchema = z.object({
  message: z
    .object({
      type: z.string(),
      call: z.record(z.unknown()).optional(),
      toolCallList: z.array(z.record(z.unknown())).optional(),
      toolWithToolCallList: z.array(z.record(z.unknown())).optional()
    })
    .passthrough()
});
