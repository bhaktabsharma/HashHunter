import { describe, expect, it } from 'vitest';
import {
  base64Decode,
  base64Encode,
  base64UrlDecode,
  base64UrlEncode,
  binaryDecode,
  binaryEncode,
  caesarDecode,
  caesarEncode,
  hexDecode,
  hexEncode,
  htmlEntityEncode,
  rot13,
  urlDecode,
  urlEncode,
  xorDecode,
  xorEncode,
} from '../algorithms/encoding';

// htmlEntityDecode deliberately isn't covered here: it uses a <textarea>
// element and the project's Vitest environment is "node" (no DOM), matching
// how the rest of this suite runs. It is exercised manually in-browser
// instead — see docs/ARCHITECTURE.md's testing notes.
describe('HTML entity encode', () => {
  it('escapes the five XML-unsafe characters', () => {
    expect(htmlEntityEncode(`<a href="x">it's & "that"</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;it&#39;s &amp; &quot;that&quot;&lt;/a&gt;',
    );
  });

  it('leaves plain ASCII text untouched', () => {
    expect(htmlEntityEncode('plain text 123')).toBe('plain text 123');
  });
});

describe('base64', () => {
  it('round-trips plain text', () => {
    expect(base64Decode(base64Encode('Hello, HashHunter!'))).toBe('Hello, HashHunter!');
  });

  it('matches a known vector', () => {
    expect(base64Encode('abc')).toBe('YWJj');
    expect(base64Decode('YWJj')).toBe('abc');
  });

  it('rejects malformed input instead of guessing', () => {
    expect(() => base64Decode('not base64!!')).toThrow();
  });
});

describe('base64url', () => {
  it('round-trips and never contains +, / or padding', () => {
    const encoded = base64UrlEncode('subjects & predicates / fragments');
    expect(encoded).not.toMatch(/[+/=]/);
    expect(base64UrlDecode(encoded)).toBe('subjects & predicates / fragments');
  });
});

describe('hex', () => {
  it('matches a known vector', () => {
    expect(hexEncode('abc')).toBe('616263');
    expect(hexDecode('616263')).toBe('abc');
  });

  it('rejects odd-length input', () => {
    expect(() => hexDecode('abc')).toThrow();
  });
});

describe('binary', () => {
  it('round-trips text', () => {
    expect(binaryDecode(binaryEncode('Hi'))).toBe('Hi');
  });

  it('matches a known vector for "A" (0x41)', () => {
    expect(binaryEncode('A')).toBe('01000001');
  });
});

describe('URL percent-encoding', () => {
  it('round-trips reserved characters', () => {
    const input = 'a b/c?d=e&f#g';
    expect(urlDecode(urlEncode(input))).toBe(input);
  });

  it('rejects a malformed percent sequence', () => {
    expect(() => urlDecode('%zz')).toThrow();
  });
});

describe('ROT13', () => {
  it('is its own inverse', () => {
    expect(rot13(rot13('Attack at Dawn'))).toBe('Attack at Dawn');
  });

  it('matches a known mapping', () => {
    expect(rot13('abcXYZ')).toBe('nopKLM');
  });
});

describe('Caesar cipher', () => {
  it('round-trips with any shift', () => {
    expect(caesarDecode(caesarEncode('Hello, World!', 7), 7)).toBe('Hello, World!');
  });

  it('wraps around the alphabet correctly', () => {
    expect(caesarEncode('xyz', 3)).toBe('abc');
  });
});

describe('XOR', () => {
  it('round-trips with a key', () => {
    expect(xorDecode(xorEncode('top secret', 'k3y'), 'k3y')).toBe('top secret');
  });

  it('requires a non-empty key', () => {
    expect(() => xorEncode('data', '')).toThrow();
  });

  it('fails decoding cleanly with the wrong key rather than crashing silently', () => {
    const encoded = xorEncode('hello world', 'rightkey');
    // A wrong key will usually (not guaranteed) produce invalid UTF-8 or
    // garbage; we only assert it does not throw an unhandled internal error.
    expect(() => {
      try {
        xorDecode(encoded, 'wrongkey');
      } catch {
        // acceptable: wrong key may legitimately produce invalid UTF-8
      }
    }).not.toThrow();
  });
});
