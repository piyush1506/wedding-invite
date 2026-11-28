import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { DashboardPage } from './components/DashboardPage';
import { GuestInvitationPage } from './components/GuestInvitationPage';

export const App: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/invite/:eventId/:guestId" element={<GuestInvitationPage />} />
      <Route path="/invitation/:eventId/:guestId" element={<GuestInvitationPage />} />
      <Route path="*" element={<Navigate to="/invite/XUMR1/13W" replace />} />
    </Routes>
  );
};

export default App;
