import React, { useState, useEffect } from 'react';
import { Box, Typography, TextField, InputAdornment, Link, CircularProgress } from '@mui/material';
import { Email, Lock } from '@mui/icons-material';
import { GlassContainer } from '../../components/common/GlassContainer';
import { NeonButton } from '../../components/common/NeonButton';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, selectAuthStatus } from '../../redux/AuthSlice';

export const LoginPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const status = useSelector(selectAuthStatus);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');

  const isLoading = status === 'loading';

  useEffect(() => {
    if (status === 'authenticated') navigate('/dashboard');
  }, [status, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    if (!email.trim() || !password) {
      setLocalError('Email and password are required.');
      return;
    }
    const result = await dispatch(loginUser({ username: email, password }));
    if (loginUser.fulfilled.match(result)) {
      navigate('/dashboard');
    }
    // On rejected: interceptor already toasted the backend message.
    // No inline rendering needed.
  };

  return (
    <Box sx={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'radial-gradient(circle at 30% 40%, #0a1f2e 0%, #03070f 90%)', p: 3,
    }}>
      <GlassContainer maxWidth="xs" sx={{ p: 4 }}>
        <Typography variant="h4" align="center" sx={{ color: '#00e5ff', mb: 3 }}>
          Login
        </Typography>
        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth label="Email or Username" variant="outlined" margin="normal"
            value={email} onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start"><Email sx={{ color: '#00e5ff' }} /></InputAdornment>
              )
            }}
          />
          <TextField
            fullWidth label="Password" type="password" variant="outlined" margin="normal"
            value={password} onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start"><Lock sx={{ color: '#69f0ae' }} /></InputAdornment>
              )
            }}
          />
          {localError && (
            <Typography color="error" variant="body2" sx={{ mt: 1 }}>
              {localError}
            </Typography>
          )}
          <NeonButton type="submit" fullWidth variant="contained" size="large"
            disabled={isLoading} sx={{ mt: 3 }}>
            {isLoading ? <CircularProgress size={24} sx={{ color: '#03070f' }} /> : 'Login'}
          </NeonButton>
        </form>
        <Typography align="center" sx={{ mt: 2, color: 'rgba(255,255,255,0.6)' }}>
          New? 
          {/* <Link to="/signup" style={{ color: '#69f0ae' }}>Sign Up</Link> */}
          <Link
            component="button"
            type="button"
            onClick={() => navigate('/signup')}
            sx={{
              color: '#00e5ff',
              textDecoration: 'none',
              fontWeight: 500,
              '&:hover': { textDecoration: 'underline' },
            }}
          >
            Sign Up
          </Link>
        </Typography>
      </GlassContainer>
    </Box>
  );
};