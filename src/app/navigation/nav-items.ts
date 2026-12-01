import type { LucideIcon } from 'lucide-react';
import {
  Binary,
  BookOpen,
  FileSearch,
  Fingerprint,
  FolderHeart,
  GraduationCap,
  Hash,
  KeyRound,
  LayoutDashboard,
  Lock,
  ScanSearch,
  ShieldCheck,
  Terminal,
} from 'lucide-react';

export interface NavItem {
  id: string;
  label: string;
  path: string;
  description: string;
  icon: LucideIcon;
  /** Modules not yet implemented are still listed (so the roadmap is honest
   * and discoverable) but are visually marked and disabled until shipped. */
  status: 'available' | 'planned';
}

export const navItems: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    path: '/',
    description: 'Overview, quick access and recent activity.',
    icon: LayoutDashboard,
    status: 'available',
  },
  {
    id: 'hash-generator',
    label: 'Hash Generator',
    path: '/hash-generator',
    description: 'Generate MD5, SHA-1/2/3, BLAKE2 and BLAKE3 hashes from text or files.',
    icon: Hash,
    status: 'available',
  },
  {
    id: 'hash-identifier',
    label: 'Hash Identifier',
    path: '/hash-identifier',
    description: 'Identify likely hash formats from structure, length and prefix.',
    icon: Fingerprint,
    status: 'available',
  },
  {
    id: 'hash-analyzer',
    label: 'Hash Analyzer',
    path: '/hash-analyzer',
    description: 'Batch-analyze hash lists: dedupe, group and profile a dataset.',
    icon: ScanSearch,
    status: 'available',
  },
  {
    id: 'password-recovery',
    label: 'Password Recovery Lab',
    path: '/password-recovery',
    description: 'Authorized offline dictionary and mask/brute-force recovery testing via a Web Worker.',
    icon: KeyRound,
    status: 'available',
  },
  {
    id: 'encoding-lab',
    label: 'Encoding Lab',
    path: '/encoding-lab',
    description: 'Base64, hex, binary, URL, HTML entity, ROT13, Caesar and XOR encode/decode.',
    icon: Binary,
    status: 'available',
  },
  {
    id: 'file-integrity',
    label: 'File Integrity',
    path: '/file-integrity',
    description: 'Checksum files, verify against expected digests, and find duplicates.',
    icon: FileSearch,
    status: 'available',
  },
  {
    id: 'password-security',
    label: 'Password Security Lab',
    path: '/password-security',
    description: 'Strength analysis, password/passphrase generator, PBKDF2, salt & token tools.',
    icon: Lock,
    status: 'available',
  },
  {
    id: 'cryptography-lab',
    label: 'Cryptography Lab',
    path: '/cryptography-lab',
    description: 'AES-GCM, RSA-OAEP, HMAC, UUID generator and a PEM key format inspector.',
    icon: ShieldCheck,
    status: 'available',
  },
  {
    id: 'security-research',
    label: 'Security Research Utilities',
    path: '/security-research',
    description: 'JWT inspector, secret detector, hash format parser, cookie analyzer, Basic Auth decoder, and cracking command generators.',
    icon: Terminal,
    status: 'available',
  },
  {
    id: 'hashcat-reference',
    label: 'Hashcat & Wordlist Reference',
    path: '/reference',
    description: 'Browsable hash-type/mode reference and a local wordlist inspector.',
    icon: BookOpen,
    status: 'available',
  },
  {
    id: 'education',
    label: 'Hash Playground & Education',
    path: '/education',
    description: 'Interactive explainers: hashing vs encryption/encoding, avalanche effect, salting, collisions.',
    icon: GraduationCap,
    status: 'available',
  },
  {
    id: 'local-workspace',
    label: 'Local Workspace',
    path: '/local-workspace',
    description: 'Favorites, recently-used tools, and export/import/clear for local settings.',
    icon: FolderHeart,
    status: 'available',
  },
];
