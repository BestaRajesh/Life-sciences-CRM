import React, { useEffect, useState } from 'react';
import { 
  Box, Card, CardContent, Typography, TextField, Table, TableBody, 
  TableCell, TableContainer, TableHead, TableRow, Paper, Button, Chip, 
  Dialog, DialogTitle, DialogContent, DialogActions, Grid, IconButton, Tooltip, InputAdornment
} from '@mui/material';
import SearchOutlined from '@mui/icons-material/SearchOutlined';
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';
import DeleteOutline from '@mui/icons-material/DeleteOutlined';
import AutoAwesome from '@mui/icons-material/AutoAwesome';
import CheckCircle from '@mui/icons-material/CheckCircle';
import Warning from '@mui/icons-material/Warning';
import CalendarMonth from '@mui/icons-material/CalendarMonth';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { setInteractions, deleteInteractionFromState, setLoading, setError } from '../store/interactionSlice';
import { showNotification } from '../store/notificationSlice';
import API from '../utils/api';

const InteractionHistory: React.FC = () => {
  const dispatch = useDispatch();
  const { role, email: userEmail } = useSelector((state: RootState) => state.auth);
  const { interactions, loading } = useSelector((state: RootState) => state.interaction);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInteraction, setSelectedInteraction] = useState<any>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const loadHistory = async () => {
    dispatch(setLoading(true));
    try {
      const response = await API.get('/api/interactions');
      dispatch(setInteractions(response.data));
    } catch (err: any) {
      dispatch(setError(err.response?.data?.detail || 'Failed to load interactions history'));
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleOpenDetail = (item: any) => {
    setSelectedInteraction(item);
    setDetailOpen(true);
  };

  const handleCloseDetail = () => {
    setDetailOpen(false);
    setSelectedInteraction(null);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this interaction log?")) return;

    try {
      await API.delete(`/api/interactions/${id}`);
      dispatch(deleteInteractionFromState(id));
      dispatch(showNotification({ message: 'Interaction deleted successfully', severity: 'success' }));
    } catch (err: any) {
      dispatch(showNotification({ message: 'Failed to delete interaction', severity: 'error' }));
    }
  };

  const filtered = interactions.filter((item) => {
    const term = searchQuery.toLowerCase();
    const hcpName = item.hcp?.name.toLowerCase() || '';
    const specialty = item.hcp?.specialty.toLowerCase() || '';
    const hospital = item.hcp?.hospital.toLowerCase() || '';
    const summary = item.ai_summary?.toLowerCase() || '';
    const notes = item.notes?.toLowerCase() || '';

    return (
      hcpName.includes(term) ||
      specialty.includes(term) ||
      hospital.includes(term) ||
      summary.includes(term) ||
      notes.includes(term)
    );
  });

  const getSentimentColor = (sentiment?: string) => {
    switch (sentiment) {
      case 'Positive': return 'success';
      case 'Negative': return 'error';
      default: return 'default';
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {/* Title block */}
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>
          Interaction History Logs
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
          Browse, inspect, and manage doctor interaction logs
        </Typography>
      </Box>

      {/* Search Filter */}
      <Card sx={{ borderRadius: 4 }}>
        <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
          <TextField
            placeholder="Search logs by HCP name, specialty, notes content, or products..."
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

      {/* History table */}
      <Card sx={{ borderRadius: 4 }}>
        <CardContent sx={{ p: 0 }}>
          <TableContainer component={Paper} elevation={0} sx={{ border: 'none' }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>HCP Doctor</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Visit Date</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Type</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>AI Summary Preview</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700 }}>Sentiment</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700 }}>Follow-up Date</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.length > 0 ? (
                  filtered.map((item) => {
                    const isOwner = item.created_by === userEmail;
                    const canDelete = role === 'Admin' || role === 'Manager' || isOwner;

                    return (
                      <TableRow key={item.id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                        <TableCell sx={{ fontWeight: 600 }}>
                          {item.hcp?.name || `HCP ID: ${item.hcp_id}`}
                          <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>
                            {item.hcp?.specialty} | {item.hcp?.hospital}
                          </Typography>
                        </TableCell>
                        <TableCell>{item.visit_date}</TableCell>
                        <TableCell>{item.visit_type}</TableCell>
                        <TableCell sx={{ maxWidth: 300, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {item.ai_summary || item.notes || 'No notes logged.'}
                        </TableCell>
                        <TableCell align="center">
                          <Chip 
                            label={item.sentiment || 'Neutral'} 
                            color={getSentimentColor(item.sentiment)} 
                            size="small" 
                            sx={{ borderRadius: '8px', fontWeight: 600 }}
                          />
                        </TableCell>
                        <TableCell align="center">
                          {item.follow_up_date ? (
                            <Chip 
                              icon={<CalendarMonth fontSize="small" />} 
                              label={item.follow_up_date} 
                              size="small" 
                              variant="outlined"
                              sx={{ borderRadius: '8px' }}
                            />
                          ) : (
                            <Typography variant="caption" color="text.secondary">-</Typography>
                          )}
                        </TableCell>
                        <TableCell align="right">
                          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                            <Tooltip title="View Details">
                              <IconButton color="primary" onClick={() => handleOpenDetail(item)}>
                                <VisibilityOutlined />
                              </IconButton>
                            </Tooltip>
                            {canDelete && (
                              <Tooltip title="Delete Log">
                                <IconButton color="error" onClick={() => handleDelete(item.id)}>
                                  <DeleteOutline />
                                </IconButton>
                              </Tooltip>
                            )}
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                      {loading ? 'Loading interaction history...' : 'No interaction records found.'}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={detailOpen} onClose={handleCloseDetail} maxWidth="md" fullWidth>
        {selectedInteraction && (
          <>
            <DialogTitle sx={{ fontWeight: 800, display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: 'background.default', borderBottom: '1px solid', borderColor: 'divider' }}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  Interaction Details with {selectedInteraction.hcp?.name || 'Doctor'}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                  Logged by {selectedInteraction.created_by} on {new Date(selectedInteraction.created_at).toLocaleDateString()}
                </Typography>
              </Box>
              <Chip 
                label={`Sentiment: ${selectedInteraction.sentiment || 'Neutral'}`} 
                color={getSentimentColor(selectedInteraction.sentiment)}
                sx={{ borderRadius: '8px', fontWeight: 700 }}
              />
            </DialogTitle>
            <DialogContent sx={{ p: 4 }}>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>HCP SPECIALTY & HOSPITAL</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600, mt: 0.5 }}>
                    {selectedInteraction.hcp?.specialty} at {selectedInteraction.hcp?.hospital}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={3}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>VISIT TYPE</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600, mt: 0.5 }}>{selectedInteraction.visit_type}</Typography>
                </Grid>
                <Grid item xs={12} sm={3}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>FOLLOW-UP DATE</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600, mt: 0.5, color: 'primary.main' }}>
                    {selectedInteraction.follow_up_date || 'No follow-up scheduled'}
                  </Typography>
                </Grid>

                <Grid item xs={12}>
                  <Divider sx={{ my: 1 }} />
                </Grid>

                {/* AI Summary Banner */}
                {selectedInteraction.ai_summary && (
                  <Grid item xs={12}>
                    <Paper 
                      elevation={0} 
                      sx={{ 
                        p: 2.5, 
                        borderRadius: 3, 
                        bgcolor: (theme) => theme.palette.mode === 'light' ? 'rgba(13, 148, 136, 0.05)' : 'rgba(45, 212, 191, 0.05)',
                        borderLeft: '4px solid',
                        borderColor: 'primary.main'
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <AutoAwesome color="primary" fontSize="small" />
                        <Typography variant="subtitle2" color="primary" sx={{ fontWeight: 800 }}>
                          AI Generated Summary
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
                        {selectedInteraction.ai_summary}
                      </Typography>
                    </Paper>
                  </Grid>
                )}

                <Grid item xs={12}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>DISCUSSION NOTES</Typography>
                  <Paper variant="outlined" sx={{ p: 2.5, mt: 1, borderRadius: 3, bgcolor: 'background.default' }}>
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                      {selectedInteraction.notes || 'No detailed discussion notes provided.'}
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 3, borderTop: '1px solid', borderColor: 'divider' }}>
              <Button onClick={handleCloseDetail} variant="contained" color="primary" sx={{ borderRadius: 2.5 }}>
                Close
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default InteractionHistory;


