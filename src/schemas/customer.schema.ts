import { z } from "zod";

export const verifyCustomerSchema = z.object({
  customer_reference: z.string().min(1).max(80),
  verification_value: z.string().min(1).max(80),
  call_id: z.string().min(1).max(120).optional()
});

export type VerifyCustomerInput = z.infer<typeof verifyCustomerSchema>;
