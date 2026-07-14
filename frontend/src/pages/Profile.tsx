import React from 'react';
import { Box, Card, CardContent, Typography, Avatar, Grid, Divider, Paper } from '@mui/material';
import Person from '@mui/icons-material/Person';
import Email from '@mui/icons-material/Email';
import BadgeIcon from '@mui/icons-material/Badge';
import Work from '@mui/icons-material/Work';
import Map from '@mui/icons-material/Map';
import DateRange from '@mui/icons-material/DateRange';
import { useSelector } from 'react-redux';
import { RootState } from '../store';

const Profile: React.FC = () => {
  const { name, email, role } = useSelector((state: RootState) => state.auth);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, maxWidth: 800 }}>
      {/* Title */}
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>
          User Profile
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
          Manage your account credentials and assignments
        </Typography>
      </Box>

      {/* Main card */}
      <Card sx={{ borderRadius: 4 }}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 4 }}>
            <Avatar 
              sx={{ 
                bgcolor: 'primary.main', 
                width: 80, 
                height: 80, 
                fontSize: '2rem', 
                fontWeight: 700 
              }}
            >
              {name ? name.split(' ').map(n => n[0]).join('') : 'MR'}
            </Avatar>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 800 }}>
                {name || 'Medical Representative'}
              </Typography>
              <Typography variant="subtitle1" color="primary" sx={{ fontWeight: 600 }}>
                {role || 'Life Sciences Field Executive'}
              </Typography>
            </Box>
          </Box>

          <Divider sx={{ my: 3 }} />

          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <Email color="action" />
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block' }}>
                    Email Address
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {email || 'rep@lifesciences.com'}
                  </Typography>
                </Box>
              </Box>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <BadgeIcon color="action" />
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block' }}>
                    System Role
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {role || 'Medical Representative'}
                  </Typography>
                </Box>
              </Box>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <Map color="action" />
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block' }}>
                    Assigned Territory
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {role === 'Admin' ? 'Global' : 'North-West Metro Area'}
                  </Typography>
                </Box>
              </Box>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <DateRange color="action" />
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block' }}>
                    Member Since
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    Jan 2026
                  </Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      
      {/* Settings Summary Panel */}
      <Paper variant="outlined" sx={{ p: 3, borderRadius: 3, bgcolor: 'background.paper' }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.secondary', mb: 1 }}>
          Role-Based Access Control Information
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.5 }}>
          Your account is configured under the <strong>{role || 'Representative'}</strong> security group. Managers and Admin roles have expanded rights, including creating new HCP entries, downloading full audit trail reports, and deleting interaction log archives.
        </Typography>
      </Paper>
    </Box>
  );
};

export default Profile;
