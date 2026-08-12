import { z } from "zod";
import { DISPOSITIONS } from "../types";

export const dispositionSchema = z.object({
  call_id: z.string().min(1).max(120),
  customer_id: z.string().min(1).max(120),
  disposition: z.enum(DISPOSITIONS),
  notes: z.string().max(1000).optional().default("")
});

export const escalationSchema = z.object({
  call_id: z.string().min(1).max(120),
  customer_id: z.string().min(1).max(120),
  reason: z.string().min(1).max(1000)
});

export type DispositionInput = z.infer<typeof dispositionSchema>;
export type EscalationInput = z.infer<typeof escalationSchema>;
