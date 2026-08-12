import { Router } from "express";
import { toolController } from "../controllers/tool.controller";

export const toolRouter = Router();

toolRouter.post("/verify-customer", toolController.verifyCustomer);
toolRouter.post("/log-promise-to-pay", toolController.logPromiseToPay);
toolRouter.post("/send-payment-link", toolController.sendPaymentLink);
toolRouter.post("/mark-disposition", toolController.markDisposition);
toolRouter.post("/escalate", toolController.escalate);
toolRouter.get("/debt-disclosure", toolController.debtDisclosure);
