import { NextFunction, Request, Response } from "express";
import { services } from "../services";
import { verifyCustomerTool } from "../tools/verifyCustomer.tool";
import { logPromiseToPayTool } from "../tools/logPromiseToPay.tool";
import { sendPaymentLinkTool } from "../tools/sendPaymentLink.tool";
import { markDispositionTool } from "../tools/markDisposition.tool";
import { escalateToAgentTool } from "../tools/escalateToAgent.tool";

export const toolController = {
  verifyCustomer: async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(await verifyCustomerTool(services.customers, req.body));
    } catch (error) {
      next(error);
    }
  },

  logPromiseToPay: async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(await logPromiseToPayTool(services.payments, req.body));
    } catch (error) {
      next(error);
    }
  },

  sendPaymentLink: async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(await sendPaymentLinkTool(services.payments, req.body));
    } catch (error) {
      next(error);
    }
  },

  markDisposition: async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(await markDispositionTool(services.dispositions, req.body));
    } catch (error) {
      next(error);
    }
  },

  escalate: async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(await escalateToAgentTool(services.escalations, req.body));
    } catch (error) {
      next(error);
    }
  },

  demoCustomer: async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const customer = await services.customers.getDemoCustomer();
      res.json({
        customer,
        authentication_hint: "Use demo verification value 0426. No real PII or credentials are used.",
        debt_information: "Hidden until backend authentication succeeds."
      });
    } catch (error) {
      next(error);
    }
  },

  debtDisclosure: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const callId = String(req.query.call_id ?? "");
      const customerId = String(req.query.customer_id ?? "");
      const disclosure = await services.loans.getDisclosureForCall(callId, customerId);
      res.json(disclosure);
    } catch (error) {
      next(error);
    }
  }
};
