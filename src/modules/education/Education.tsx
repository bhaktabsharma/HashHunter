import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { AvalancheDemo } from './AvalancheDemo';
import { SaltingDemo } from './SaltingDemo';
import { CollisionDemo } from './CollisionDemo';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="glass-panel space-y-3 p-5">
      <h2 className="text-base font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function ConceptLink({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-1 text-xs font-medium text-brand-blue-deep hover:underline dark:text-brand-blue"
    >
      Try it live <ArrowRight size={12} />
      <span className="sr-only">{label}</span>
    </Link>
  );
}

export function Education() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold tracking-tight">Hash Playground & Education</h1>
        <p className="mt-1 text-sm text-ink-secondary dark:text-ink-secondary-dark">
          Short explanations paired with real, live demonstrations — every number on this page
          comes from an actual computation, not a canned example.
        </p>
      </header>

      <Section title="Hashing vs. encryption vs. encoding">
        <div className="grid gap-3 text-xs sm:grid-cols-3">
          <div className="rounded-lg bg-black/[0.02] p-3 dark:bg-white/[0.03]">
            <p className="mb-1 font-semibold">Hashing</p>
            <p className="text-ink-secondary dark:text-ink-secondary-dark">
              One-way. Same input always gives the same output, but the output can't be
              reversed back to the input. Used to verify integrity or store passwords without
              keeping the original.
            </p>
          </div>
          <div className="rounded-lg bg-black/[0.02] p-3 dark:bg-white/[0.03]">
            <p className="mb-1 font-semibold">Encryption</p>
            <p className="text-ink-secondary dark:text-ink-secondary-dark">
              Two-way, with a key. Ciphertext can be decrypted back to the original plaintext —
              but only by someone holding the right key. Used for confidentiality.
            </p>
          </div>
          <div className="rounded-lg bg-black/[0.02] p-3 dark:bg-white/[0.03]">
            <p className="mb-1 font-semibold">Encoding</p>
            <p className="text-ink-secondary dark:text-ink-secondary-dark">
              Two-way, no key needed — just a known, reversible transform (Base64, hex, URL
              encoding). Anyone can decode it. Used for safe transport/display, never secrecy.
            </p>
          </div>
        </div>
      </Section>

      <Section title="The avalanche effect">
        <AvalancheDemo />
      </Section>

      <Section title="Salted hashing">
        <SaltingDemo />
      </Section>

      <Section title="Hash collisions and the birthday paradox">
        <CollisionDemo />
      </Section>

      <Section title="Dictionary attacks, brute-force, and rainbow tables">
        <div className="space-y-3 text-sm">
          <p>
            <strong>Dictionary attacks</strong> hash a list of likely candidate passwords (real
            words, leaked passwords, common patterns) and check each against a target hash — far
            faster than trying every possible string, because attackers try likely answers first.
          </p>
          <p>
            <strong>Brute-force</strong> tries every possible combination of characters up to
            some length, guaranteed to eventually succeed but exponentially slower as length
            grows — a big part of why longer passwords matter so much more than complex ones.
          </p>
          <p>
            <strong>Rainbow tables</strong> are precomputed hash→plaintext lookup tables, trading
            storage space for speed — they let an attacker reverse a hash almost instantly
            <em> if</em> it was never salted. A unique salt per password defeats them entirely
            (see the salting demo above), because the attacker would need a separate precomputed
            table for every possible salt.
          </p>
          <ConceptLink to="/password-recovery" label="Password Recovery Lab" />
        </div>
      </Section>

      <Section title="Password hashing algorithms, HMAC, and key derivation">
        <div className="space-y-2 text-sm">
          <p>
            Fast general-purpose hashes (MD5, SHA-256) are the wrong tool for storing passwords —
            their speed is exactly what makes them easy to brute-force. Purpose-built password
            hashes (bcrypt, scrypt, Argon2) and key-derivation functions (PBKDF2) are
            deliberately slow and tunable instead.
          </p>
          <p>
            <strong>HMAC</strong> combines a hash function with a secret key to prove both
            integrity <em>and</em> authenticity — unlike a plain hash, which anyone can
            recompute, only someone holding the key can produce a valid HMAC.
          </p>
          <div className="flex flex-wrap gap-3">
            <ConceptLink to="/password-security" label="Password Security Lab" />
            <ConceptLink to="/cryptography-lab" label="Cryptography Lab" />
          </div>
        </div>
      </Section>
    </div>
  );
}
