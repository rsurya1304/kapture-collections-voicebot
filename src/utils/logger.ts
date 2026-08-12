type LogPayload = Record<string, unknown>;

const SENSITIVE_KEYS = new Set([
  "password",
  "token",
  "secret",
  "authorization",
  "api_key",
  "apikey",
  "vapi_api_key",
  "mysql_password",
  "verification_value",
  "verificationValue",
  "payment_link"
]);

const redact = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map(redact);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, nested]) => {
        const normalizedKey = key.toLowerCase();
        const shouldRedact = Array.from(SENSITIVE_KEYS).some((sensitive) =>
          normalizedKey.includes(sensitive.toLowerCase())
        );
        return [key, shouldRedact ? "[REDACTED]" : redact(nested)];
      })
    );
  }

  return value;
};

const log = (level: "info" | "warn" | "error", event: string, payload: LogPayload = {}): void => {
  const entry = {
    level,
    event,
    timestamp: new Date().toISOString(),
    ...(redact(payload) as LogPayload)
  };

  const line = JSON.stringify(entry);
  if (level === "error") {
    console.error(line);
    return;
  }
  if (level === "warn") {
    console.warn(line);
    return;
  }
  console.log(line);
};

export const logger = {
  info: (event: string, payload?: LogPayload) => log("info", event, payload),
  warn: (event: string, payload?: LogPayload) => log("warn", event, payload),
  error: (event: string, payload?: LogPayload) => log("error", event, payload)
};
