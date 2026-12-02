import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { escapeHtml, stripControlChars } from '../../src/utils/sanitize.js';
import { validateContactInput } from '../../src/validators/contactValidator.js';

describe('sanitize helpers', () => {
  it('escapes HTML special characters to prevent injection', () => {
    const raw = `<script>alert("xss" & 'test')</script>`;
    assert.equal(
      escapeHtml(raw),
      '&lt;script&gt;alert(&quot;xss&quot; &amp; &#39;test&#39;)&lt;/script&gt;'
    );
  });

  it('strips ASCII control characters while optionally preserving newlines', () => {
    const raw = 'Hello\r\nWorld\u0000\u0007!';
    assert.equal(stripControlChars(raw, { replacement: ' ' }), 'Hello  World  !');
    assert.equal(stripControlChars(raw, { preserveNewlines: true }), 'Hello\r\nWorld!');
  });
});

describe('validateContactInput', () => {
  it('normalizes and validates valid contact submissions', () => {
    const result = validateContactInput({
      name: '  Jane\r\nDoe  ',
      email: '  JANE@Example.COM  ',
      message: '  Hello, this is a valid portfolio inquiry message.  ',
    });

    assert.deepEqual(result, {
      isSpam: false,
      name: 'Jane  Doe',
      email: 'jane@example.com',
      message: 'Hello, this is a valid portfolio inquiry message.',
    });
  });

  it('flags submissions with a populated honeypot website field as spam', () => {
    const result = validateContactInput({
      name: 'Bot',
      email: 'bot@example.com',
      message: 'Spam message body',
      website: 'https://spam.example',
    });

    assert.deepEqual(result, { isSpam: true });
  });

  it('rejects short names, invalid emails, and short messages with 400 AppError', () => {
    assert.throws(
      () => validateContactInput({ name: 'A', email: 'jane@example.com', message: 'Valid long message' }),
      (err) => err.statusCode === 400
    );

    assert.throws(
      () => validateContactInput({ name: 'Jane', email: 'not-an-email', message: 'Valid long message' }),
      (err) => err.statusCode === 400
    );

    assert.throws(
      () => validateContactInput({ name: 'Jane', email: 'jane@example.com', message: 'Too short' }),
      (err) => err.statusCode === 400
    );
  });
});
