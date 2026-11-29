export interface BasicAuthResult {
  username: string;
  password: string;
}

/** Decodes an HTTP Basic Auth header value ("Basic <base64>" or just the
 * base64 part) into its username:password pair. Entirely local — nothing
 * typed here is transmitted or stored automatically. */
export function decodeBasicAuth(input: string): BasicAuthResult {
  const trimmed = input.trim().replace(/^Basic\s+/i, '');
  if (!trimmed) throw new Error('Nothing to decode.');
  let decoded: string;
  try {
    decoded = atob(trimmed);
  } catch {
    throw new Error('Not valid Base64.');
  }
  const colonIndex = decoded.indexOf(':');
  if (colonIndex === -1) {
    throw new Error('Decoded value has no ":" separator — not a standard user:pass Basic Auth payload.');
  }
  return { username: decoded.slice(0, colonIndex), password: decoded.slice(colonIndex + 1) };
}

export function encodeBasicAuth(username: string, password: string): string {
  return btoa(`${username}:${password}`);
}
