const EMAIL_PATTERN = /([A-Z0-9._%+-])[A-Z0-9._%+-]*(@[A-Z0-9.-]+\.[A-Z]{2,})/gi;
const PHONE_PATTERN = /\+?\d[\d\s().-]{7,}\d/g;
const TOKEN_PATTERN = /(api_key|token|password|secret|private_key)["'\s:=]+([^"',\s}]+)/gi;
const IBAN_PATTERN = /\b[A-Z]{2}\d{2}[A-Z0-9]{11,30}\b/g;
const CUSTOMER_NUMBER_PATTERN = /\b(cus|customer|client)[_-]?\d{3,}\b/gi;

export function redactPii<T>(value: T): T {
  return JSON.parse(redactString(JSON.stringify(value ?? null))) as T;
}

export function redactString(value: string): string {
  return value
    .replace(EMAIL_PATTERN, "$1***$2")
    .replace(PHONE_PATTERN, "[redacted-phone]")
    .replace(TOKEN_PATTERN, '$1":"[redacted-secret]"')
    .replace(IBAN_PATTERN, "[redacted-iban]")
    .replace(CUSTOMER_NUMBER_PATTERN, "[redacted-customer-id]");
}
