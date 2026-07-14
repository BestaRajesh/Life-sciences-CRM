import React, { useEffect, useState } from 'react';
import { Box, Grid, Card, CardContent, Typography, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Chip } from '@mui/material';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as ChartTooltip, Legend, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell
} from 'recharts';
import TrendingUp from '@mui/icons-material/TrendingUp';
import PeopleAlt from '@mui/icons-material/PeopleAlt';
import Alarm from '@mui/icons-material/Alarm';
import EmojiEmotions from '@mui/icons-material/EmojiEmotions';
import ArrowForward from '@mui/icons-material/ArrowForward';
import AutoAwesome from '@mui/icons-material/AutoAwesome';
import { useNavigate } from 'react-router-dom';
import API from '../utils/api';

const COLORS = ['#0d9488', '#f59e0b', '#ef4444'];

// Mock analytics data in case DB has few records
const visitTrendsData = [
  { month: 'Jan', visits: 12 },
  { month: 'Feb', visits: 19 },
  { month: 'Mar', visits: 24 },
  { month: 'Apr', visits: 18 },
  { month: 'May', visits: 32 },
  { month: 'Jun', visits: 28 },
  { month: 'Jul', visits: 38 },
];

const productDiscussionsData = [
  { name: 'CardioPlus', discussions: 45 },
  { name: 'NeuroMax', discussions: 30 },
  { name: 'GlycaCare', discussions: 25 },
  { name: 'OncoFree', discussions: 15 },
  { name: 'RespiClear', discussions: 18 },
];

const sentimentData = [
  { name: 'Positive', value: 65 },
  { name: 'Neutral', value: 25 },
  { name: 'Negative', value: 10 },
];

