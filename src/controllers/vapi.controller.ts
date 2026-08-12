import { NextFunction, Request, Response } from "express";
import { executeTool } from "../tools";
import { ToolName, toolNameSchema, vapiWebhookSchema } from "../schemas/tool.schema";
import { logger } from "../utils/logger";

const extractToolCalls = (body: unknown): Array<{ id: string; name: ToolName; arguments: unknown }> => {
  const parsed = vapiWebhookSchema.parse(body);
  const lists = [
    parsed.message.toolCallList,
    parsed.message.toolWithToolCallList,
    (parsed.message as Record<string, unknown>).toolCalls
  ].filter(Array.isArray) as Array<Array<Record<string, unknown>>>;

  return lists.flat().flatMap((raw) => {
    const functionLike = raw.function as Record<string, unknown> | undefined;
    const nameCandidate =
      raw.name ?? raw.toolName ?? functionLike?.name ?? (raw.tool as Record<string, unknown> | undefined)?.name;
    const parsedName = toolNameSchema.safeParse(nameCandidate);
    if (!parsedName.success) {
      return [];
    }

    const argsCandidate = raw.arguments ?? functionLike?.arguments ?? raw.parameters ?? raw.input ?? {};
    const args =
      typeof argsCandidate === "string" ? (JSON.parse(argsCandidate) as unknown) : argsCandidate;
    return [
      {
        id: String(raw.id ?? raw.toolCallId ?? raw.callId ?? `tool_${Date.now()}`),
        name: parsedName.data,
        arguments: args
      }
    ];
  });
};

export const vapiController = {
  webhook: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const toolCalls = extractToolCalls(req.body);

      if (toolCalls.length === 0) {
        logger.info("vapi_webhook_received", {
          message_type: req.body?.message?.type ?? "unknown",
          tool_calls: 0
        });
        res.json({ received: true });
        return;
      }

      const results = await Promise.all(
        toolCalls.map(async (toolCall) => ({
          toolCallId: toolCall.id,
          result: await executeTool(toolCall.name, toolCall.arguments)
        }))
      );

      logger.info("vapi_tools_executed", { tool_calls: results.length });

      res.json({ results });
    } catch (error) {
      next(error);
    }
  }
};
