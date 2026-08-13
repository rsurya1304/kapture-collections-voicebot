import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  MYSQL_HOST: z.string().optional().default(""),
  MYSQL_PORT: z.coerce.number().int().positive().default(3306),
  MYSQL_DATABASE: z.string().optional().default(""),
  MYSQL_USER: z.string().optional().default(""),
  MYSQL_PASSWORD: z.string().optional().default(""),
  MYSQL_SSL: z
    .enum(["true", "false"])
    .optional()
    .default("false")
    .transform((value) => value === "true"),
  MYSQL_SSL_REJECT_UNAUTHORIZED: z
    .enum(["true", "false"])
    .optional()
    .default("true")
    .transform((value) => value === "true"),
  DATABASE_URL: z.string().optional().default(""),
  VAPI_API_KEY: z.string().optional().default(""),
  VAPI_ASSISTANT_ID: z.string().optional().default(""),
  VAPI_PHONE_NUMBER_ID: z.string().optional().default(""),
  VAPI_SERVER_SECRET: z.string().optional().default(""),
  PAYMENT_BASE_URL: z.string().optional().default("https://payments.example.invalid/pay"),
  ALLOWED_ORIGINS: z.string().optional().default("")
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(`Invalid environment: ${parsed.error.message}`);
}

const value = parsed.data;

export const env = {
  ...value,
  ALLOWED_ORIGINS_LIST: value.ALLOWED_ORIGINS.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
};