const topReps = [
  { name: 'Besta Rajesh', visits: 42, followUps: 8, rating: '96%' },
  { name: 'Sarah Representative', visits: 35, followUps: 5, rating: '94%' },
  { name: 'Alex Johnson', visits: 29, followUps: 4, rating: '91%' },
];

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [dbVisits, setDbVisits] = useState(0);

  useEffect(() => {
    // Attempt to load current user interactions to count them
    API.get('/api/interactions')
      .then(res => {
        if (Array.isArray(res.data)) {
          setDbVisits(res.data.length);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {/* Title block */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>
            CRM Analytics Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
            Real-time insights and field activities overview
          </Typography>
        </Box>
        <Button 
          variant="contained" 
          color="primary"
          startIcon={<TrendingUp />}
          onClick={() => navigate('/log-interaction')}
          sx={{ borderRadius: 3, boxShadow: '0 4px 12px 0 rgba(13, 148, 136, 0.25)' }}
        >
          New Interaction
        </Button>
      </Box>

      {/* KPI Grid */}
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 3 }}>
              <Box sx={{ bgcolor: 'rgba(13, 148, 136, 0.1)', color: 'primary.main', p: 1.5, borderRadius: 3 }}>
                <PeopleAlt sx={{ fontSize: 28 }} />
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Total HCP Visits
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 800 }}>
                  {142 + dbVisits}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 3 }}>
              <Box sx={{ bgcolor: 'rgba(79, 70, 229, 0.1)', color: 'secondary.main', p: 1.5, borderRadius: 3 }}>
                <TrendingUp sx={{ fontSize: 28 }} />
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Monthly Visits
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 800 }}>
                  {38 + dbVisits}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 3 }}>
              <Box sx={{ bgcolor: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', p: 1.5, borderRadius: 3 }}>
                <Alarm sx={{ fontSize: 28 }} />
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Pending Follow-ups
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 800 }}>
                  14
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 3 }}>
              <Box sx={{ bgcolor: 'rgba(45, 212, 191, 0.1)', color: '#0d9488', p: 1.5, borderRadius: 3 }}>
                <EmojiEmotions sx={{ fontSize: 28 }} />
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                  HCP Sentiment Score
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 800 }}>
                  84% Pos
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Charts */}
      <Grid container spacing={3}>
        {/* Visit Trends Line Chart */}
        <Grid item xs={12} md={8}>
          <Card sx={{ p: 2 }}>
            <CardContent sx={{ height: 350 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                Visit Trends (Last 7 Months)
              </Typography>
              <ResponsiveContainer width="100%" height="85%">
                <LineChart data={visitTrendsData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <ChartTooltip />
                  <Line type="monotone" dataKey="visits" stroke="#0d9488" strokeWidth={3} dot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Sentiment distribution Pie Chart */}
        <Grid item xs={12} md={4}>
          <Card sx={{ p: 2 }}>
            <CardContent sx={{ height: 350, display: 'flex', flexDirection: 'column' }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                Sentiment Distribution
              </Typography>
              <Box sx={{ flexGrow: 1, minHeight: 180, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={sentimentData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {sentimentData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <ChartTooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-around', mt: 2 }}>
                {sentimentData.map((entry, idx) => (
                  <Box key={entry.name} sx={{ textAlign: 'center' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block' }}>
                      {entry.name}
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 800, color: COLORS[idx] }}>
                      {entry.value}%
                    </Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Second Charts / Grids Row */}
      <Grid container spacing={3}>
        {/* Product Discussions Bar Chart */}
        <Grid item xs={12} md={6}>
          <Card sx={{ p: 2 }}>
            <CardContent sx={{ height: 350 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                Product Discussions Frequency
              </Typography>
              <ResponsiveContainer width="100%" height="85%">
                <BarChart data={productDiscussionsData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <ChartTooltip />
                  <Bar dataKey="discussions" fill="#4f46e5" radius={[6, 6, 0, 0]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* AI Insights & Alerts Panel */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%', p: 2, display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <AutoAwesome color="primary" />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  AI Insights & Action Items
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, flexGrow: 1 }}>
                <Box 
                  sx={{ 
                    bgcolor: (theme) => theme.palette.mode === 'light' ? 'rgba(13, 148, 136, 0.04)' : 'rgba(45, 212, 191, 0.04)',
                    borderLeft: '4px solid',
                    borderColor: 'primary.main',
                    p: 2, 
                    borderRadius: 2
                  }}
                >
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main', mb: 0.5 }}>
                    Clinical Proof Request Trend
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    3 doctors recently requested additional trial data on CardioPlus safety profiles in the West and North territories. Suggest supplying clinical trial flyers.
                  </Typography>
                </Box>

                <Box 
                  sx={{ 
                    bgcolor: (theme) => theme.palette.mode === 'light' ? 'rgba(79, 70, 229, 0.04)' : 'rgba(129, 140, 248, 0.04)',
                    borderLeft: '4px solid',
                    borderColor: 'secondary.main',
                    p: 2, 
                    borderRadius: 2
                  }}
                >
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'secondary.main', mb: 0.5 }}>
                    Objections Flagged
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Dr. Iyer raised questions regarding price reimbursement options for GlycaCare. Recommend updating the product detail guidelines in the MR dashboard.
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Top Representatives Grid */}
      <Card sx={{ p: 2 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Top Performing Representatives
            </Typography>
            <Button size="small" endIcon={<ArrowForward />} sx={{ fontWeight: 600 }}>
              View All Reps
            </Button>
          </Box>
          <TableContainer component={Paper} elevation={0} sx={{ border: 'none' }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Representative</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700 }}>Total HCP Visits</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700 }}>Pending Follow-ups</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700 }}>HCP Satisfaction Rate</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {topReps.map((rep) => (
                  <TableRow key={rep.name} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                    <TableCell component="th" scope="row" sx={{ fontWeight: 600 }}>
                      {rep.name}
                    </TableCell>
                    <TableCell align="center">{rep.visits}</TableCell>
                    <TableCell align="center">{rep.followUps}</TableCell>
                    <TableCell align="center" sx={{ color: 'primary.main', fontWeight: 700 }}>{rep.rating}</TableCell>
                    <TableCell align="right">
                      <Chip label="On Track" color="success" size="small" sx={{ borderRadius: '8px', fontWeight: 600 }} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Dashboard;
