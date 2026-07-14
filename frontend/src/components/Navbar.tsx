import React from 'react';
import { AppBar, Toolbar, Box, IconButton, Typography, Avatar, Badge, Tooltip } from '@mui/material';
import LightModeOutlined from '@mui/icons-material/LightModeOutlined';
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined';
import NotificationsNoneOutlined from '@mui/icons-material/NotificationsNoneOutlined';
import LogoutOutlined from '@mui/icons-material/LogoutOutlined';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { toggleDarkMode } from '../store/settingsSlice';
import { logout } from '../store/authSlice';
import { showNotification } from '../store/notificationSlice';

const Navbar: React.FC = () => {
  const dispatch = useDispatch();
  const { name, role } = useSelector((state: RootState) => state.auth);
  const { darkMode } = useSelector((state: RootState) => state.settings);

  const handleLogout = () => {
    dispatch(logout());
    dispatch(showNotification({ message: 'Logged out successfully', severity: 'success' }));
  };

  const getRoleBadgeColor = (userRole: string | null) => {
    switch (userRole) {
      case 'Admin': return 'error';
      case 'Manager': return 'warning';
      default: return 'primary';
    }
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        background: (theme) => theme.palette.mode === 'light' 
          ? 'rgba(248, 250, 252, 0.8)' 
          : 'rgba(15, 23, 42, 0.8)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid',
        borderColor: 'divider',
        color: 'text.primary',
        zIndex: (theme) => theme.zIndex.drawer + 1,
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', px: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, visibility: { xs: 'visible', sm: 'hidden' } }}>
          Life Sciences
        </Typography>
        <Box sx={{ display: { xs: 'none', sm: 'block' } }} />

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {/* Theme Toggle */}
          <Tooltip title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}>
            <IconButton onClick={() => dispatch(toggleDarkMode())} color="inherit">
              {darkMode ? <LightModeOutlined /> : <DarkModeOutlined />}
            </IconButton>
          </Tooltip>

          {/* Notifications */}
          <IconButton color="inherit">
            <Badge badgeContent={2} color="error">
              <NotificationsNoneOutlined />
            </Badge>
          </IconButton>

          {/* User Profile */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar 
              sx={{ 
                bgcolor: 'primary.main',
                fontWeight: 600,
                fontSize: '0.85rem',
                width: 36,
                height: 36
              }}
            >
              {name ? name.split(' ').map(n => n[0]).join('') : 'MR'}
            </Avatar>
            <Box sx={{ display: { xs: 'none', md: 'block' } }}>
              <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.1 }}>
                {name || 'Medical Rep'}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                {role || 'Representative'}
              </Typography>
            </Box>
          </Box>

          {/* Logout */}
          <Tooltip title="Log Out">
            <IconButton onClick={handleLogout} color="inherit" sx={{ ml: 1 }}>
              <LogoutOutlined />
            </IconButton>
          </Tooltip>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
