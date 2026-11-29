/**
 * Pure encode/decode transforms. Every decode function throws a descriptive
 * Error on malformed input instead of silently returning garbage — the UI
 * surfaces that message rather than guessing at a "best effort" result.
 *
 * A note on scope: encoding is reversible and carries no secrecy guarantee.
 * ROT13, Caesar and XOR below are classical ciphers included for their
 * historical/educational and CTF value, not as secure encryption — the UI
 * must not present them as such. Real confidentiality belongs to the
 * Cryptography Lab (AES-GCM via Web Crypto), a later phase.
 */

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder('utf-8', { fatal: true });

// ---------- Base64 ----------

export function base64Encode(input: string): string {
  const bytes = textEncoder.encode(input);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export function base64Decode(input: string): string {
  const cleaned = input.trim();
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(cleaned) || cleaned.length % 4 !== 0) {
    throw new Error('Not valid Base64: expected A–Z, a–z, 0–9, "+", "/" with "=" padding, length a multiple of 4.');
  }
  let binary: string;
  try {
    binary = atob(cleaned);
  } catch {
    throw new Error('Not valid Base64.');
  }
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  try {
    return textDecoder.decode(bytes);
  } catch {
    throw new Error('Decoded bytes are not valid UTF-8 text.');
  }
}

// ---------- Base64URL ----------

export function base64UrlEncode(input: string): string {
  return base64Encode(input).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function base64UrlDecode(input: string): string {
  const cleaned = input.trim().replace(/-/g, '+').replace(/_/g, '/');
  if (!/^[A-Za-z0-9+/]*$/.test(cleaned)) {
    throw new Error('Not valid Base64URL: expected A–Z, a–z, 0–9, "-", "_".');
  }
  const padded = cleaned + '='.repeat((4 - (cleaned.length % 4)) % 4);
  return base64Decode(padded);
}

// ---------- Hexadecimal ----------

export function hexEncode(input: string): string {
  const bytes = textEncoder.encode(input);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function hexDecode(input: string): string {
  const cleaned = input.trim().replace(/\s+/g, '');
  if (!/^[0-9a-fA-F]*$/.test(cleaned) || cleaned.length % 2 !== 0) {
    throw new Error('Not valid hex: expected an even number of 0–9/a–f characters.');
  }
  const bytes = new Uint8Array(cleaned.length / 2);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = parseInt(cleaned.slice(i * 2, i * 2 + 2), 16);
  }
  try {
    return textDecoder.decode(bytes);
  } catch {
    throw new Error('Decoded bytes are not valid UTF-8 text.');
  }
}

// ---------- Binary ----------

export function binaryEncode(input: string): string {
  const bytes = textEncoder.encode(input);
  return Array.from(bytes, (b) => b.toString(2).padStart(8, '0')).join(' ');
}

export function binaryDecode(input: string): string {
  const groups = input.trim().split(/\s+/).filter(Boolean);
  if (groups.some((g) => !/^[01]{1,8}$/.test(g))) {
    throw new Error('Not valid binary: expected space-separated groups of up to 8 "0"/"1" characters.');
  }
  const bytes = Uint8Array.from(groups, (g) => parseInt(g, 2));
  try {
    return textDecoder.decode(bytes);
  } catch {
    throw new Error('Decoded bytes are not valid UTF-8 text.');
  }
}

// ---------- URL (percent-encoding) ----------

export function urlEncode(input: string): string {
  return encodeURIComponent(input);
}

export function urlDecode(input: string): string {
  try {
    return decodeURIComponent(input);
  } catch {
    throw new Error('Not valid percent-encoding (malformed "%XX" escape sequence).');
  }
}

// ---------- HTML entities ----------

const NAMED_ENTITY_ENCODE: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function htmlEntityEncode(input: string): string {
  let out = '';
  for (const char of input) {
    if (NAMED_ENTITY_ENCODE[char]) {
      out += NAMED_ENTITY_ENCODE[char];
    } else {
      const codePoint = char.codePointAt(0) ?? 0;
      out += codePoint > 126 ? `&#${codePoint};` : char;
    }
  }
  return out;
}

export function htmlEntityDecode(input: string): string {
  // Delegating to the browser's own HTML parser via a <textarea> is the
  // standard, safe way to decode entities: textarea content is parsed as
  // text, never as markup, so this cannot execute scripts — it is not
  // equivalent to innerHTML on an element that renders.
  const textarea = document.createElement('textarea');
  textarea.innerHTML = input;
  return textarea.value;
}

// ---------- ROT13 ----------

export function rot13(input: string): string {
  return input.replace(/[a-zA-Z]/g, (char) => {
    const base = char <= 'Z' ? 65 : 97;
    return String.fromCharCode(((char.charCodeAt(0) - base + 13) % 26) + base);
  });
}

// ---------- Caesar cipher ----------

export function caesarEncode(input: string, shift: number): string {
  const normalizedShift = ((shift % 26) + 26) % 26;
  return input.replace(/[a-zA-Z]/g, (char) => {
    const base = char <= 'Z' ? 65 : 97;
    return String.fromCharCode(((char.charCodeAt(0) - base + normalizedShift) % 26) + base);
  });
}

export function caesarDecode(input: string, shift: number): string {
  return caesarEncode(input, -shift);
}

// ---------- XOR ----------

export function xorEncode(input: string, key: string): string {
  if (!key) throw new Error('XOR requires a non-empty key.');
  const data = textEncoder.encode(input);
  const keyBytes = textEncoder.encode(key);
  const out = new Uint8Array(data.length);
  for (let i = 0; i < data.length; i += 1) {
    out[i] = data[i] ^ keyBytes[i % keyBytes.length];
  }
  return Array.from(out, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function xorDecode(input: string, key: string): string {
  if (!key) throw new Error('XOR requires a non-empty key.');
  const cleaned = input.trim().replace(/\s+/g, '');
  if (!/^[0-9a-fA-F]*$/.test(cleaned) || cleaned.length % 2 !== 0) {
    throw new Error('XOR input must be hex-encoded bytes (even number of 0–9/a–f characters).');
  }
  const bytes = new Uint8Array(cleaned.length / 2);
  for (let i = 0; i < bytes.length; i += 1) bytes[i] = parseInt(cleaned.slice(i * 2, i * 2 + 2), 16);
  const keyBytes = textEncoder.encode(key);
  const out = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i += 1) out[i] = bytes[i] ^ keyBytes[i % keyBytes.length];
  try {
    return textDecoder.decode(out);
  } catch {
    throw new Error('Decoded bytes are not valid UTF-8 text — check the key.');
  }
}
