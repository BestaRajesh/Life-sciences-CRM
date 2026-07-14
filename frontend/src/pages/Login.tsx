import React, { useState } from 'react';
import { Box, Card, TextField, Button, Typography, Container, InputAdornment, IconButton, CircularProgress, Chip } from '@mui/material';
import { EmailOutlined, LockOutlined, Visibility, VisibilityOff, LocalHospital } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, useNavigate } from 'react-router-dom';
import { RootState } from '../store';
import { loginStart, loginSuccess, loginFailure } from '../store/authSlice';
import { showNotification } from '../store/notificationSlice';
import API from '../utils/api';

const Login: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading } = useSelector((state: RootState) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      dispatch(showNotification({ message: 'Please enter both email and password', severity: 'warning' }));
      return;
    }

    dispatch(loginStart());
    try {
      // API expects form-urlencoded for OAuth2PasswordRequestForm
      const formData = new URLSearchParams();
      formData.append('username', email);
      formData.append('password', password);

      const response = await API.post('/api/auth/login', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });

      const { access_token, role, name, email: userEmail } = response.data;
      dispatch(loginSuccess({ token: access_token, role, name, email: userEmail }));
      dispatch(showNotification({ message: `Welcome back, ${name}!`, severity: 'success' }));
      navigate('/');
    } catch (err: any) {
      const errMsg = err.response?.data?.detail || 'Login failed';
      dispatch(loginFailure(errMsg));
      dispatch(showNotification({ message: errMsg, severity: 'error' }));
    }
  };

  const handleQuickLogin = (emailVal: string, passVal: string) => {
    setEmail(emailVal);
    setPassword(passVal);
  };

  return (
    <Box 
      sx={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: (theme) => theme.palette.mode === 'light'
          ? 'radial-gradient(circle at 10% 20%, rgb(238, 252, 250) 0%, rgb(244, 247, 251) 90.7%)'
          : 'radial-gradient(circle at 10% 20%, rgb(15, 23, 42) 0%, rgb(8, 12, 24) 90.7%)',
        p: 2
      }}
    >
      <Container maxWidth="sm">
        <Card 
          sx={{ 
            p: 5, 
            borderRadius: 5, 
            boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
            backdropFilter: 'blur(16px)',
            background: (theme) => theme.palette.mode === 'light' ? 'rgba(255, 255, 255, 0.9)' : 'rgba(30, 41, 59, 0.8)',
            border: (theme) => theme.palette.mode === 'light' ? '1px solid rgba(255,255,255,0.7)' : '1px solid rgba(255,255,255,0.05)'
          }}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 4 }}>
            <Box 
              sx={{ 
                bgcolor: 'primary.main', 
                color: 'white', 
                p: 2, 
                borderRadius: 4, 
                mb: 2,
                display: 'inline-flex',
                boxShadow: '0 10px 15px -3px rgba(13, 148, 136, 0.4)'
              }}
            >
              <LocalHospital sx={{ fontSize: 36 }} />
            </Box>
            <Typography variant="h5" align="center" sx={{ fontWeight: 800 }}>
              Life Sciences CRM
            </Typography>
            <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 0.5, fontWeight: 500 }}>
              Life Sciences Interaction Management
            </Typography>
          </Box>

          <form onSubmit={handleLoginSubmit}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <TextField
                label="Email Address"
                variant="outlined"
                fullWidth
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailOutlined color="action" />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                label="Password"
                type={showPassword ? 'text' : 'password'}
                variant="outlined"
                fullWidth
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlined color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Button 
                type="submit" 
                variant="contained" 
                color="primary" 
                size="large"
                fullWidth
                disabled={loading}
                sx={{ 
                  py: 1.5, 
                  fontSize: '1rem', 
                  borderRadius: 3,
                  boxShadow: '0 4px 14px 0 rgba(13, 148, 136, 0.3)'
                }}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
              </Button>
            </Box>
          </form>

          {/* Quick Login Section */}
          <Box sx={{ mt: 4 }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5, fontWeight: 600, textAlign: 'center' }}>
              QUICK LOGIN PRESETS (TESTING)
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'center' }}>
              <Chip 
                label="Medical Rep" 
                onClick={() => handleQuickLogin('rep@lifesciences.com', 'rep123')}
                color="primary"
                variant="outlined"
                sx={{ borderRadius: '8px', fontWeight: 600 }}
              />
              <Chip 
                label="Manager" 
                onClick={() => handleQuickLogin('manager@lifesciences.com', 'manager123')}
                color="warning"
                variant="outlined"
                sx={{ borderRadius: '8px', fontWeight: 600 }}
              />
              <Chip 
                label="Admin" 
                onClick={() => handleQuickLogin('admin@lifesciences.com', 'admin123')}
                color="error"
                variant="outlined"
                sx={{ borderRadius: '8px', fontWeight: 600 }}
              />
            </Box>
          </Box>
        </Card>
      </Container>
    </Box>
  );
};

export default Login;
