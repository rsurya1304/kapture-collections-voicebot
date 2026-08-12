import { services } from "../services";
import { ToolName } from "../schemas/tool.schema";
import { ToolExecutionResult } from "../types";
import { escalateToAgentTool } from "./escalateToAgent.tool";
import { logPromiseToPayTool } from "./logPromiseToPay.tool";
import { markDispositionTool } from "./markDisposition.tool";
import { sendPaymentLinkTool } from "./sendPaymentLink.tool";
import { verifyCustomerTool } from "./verifyCustomer.tool";

export const executeTool = async (
  name: ToolName,
  input: unknown
): Promise<ToolExecutionResult> => {
  switch (name) {
    case "verify_customer":
      return verifyCustomerTool(services.customers, input);
    case "log_promise_to_pay":
      return logPromiseToPayTool(services.payments, input);
    case "send_payment_link":
      return sendPaymentLinkTool(services.payments, input);
    case "mark_disposition":
      return markDispositionTool(services.dispositions, input);
    case "escalate_to_agent":
      return escalateToAgentTool(services.escalations, input);
  }
};
