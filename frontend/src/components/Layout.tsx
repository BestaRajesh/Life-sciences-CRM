import React from 'react';
import { Box, CssBaseline, Toolbar } from '@mui/material';
import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import Sidebar, { sidebarWidth } from './Sidebar';
import Navbar from './Navbar';
import Toast from './Toast';

const Layout: React.FC = () => {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <CssBaseline />
      
      {/* Sidebar */}
      <Sidebar />

      {/* Main View Area */}
      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', width: `calc(100% - ${sidebarWidth}px)` }}>
        <Navbar />
        
        <Box 
          component="main" 
          sx={{ 
            flexGrow: 1, 
            p: 4, 
            display: 'flex', 
            flexDirection: 'column',
            gap: 3,
            overflowY: 'auto'
          }}
        >
          <Outlet />
        </Box>
      </Box>

      {/* Global Toast Alerts */}
      <Toast />
    </Box>
  );
};

export default Layout;
