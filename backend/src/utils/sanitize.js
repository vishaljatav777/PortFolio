/**
 * Input Sanitization & Escaping Helpers
 */

/**
 * Strips ASCII control characters (0x00-0x1F, 0x7F) from user-provided strings.
 */
export function stripControlChars(value, { replacement = '', preserveNewlines = false } = {}) {
  let result = '';
  const input = String(value ?? '');

  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    const isNewline = code === 10 || code === 13;
    const isControl = (code < 32 || code === 127) && !(preserveNewlines && isNewline);

    result += isControl ? replacement : input[i];
  }

  return result;
}

/**
 * Escapes HTML special characters to prevent HTML injection in email templates.
 */
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
