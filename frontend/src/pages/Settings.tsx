import React from 'react';
import { Box, Card, CardContent, Typography, FormControlLabel, Switch, Divider, List, ListItem, ListItemText, ListItemSecondaryAction } from '@mui/material';
import LightMode from '@mui/icons-material/LightMode';
import DarkMode from '@mui/icons-material/DarkMode';
import Circle from '@mui/icons-material/Circle';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { toggleDarkMode } from '../store/settingsSlice';

const Settings: React.FC = () => {
  const dispatch = useDispatch();
  const { darkMode } = useSelector((state: RootState) => state.settings);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, maxWidth: 800 }}>
      {/* Title */}
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>
          System Settings
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
          Customize application visuals and preference settings
        </Typography>
      </Box>

      {/* Preferences Card */}
      <Card sx={{ borderRadius: 4 }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
            Visual Options
          </Typography>
          
          <List>
            <ListItem sx={{ px: 0 }}>
              <ListItemText 
                primary="Dynamic Dark Mode" 
                secondary="Toggle between dark slate color accents or soft-grey lighting mode"
              />
              <ListItemSecondaryAction>
                <Switch 
                  checked={darkMode}
                  onChange={() => dispatch(toggleDarkMode())}
                  color="primary"
                />
              </ListItemSecondaryAction>
            </ListItem>
            
            <Divider sx={{ my: 1 }} />
            
            <ListItem sx={{ px: 0 }}>
              <ListItemText 
                primary="In-App Sound Alerts" 
                secondary="Play audio notifications on interaction saves and AI compliance warnings"
              />
              <ListItemSecondaryAction>
                <Switch defaultChecked color="primary" />
              </ListItemSecondaryAction>
            </ListItem>

            <Divider sx={{ my: 1 }} />
            
            <ListItem sx={{ px: 0 }}>
              <ListItemText 
                primary="Auto-Extract Transcripts" 
                secondary="Automatically initiate LangGraph parsing after 3 seconds of typing idle time"
              />
              <ListItemSecondaryAction>
                <Switch defaultChecked={false} color="primary" />
              </ListItemSecondaryAction>
            </ListItem>
          </List>
        </CardContent>
      </Card>

      {/* System Status Card */}
      <Card sx={{ borderRadius: 4 }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
            Server Connections
          </Typography>
          <List>
            <ListItem sx={{ px: 0 }}>
              <ListItemText 
                primary="FastAPI Server Connection" 
                secondary="http://localhost:8000"
              />
              <ListItemSecondaryAction>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Circle color="success" sx={{ fontSize: 12 }} />
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'success.main' }}>
                    Connected
                  </Typography>
                </Box>
              </ListItemSecondaryAction>
            </ListItem>

            <Divider sx={{ my: 1 }} />

            <ListItem sx={{ px: 0 }}>
              <ListItemText 
                primary="LangGraph State Engine" 
                secondary="Version 1.2.9"
              />
              <ListItemSecondaryAction>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Circle color="success" sx={{ fontSize: 12 }} />
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'success.main' }}>
                    Active
                  </Typography>
                </Box>
              </ListItemSecondaryAction>
            </ListItem>

            <Divider sx={{ my: 1 }} />

            <ListItem sx={{ px: 0 }}>
              <ListItemText 
                primary="Groq API Model Handoff" 
                secondary="gemma2-9b-it (Mock Fallback enabled if key missing)"
              />
              <ListItemSecondaryAction>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Circle color="warning" sx={{ fontSize: 12 }} />
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'warning.main' }}>
                    Standby
                  </Typography>
                </Box>
              </ListItemSecondaryAction>
            </ListItem>
          </List>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Settings;
