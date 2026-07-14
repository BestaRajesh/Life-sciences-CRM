import React from 'react';
import { Box, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Typography, Divider } from '@mui/material';
import { NavLink, useLocation } from 'react-router-dom';
import DashboardOutlined from '@mui/icons-material/DashboardOutlined';
import PeopleAltOutlined from '@mui/icons-material/PeopleAltOutlined';
import EditNoteOutlined from '@mui/icons-material/EditNoteOutlined';
import HistoryOutlined from '@mui/icons-material/HistoryOutlined';
import PersonOutlineOutlined from '@mui/icons-material/PersonOutlineOutlined';
import SettingsOutlined from '@mui/icons-material/SettingsOutlined';
import LocalHospital from '@mui/icons-material/LocalHospital';

const sidebarWidth = 260;

const menuItems = [
  { text: 'Dashboard', icon: <DashboardOutlined />, path: '/' },
  { text: 'HCP Module', icon: <PeopleAltOutlined />, path: '/hcps' },
  { text: 'Log Interaction', icon: <EditNoteOutlined />, path: '/log-interaction' },
  { text: 'Interaction History', icon: <HistoryOutlined />, path: '/history' },
  { text: 'Profile', icon: <PersonOutlineOutlined />, path: '/profile' },
  { text: 'Settings', icon: <SettingsOutlined />, path: '/settings' },
];

const Sidebar: React.FC = () => {
  const location = useLocation();

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: sidebarWidth,
        flexShrink: 0,
        [`& .MuiDrawer-paper`]: { 
          width: sidebarWidth, 
          boxSizing: 'border-box',
          borderRight: '1px solid',
          borderColor: 'divider',
          background: (theme) => theme.palette.mode === 'light' 
            ? 'rgba(255, 255, 255, 0.8)' 
            : 'rgba(30, 41, 59, 0.8)',
          backdropFilter: 'blur(12px)',
        },
      }}
    >
      <Box sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <LocalHospital color="primary" sx={{ fontSize: 32 }} />
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: '-0.025em', lineHeight: 1.2 }}>
            Life Sciences
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
            LIFE SCIENCES CRM
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ mx: 2, mb: 2 }} />

      <List sx={{ px: 2, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <ListItem key={item.text} disablePadding>
              <ListItemButton
                component={NavLink}
                to={item.path}
                sx={{
                  borderRadius: 2.5,
                  py: 1.25,
                  px: 2,
                  color: isActive ? 'primary.main' : 'text.secondary',
                  bgcolor: isActive 
                    ? (theme) => theme.palette.mode === 'light' ? 'rgba(13, 148, 136, 0.08)' : 'rgba(45, 212, 191, 0.08)' 
                    : 'transparent',
                  '&:hover': {
                    color: 'primary.main',
                    bgcolor: (theme) => theme.palette.mode === 'light' ? 'rgba(13, 148, 136, 0.04)' : 'rgba(45, 212, 191, 0.04)',
                    transform: 'translateX(4px)',
                  },
                  transition: 'all 0.2s ease',
                }}
              >
                <ListItemIcon sx={{ 
                  color: isActive ? 'primary.main' : 'text.secondary',
                  minWidth: 40 
                }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText 
                  primary={item.text} 
                  primaryTypographyProps={{ 
                    fontSize: '0.9rem', 
                    fontWeight: isActive ? 700 : 500 
                  }} 
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </Drawer>
  );
};

export default Sidebar;
export { sidebarWidth };
