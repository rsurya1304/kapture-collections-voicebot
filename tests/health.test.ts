import request from "supertest";
import { createApp } from "../src/app";

describe("health endpoints", () => {
  const app = createApp();

  it("returns service health at /health", async () => {
    const response = await request(app).get("/health").expect(200);

    expect(response.body).toMatchObject({
      status: "ok",
      service: "kapture-collections-voicebot"
    });
  });

  it("returns versioned health and database configuration status", async () => {
    const response = await request(app).get("/api/v1/health").expect(200);

    expect(response.body.status).toBe("ok");
    expect(response.body.database_configured).toBe(false);
  });
});
