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
import { PasswordRecoveryLab } from './modules/password-recovery/PasswordRecoveryLab';
import { HashcatReference } from './modules/reference/HashcatReference';
import { LocalWorkspace } from './modules/local-workspace/LocalWorkspace';
import { Education } from './modules/education/Education';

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
        <Route path="/password-recovery" element={<PasswordRecoveryLab />} />
        <Route path="/reference" element={<HashcatReference />} />
        <Route path="/local-workspace" element={<LocalWorkspace />} />
        <Route path="/education" element={<Education />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppLayout>
  );
}
