import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { useSelector } from 'react-redux';
import { RootState } from './store';
import { getDesignTokens } from './theme';

import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import HCPModule from './pages/HCPModule';
import LogInteraction from './pages/LogInteraction';
import InteractionHistory from './pages/InteractionHistory';
import Profile from './pages/Profile';
import Settings from './pages/Settings';

const App: React.FC = () => {
  const { darkMode } = useSelector((state: RootState) => state.settings);

  // Re-generate custom theme whenever dark mode is toggled
  const theme = React.useMemo(() => {
    return createTheme(getDesignTokens(darkMode ? 'dark' : 'light'));
  }, [darkMode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          {/* Public Route */}
          <Route path="/login" element={<Login />} />

          {/* Secure Routes */}
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="hcps" element={<HCPModule />} />
            <Route path="log-interaction" element={<LogInteraction />} />
            <Route path="history" element={<InteractionHistory />} />
            <Route path="profile" element={<Profile />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
};

export default App;
