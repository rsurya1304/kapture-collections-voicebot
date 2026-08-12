import { EscalationService } from "../services/escalation.service";
import { escalationSchema } from "../schemas/disposition.schema";
import { ToolExecutionResult } from "../types";

export const escalateToAgentTool = async (
  escalationService: EscalationService,
  input: unknown
): Promise<ToolExecutionResult> => {
  const parsed = escalationSchema.parse(input);
  const escalation = await escalationService.escalateToAgent(parsed);

  return {
    success: true,
    escalation_id: escalation.id,
    message: "Call escalated to a human agent queue."
  };
};
