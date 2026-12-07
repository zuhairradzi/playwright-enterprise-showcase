/**
 * WHY a base client: every API call in the framework goes through `send()`, so
 * every call is
 *   1. a named step in the report ("POST /booking"),
 *   2. attached as a curl command + the response, with secrets masked,
 *   3. checked against its CONTRACT: the expected status and a zod schema.
 *
 * Contract checks are not test assertions. A client throws when the API breaks
 * its promise (wrong status, wrong shape), the way a type check would.
 * Business expectations ("the booking was saved as sent") stay in the spec.
 */
import { test, type APIRequestContext } from '@playwright/test';
import { z } from 'zod';
import { formatBody, toCurl } from '../utils/curl';

export interface ApiCall {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  data?: unknown;
  headers?: Record<string, string>;
}

export interface ApiResult {
  status: number;
  text: string;
  headers: Record<string, string>;
}

const GATEWAY_ERRORS = new Set([502, 503, 504]);
const MAX_ATTEMPTS = 3;

/** Thrown when an API breaks its contract. The message says what and where. */
export class ApiContractError extends Error {
  override name = 'ApiContractError';

  constructor(
    message: string,
    /** The HTTP status, when the status itself broke the contract. */
    readonly status?: number,
  ) {
    super(message);
  }
}

export abstract class BaseApiClient {
  constructor(
    protected readonly request: APIRequestContext,
    private readonly baseURL: string,
    private readonly token?: string,
  ) {}

  // Both practice APIs take their login token as a cookie. No token, no header:
  // specs use a client without one to prove the API refuses.
  protected get authHeaders(): Record<string, string> {
    return this.token ? { Cookie: `token=${this.token}` } : {};
  }

  /**
   * Sends one request and attaches it to the report. Does not judge the status.
   *
   * Retries ONLY gateway errors (502/503/504): they come from the proxy in front
   * of the public practice sites, not from the app under test. Every other status,
   * including 500, is returned at once, because it may be a real bug.
   */
  protected async send(call: ApiCall): Promise<ApiResult> {
    for (let attempt = 1; ; attempt++) {
      const result = await this.sendOnce(call, attempt);
      if (!GATEWAY_ERRORS.has(result.status) || attempt === MAX_ATTEMPTS) return result;
      // A short back-off before retrying the HTTP call, never a wait for the UI.
      await new Promise((resolve) => setTimeout(resolve, attempt * 1_000));
    }
  }

  private async sendOnce(call: ApiCall, attempt: number): Promise<ApiResult> {
    const url = new URL(call.path, this.baseURL).toString();
    const headers = { Accept: 'application/json', ...call.headers };
    const label = `${call.method} ${call.path}${attempt > 1 ? ` (attempt ${attempt})` : ''}`;

    // box: a failure is reported at the line in the spec, not inside this file.
    return test.step(
      label,
      async () => {
        const startedAt = Date.now();
        const response = await this.request.fetch(url, {
          method: call.method,
          headers,
          data: call.data,
        });
        const text = await response.text();

        await test.info().attach(`${label} → ${response.status()}`, {
          contentType: 'text/plain',
          body: [
            toCurl({ method: call.method, url, headers, data: call.data }),
            '',
            `# Response: ${response.status()} ${response.statusText()} in ${Date.now() - startedAt} ms`,
            formatBody(text),
          ].join('\n'),
        });
        return { status: response.status(), text, headers: response.headers() };
      },
      { box: true },
    );
  }

  /** Sends, then fails unless the status is the one the contract promises. */
  protected async sendExpecting(call: ApiCall, expectedStatus: number): Promise<ApiResult> {
    const result = await this.send(call);
    if (result.status !== expectedStatus) {
      throw new ApiContractError(
        `${call.method} ${call.path} returned ${result.status}, expected ${expectedStatus}.\n` +
          `Body: ${result.text.slice(0, 300)}`,
        result.status,
      );
    }
    return result;
  }

  /** Sends, checks the status, then parses the body with a zod schema. */
  protected async sendForJson<T>(
    call: ApiCall,
    expectedStatus: number,
    schema: z.ZodType<T>,
  ): Promise<T> {
    const { text } = await this.sendExpecting(call, expectedStatus);
    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      throw new ApiContractError(`${call.method} ${call.path} did not return JSON: ${text}`);
    }
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      throw new ApiContractError(
        `${call.method} ${call.path} returned a body that breaks its schema:\n` +
          z.prettifyError(parsed.error),
      );
    }
    return parsed.data;
  }
}
