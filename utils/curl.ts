/**
 * WHY curl: when an API test fails, a developer wants to replay the exact call.
 * Every request is attached to the report as a curl command they can paste
 * into a terminal. Passwords and tokens are masked first, so reports are safe
 * to share.
 */

const SENSITIVE_KEY = /password|token/i;
const MASK = '***';

/** Copies a JSON value, masking every field whose name looks secret. */
export function redact(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(redact);
  if (typeof value !== 'object' || value === null) return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, inner]) => [
      key,
      SENSITIVE_KEY.test(key) ? MASK : redact(inner),
    ]),
  );
}

/** Masks the value of `token=...` inside a Cookie header. */
function redactHeader(name: string, value: string): string {
  return name.toLowerCase() === 'cookie' ? value.replace(/token=[^;]*/gi, `token=${MASK}`) : value;
}

// Single quotes are safe in bash; a single quote inside the text is closed, escaped and reopened.
function quote(text: string): string {
  return `'${text.replaceAll("'", `'\\''`)}'`;
}

export interface CurlRequest {
  method: string;
  url: string;
  headers: Record<string, string>;
  data?: unknown;
}

export function toCurl({ method, url, headers, data }: CurlRequest): string {
  const lines = [`curl -X ${method} ${quote(url)}`];
  for (const [name, value] of Object.entries(headers)) {
    lines.push(`  -H ${quote(`${name}: ${redactHeader(name, value)}`)}`);
  }
  if (data !== undefined) {
    lines.push(`  -H 'Content-Type: application/json'`);
    lines.push(`  --data ${quote(JSON.stringify(redact(data)))}`);
  }
  return lines.join(' \\\n');
}

/** Pretty-prints a response body: JSON when it parses, the raw text otherwise. */
export function formatBody(text: string): string {
  if (!text) return '(empty body)';
  try {
    return JSON.stringify(redact(JSON.parse(text)), null, 2);
  } catch {
    return text;
  }
}
