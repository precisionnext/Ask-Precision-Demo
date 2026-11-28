import { answerLocally } from "./engine";
import type { Answer, AskRequest } from "./types";

/**
 * Where Ask Precision runs.
 *
 * With no configuration the sample engine answers, so the site works alone.
 * Set VITE_ASK_ENDPOINT to the cloudflared hostname of the operator's machine
 * and every question is posted there instead, expecting the same Answer shape.
 */
export const askEndpoint = (import.meta.env.VITE_ASK_ENDPOINT ?? "").replace(/\/$/, "");
export const remoteConfigured = askEndpoint.length > 0;

export class AskError extends Error {
  constructor(
    message: string,
    readonly kind: "timeout" | "network" | "bad-response",
  ) {
    super(message);
  }
}

export async function askPrecision(request: AskRequest, signal?: AbortSignal): Promise<Answer> {
  if (!remoteConfigured) {
    const local = answerLocally(request);
    // A short delay so the pending state is visible, as it is against a model.
    await new Promise((r) => setTimeout(r, 260));
    return local;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45_000);
  signal?.addEventListener("abort", () => controller.abort(), { once: true });

  try {
    const res = await fetch(`${askEndpoint}/ask`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(request),
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new AskError(
        res.status === 504
          ? "The machine did not answer in time. It may still be loading the model."
          : `The machine answered with ${res.status}.`,
        "bad-response",
      );
    }
    const data = (await res.json()) as Answer;
    if (!data || (data.status !== "ok" && data.status !== "blocked")) {
      throw new AskError("The machine's reply was not in the expected shape.", "bad-response");
    }
    return data;
  } catch (err) {
    if (err instanceof AskError) throw err;
    if ((err as Error).name === "AbortError") throw new AskError("The machine took too long to answer.", "timeout");
    throw new AskError("Could not reach the machine. Check that the tunnel is running.", "network");
  } finally {
    clearTimeout(timer);
  }
}
