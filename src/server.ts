import { env } from "./config/env";
import { createApp } from "./app";
import { logger } from "./utils/logger";

const app = createApp();

app.listen(env.PORT, "0.0.0.0", () => {
  logger.info("server_started", {
    port: env.PORT,
    node_env: env.NODE_ENV
  });
});
