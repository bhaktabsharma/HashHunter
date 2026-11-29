import { describe, expect, it } from 'vitest';
import { computeHash, HASH_ALGORITHMS, type HashAlgorithmId } from '../crypto/hashAlgorithms';

const encode = (s: string) => new TextEncoder().encode(s);

// Known-answer tests (KATs) against officially published test vectors:
// NIST FIPS 180-4 / RFC 3874 (SHA-1/2 family), NIST FIPS 202 (SHA-3 family),
// RFC 7693 Appendix A/B (BLAKE2b/BLAKE2s), and the BLAKE3 reference
// implementation's published test vectors. Each was independently confirmed
// against its published source before being hardcoded here — getting one of
// these wrong would make the test assert the wrong thing, which defeats the
// purpose of testing against known answers.
const KAT: Record<HashAlgorithmId, { input: string; expected: string }> = {
  MD5: { input: '', expected: 'd41d8cd98f00b204e9800998ecf8427e' },
  'SHA-1': { input: 'abc', expected: 'a9993e364706816aba3e25717850c26c9cd0d89d' },
  'SHA-224': { input: 'abc', expected: '23097d223405d8228642a477bda255b32aadbce4bda0b3f7e36c9da7' },
  'SHA-256': {
    input: 'abc',
    expected: 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
  },
  'SHA-384': {
    input: 'abc',
    expected:
      'cb00753f45a35e8bb5a03d699ac65007272c32ab0eded1631a8b605a43ff5bed8086072ba1e7cc2358baeca134c825a7',
  },
  'SHA-512': {
    input: 'abc',
    expected:
      'ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f',
  },
  'SHA3-256': {
    input: 'abc',
    expected: '3a985da74fe225b2045c172d6bd390bd855f086e3e9d525b46bfe24511431532',
  },
  'SHA3-512': {
    input: 'abc',
    expected:
      'b751850b1a57168a5693cd924b6b096e08f621827444f70d884f5d0240d2712e10e116e9192af3c91a7ec57647e3934057340b4cf408d5a56592f8274eec53f0',
  },
  'SHA-512/256': {
    input: 'abc',
    expected: '53048e2681941ef99b2e29b76b4c7dabe4c2d0c634fc6d46e0e2f13107e7af23',
  },
  BLAKE2b: {
    input: 'abc',
    expected:
      'ba80a53f981c4d0d6a2797b69f12f6e94c212f14685ac4b74b12bb6fdbffa2d17d87c5392aab792dc252d5de4533cc9518d38aa8dbf1925ab92386edd4009923',
  },
  BLAKE2s: {
    input: 'abc',
    expected: '508c5e8c327c14e2e1a72ba34eeb452f37458b209ed63a294d999b4c86675982',
  },
  BLAKE3: {
    input: 'abc',
    expected: '6437b3ac38465133ffb63b75273a8db548c558465d79db03fd359c6cd5bd9d85',
  },
};

describe('computeHash — known-answer tests', () => {
  for (const algo of HASH_ALGORITHMS) {
    const kat = KAT[algo.id];
    it(`${algo.id}(${JSON.stringify(kat.input)}) matches the published test vector`, async () => {
      const result = await computeHash(algo.id, encode(kat.input));
      expect(result).toBe(kat.expected);
    });
  }
});

describe('computeHash — structural properties', () => {
  for (const algo of HASH_ALGORITHMS) {
    it(`${algo.id} output is ${algo.digestBits / 4} lowercase hex characters`, async () => {
      const result = await computeHash(algo.id, encode('any input'));
      expect(result).toMatch(/^[0-9a-f]+$/);
      expect(result).toHaveLength(algo.digestBits / 4);
    });

    it(`${algo.id} is deterministic`, async () => {
      const data = encode('determinism check');
      const first = await computeHash(algo.id, data);
      const second = await computeHash(algo.id, data);
      expect(first).toBe(second);
    });

    it(`${algo.id} produces different output for different input`, async () => {
      const a = await computeHash(algo.id, encode('input a'));
      const b = await computeHash(algo.id, encode('input b'));
      expect(a).not.toBe(b);
    });
  }
});
