const EMAIL_PATTERN = /([A-Z0-9._%+-])[A-Z0-9._%+-]*(@[A-Z0-9.-]+\.[A-Z]{2,})/gi;
const PHONE_PATTERN = /\+?\d[\d\s().-]{7,}\d/g;
const SECRET_KEY_VALUE_PATTERN =
  /\b(api[_-]?key|token|password|secret|private[_-]?key)(["'\s]*[:=]\s*["']?)([^"',\s}\][]+)/gi;
const TOKEN_PATTERN = /\b(?:ghp_[A-Z0-9_]+|sk[_-][A-Z0-9_-]+|xoxb-[A-Z0-9-]+|AKIA[A-Z0-9]+)\b/gi;
const IBAN_PATTERN = /\b[A-Z]{2}\d{2}[A-Z0-9]{11,30}\b/g;
const CUSTOMER_NUMBER_PATTERN = /\b(cus|customer|client)[_-]?\d{3,}\b/gi;

export function redactPii<T>(value: T): T {
  return JSON.parse(redactString(JSON.stringify(value ?? null))) as T;
}

export function redactString(value: string): string {
  return redactSecrets(value)
    .replace(EMAIL_PATTERN, "$1***$2")
    .replace(IBAN_PATTERN, "[redacted-iban]")
    .replace(PHONE_PATTERN, "[redacted-phone]")
    .replace(CUSTOMER_NUMBER_PATTERN, "[redacted-customer-id]");
}

export function redactSecrets(value: string): string {
  return value
    .replace(SECRET_KEY_VALUE_PATTERN, (match, key: string, separator: string, secretValue: string) => {
      if (secretValue === "null" || secretValue === "true" || secretValue === "false") return match;
      return `${key}${separator}[redacted-secret]`;
    })
    .replace(TOKEN_PATTERN, "[redacted-secret]");
}
