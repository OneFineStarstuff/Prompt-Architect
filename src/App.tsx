import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { GovernanceProvider } from './contexts/GovernanceContext';
import { GienLayout } from './components/layout/GienLayout';

import { DashboardPage } from './pages/DashboardPage';
import { RiskIndicesPage } from './pages/RiskIndicesPage';
import { ComplianceMatrixPage } from './pages/ComplianceMatrixPage';
import { GovernanceStacksPage } from './pages/GovernanceStacksPage';
import { ControlDomainsPage } from './pages/ControlDomainsPage';
import { CryptographicIntegrityPage } from './pages/CryptographicIntegrityPage';
import { DigitalTwinPage } from './pages/DigitalTwinPage';
import { ScenarioPlannerPage } from './pages/ScenarioPlannerPage';
import { ConstitutionalPage } from './pages/ConstitutionalPage';
import { SubmissionPackagesPage } from './pages/SubmissionPackagesPage';
import { LongHorizonPage } from './pages/LongHorizonPage';
import { GovernanceReportPage } from './pages/GovernanceReportPage';
import { EAIPInteroperability } from './pages/EAIPInteroperability';

import { PersonaProvider } from './contexts/PersonaContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './components/ui/Toast';
import { PromptArchitect } from './pages/PromptArchitect';

function App() {
  return (
    <ThemeProvider>
      <GovernanceProvider>
        <PersonaProvider>
          <ToastProvider>
            <BrowserRouter>
              <Routes>
            <Route path="/" element={<GienLayout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="risk-indices" element={<RiskIndicesPage />} />
              <Route path="compliance" element={<ComplianceMatrixPage />} />
              <Route path="governance-stacks" element={<GovernanceStacksPage />} />
              <Route path="control-domains" element={<ControlDomainsPage />} />
              <Route path="cryptographic-integrity" element={<CryptographicIntegrityPage />} />
              <Route path="digital-twin" element={<DigitalTwinPage />} />
              <Route path="scenario-planner" element={<ScenarioPlannerPage />} />
              <Route path="constitutional" element={<ConstitutionalPage />} />
              <Route path="prompt-architect" element={<PromptArchitect />} />
              <Route path="submission-packages" element={<SubmissionPackagesPage />} />
              <Route path="long-horizon" element={<LongHorizonPage />} />
              <Route path="governance-report" element={<GovernanceReportPage />} />
              <Route path="eaip" element={<EAIPInteroperability />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
          </ToastProvider>
        </PersonaProvider>
      </GovernanceProvider>
    </ThemeProvider>
  );
}

export default App;
