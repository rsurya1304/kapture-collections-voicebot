import { Router } from "express";
import { vapiController } from "../controllers/vapi.controller";
import { verifyVapiServerSecret } from "../middleware/security";

export const vapiRouter = Router();

vapiRouter.post("/webhook", verifyVapiServerSecret, vapiController.webhook);
