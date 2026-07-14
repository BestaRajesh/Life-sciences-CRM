import React, { useEffect, useState } from 'react';
import { Box, Card, CardContent, Typography, TextField, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Dialog, DialogTitle, DialogContent, DialogActions, Grid, InputAdornment } from '@mui/material';
import SearchOutlined from '@mui/icons-material/SearchOutlined';
import AddOutlined from '@mui/icons-material/AddOutlined';
import Business from '@mui/icons-material/Business';
import LocalHospital from '@mui/icons-material/LocalHospital';
import Map from '@mui/icons-material/Map';
import Category from '@mui/icons-material/Category';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { setHCPs, addHCP, setLoading, setError } from '../store/hcpSlice';
import { showNotification } from '../store/notificationSlice';
import API from '../utils/api';

const HCPModule: React.FC = () => {
  const dispatch = useDispatch();
  const { role } = useSelector((state: RootState) => state.auth);
  const { hcps, loading } = useSelector((state: RootState) => state.hcp);

  const [searchQuery, setSearchQuery] = useState('');
  const [openDialog, setOpenDialog] = useState(false);

  // New HCP Form state
  const [name, setName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [hospital, setHospital] = useState('');
  const [territory, setTerritory] = useState('');
  const [saving, setSaving] = useState(false);

  const loadHCPs = async () => {
    dispatch(setLoading(true));
    try {
      const response = await API.get('/api/hcps');
      dispatch(setHCPs(response.data));
    } catch (err: any) {
      dispatch(setError(err.response?.data?.detail || 'Failed to fetch HCPs'));
    }
  };

  useEffect(() => {
    loadHCPs();
  }, []);

  const handleOpenDialog = () => {
    setName('');
    setSpecialty('');
    setHospital('');
    setTerritory('');
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleCreateHCP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !specialty || !hospital || !territory) {
      dispatch(showNotification({ message: 'Please fill in all fields', severity: 'warning' }));
      return;
    }

    setSaving(true);
    try {
      const response = await API.post('/api/hcps', {
        name,
        specialty,
        hospital,
        territory
      });
      dispatch(addHCP(response.data));
      dispatch(showNotification({ message: `HCP ${name} registered successfully!`, severity: 'success' }));
      handleCloseDialog();
    } catch (err: any) {
      const errMsg = err.response?.data?.detail || 'Failed to add HCP';
      dispatch(showNotification({ message: errMsg, severity: 'error' }));
    } finally {
      setSaving(false);
    }
  };

  const filteredHCPs = hcps.filter((hcp) => {
    const term = searchQuery.toLowerCase();
    return (
      hcp.name.toLowerCase().includes(term) ||
      hcp.specialty.toLowerCase().includes(term) ||
      hcp.hospital.toLowerCase().includes(term) ||
      hcp.territory.toLowerCase().includes(term)
    );
  });

  const canAddHCP = role === 'Admin' || role === 'Manager';

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {/* Title block */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>
            Healthcare Professionals (HCPs)
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
            Directory and portfolio of healthcare partners
          </Typography>
        </Box>
        {canAddHCP && (
          <Button 
            variant="contained" 
            color="primary"
            startIcon={<AddOutlined />}
            onClick={handleOpenDialog}
            sx={{ borderRadius: 3, boxShadow: '0 4px 12px 0 rgba(13, 148, 136, 0.25)' }}
          >
            Register HCP
          </Button>
        )}
      </Box>

      {/* Search Bar */}
      <Card sx={{ borderRadius: 4 }}>
        <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
          <TextField
            placeholder="Search HCP by name, specialty, hospital or territory..."
            variant="outlined"
            fullWidth
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchOutlined color="action" />
                </InputAdornment>
              ),
            }}
          />
        </CardContent>
      </Card>

      {/* HCP Table */}
      <Card sx={{ borderRadius: 4 }}>
        <CardContent sx={{ p: 0 }}>
          <TableContainer component={Paper} elevation={0} sx={{ border: 'none' }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>HCP Name</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Specialty</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Hospital / Institution</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Territory</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredHCPs.length > 0 ? (
                  filteredHCPs.map((hcp) => (
                    <TableRow key={hcp.id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                      <TableCell sx={{ fontWeight: 600 }}>{hcp.name}</TableCell>
                      <TableCell>{hcp.specialty}</TableCell>
                      <TableCell>{hcp.hospital}</TableCell>
                      <TableCell>{hcp.territory}</TableCell>
                      <TableCell align="right">
                        <Button 
                          variant="outlined" 
                          size="small" 
                          onClick={() => {
                            dispatch(showNotification({
                              message: `Consulting logs for ${hcp.name}...`,
                              severity: 'info'
                            }));
                          }}
                          sx={{ borderRadius: '8px', fontWeight: 600 }}
                        >
                          View Logs
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                      {loading ? 'Loading HCP directory...' : 'No Healthcare Professionals found matching search criteria.'}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Create HCP Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Register Healthcare Professional</DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={handleCreateHCP} sx={{ mt: 1 }}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  label="HCP Name"
                  placeholder="e.g. Dr. Sharma"
                  fullWidth
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LocalHospital color="action" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Specialty"
                  placeholder="e.g. Cardiology"
                  fullWidth
                  required
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Category color="action" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Hospital / Institution"
                  placeholder="e.g. Apollo Hospital"
                  fullWidth
                  required
                  value={hospital}
                  onChange={(e) => setHospital(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Business color="action" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Territory"
                  placeholder="e.g. North Territory"
                  fullWidth
                  required
                  value={territory}
                  onChange={(e) => setTerritory(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Map color="action" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={handleCloseDialog} color="inherit" sx={{ fontWeight: 600 }}>
            Cancel
          </Button>
          <Button 
            onClick={handleCreateHCP} 
            variant="contained" 
            color="primary"
            disabled={saving}
            sx={{ fontWeight: 600 }}
          >
            {saving ? 'Registering...' : 'Register'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default HCPModule;
