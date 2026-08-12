import { DispositionService } from "../services/disposition.service";
import { dispositionSchema } from "../schemas/disposition.schema";
import { ToolExecutionResult } from "../types";

export const markDispositionTool = async (
  dispositionService: DispositionService,
  input: unknown
): Promise<ToolExecutionResult> => {
  const parsed = dispositionSchema.parse(input);
  const disposition = await dispositionService.markDisposition(parsed);

  return {
    success: true,
    disposition_id: disposition.id,
    message: `Disposition ${disposition.disposition} logged.`
  };
};
