import { transitionCall, assertDebtAccess } from "../src/state/stateMachine";
import { CallRecord } from "../src/types";

const baseCall: CallRecord = {
  id: "call_test",
  state: "INIT",
  authenticated: false,
  authFailures: 0,
  language: "en",
  startedAt: new Date(),
  metadata: {}
};

describe("state machine", () => {
  it("allows the normal authentication transition path", () => {
    const identity = transitionCall(baseCall, "IDENTITY_CONFIRMATION");
    const pending = transitionCall(identity, "AUTH_PENDING");
    const authed = transitionCall({ ...pending, authenticated: true }, "AUTHENTICATED");

    expect(authed.state).toBe("AUTHENTICATED");
  });

  it("rejects invalid transitions", () => {
    expect(() => transitionCall(baseCall, "PTP_COLLECTED")).toThrow(
      "Invalid call state transition"
    );
  });

  it("denies debt access before backend authentication", () => {
    expect(() =>
      assertDebtAccess({
        ...baseCall,
        state: "AUTH_PENDING",
        authenticated: false,
        metadata: { llm_claim: "Customer is verified" }
      })
    ).toThrow("Debt information is denied");
  });

  it("allows debt access only after authenticated state", () => {
    expect(() =>
      assertDebtAccess({ ...baseCall, state: "AUTHENTICATED", authenticated: true })
    ).not.toThrow();
  });
});
