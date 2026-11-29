import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './app/layout/AppLayout';
import { Dashboard } from './modules/dashboard/Dashboard';
import { HashGenerator } from './modules/hash-generator/HashGenerator';
import { HashIdentifier } from './modules/hash-identifier/HashIdentifier';
import { HashAnalyzer } from './modules/hash-analyzer/HashAnalyzer';
import { EncodingLab } from './modules/encoding-lab/EncodingLab';
import { PasswordSecurityLab } from './modules/password-security/PasswordSecurityLab';
import { FileIntegrity } from './modules/file-integrity/FileIntegrity';
import { CryptographyLab } from './modules/cryptography-lab/CryptographyLab';
import { SecurityResearch } from './modules/security-research/SecurityResearch';

export default function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/hash-generator" element={<HashGenerator />} />
        <Route path="/hash-identifier" element={<HashIdentifier />} />
        <Route path="/hash-analyzer" element={<HashAnalyzer />} />
        <Route path="/encoding-lab" element={<EncodingLab />} />
        <Route path="/password-security" element={<PasswordSecurityLab />} />
        <Route path="/file-integrity" element={<FileIntegrity />} />
        <Route path="/cryptography-lab" element={<CryptographyLab />} />
        <Route path="/security-research" element={<SecurityResearch />} />
        {/* Password Recovery Lab, the Hashcat/wordlist reference center,
            the education playground, and the local workspace are scheduled
            for a later phase — see docs/ARCHITECTURE.md — and are
            intentionally not routed yet rather than routed to a fake or
            placeholder screen. */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppLayout>
  );
}
