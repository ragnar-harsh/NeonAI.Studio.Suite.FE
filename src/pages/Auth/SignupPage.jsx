import React, { useState } from 'react';
import { Box, Typography, TextField, InputAdornment, Link, CircularProgress } from '@mui/material';
import { AccountCircle, Email, Lock, AlternateEmail } from '@mui/icons-material';
import { GlassContainer } from '../../components/common/GlassContainer';
import { NeonButton } from '../../components/common/NeonButton';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser } from '../../redux/AuthSlice';
import { selectAuthStatus, selectAuthError } from '../../redux/AuthSlice';

export const SignupPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const status = useSelector(selectAuthStatus);
  const serverError = useSelector(selectAuthError);

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');

  const isLoading = status === 'loading';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');

    // Basic client-side validation
    if (!name.trim() || !username.trim() || !email.trim() || !password) {
      setLocalError('All fields are required.');
      return;
    }
    if (password.length < 8) {
      setLocalError('Password must be at least 8 characters.');
      return;
    }

    const result = await dispatch(registerUser({ name, username, email, password }));
    if (registerUser.fulfilled.match(result)) {
      // registerUser thunk populates user if backend returned tokens;
      // otherwise redirect to login.
      navigate('/dashboard');
    }
  };

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      background: 'radial-gradient(circle at 70% 30%, #0a1f2e 0%, #03070f 90%)',
      p: 3
    }}>
      <GlassContainer maxWidth="xs" sx={{ p: 4 }}>
        <Typography variant="h4" align="center" sx={{ color: '#69f0ae', mb: 3 }}>
          Sign Up
        </Typography>
        <form onSubmit={handleSubmit}>
          <TextField 
            fullWidth label="Full Name" variant="outlined" margin="normal"
            value={name} onChange={(e) => setName(e.target.value)}
            disabled={isLoading}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <AccountCircle sx={{ color: '#69f0ae' }} />
                </InputAdornment>
              )
            }}
          />
          <TextField 
            fullWidth label="Username" variant="outlined" margin="normal"
            value={username} onChange={(e) => setUsername(e.target.value)}
            disabled={isLoading}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <AlternateEmail sx={{ color: '#69f0ae' }} />
                </InputAdornment>
              )
            }}
          />
          <TextField 
            fullWidth label="Email" variant="outlined" margin="normal"
            value={email} onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Email sx={{ color: '#00e5ff' }} />
                </InputAdornment>
              )
            }}
          />
          <TextField 
            fullWidth label="Password" type="password" variant="outlined" margin="normal"
            value={password} onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Lock sx={{ color: '#00e5ff' }} />
                </InputAdornment>
              )
            }}
          />
          {(localError || serverError) && (
            <Typography color="error" variant="body2" sx={{ mt: 1 }}>
              {localError || serverError}
            </Typography>
          )}
          <NeonButton 
            type="submit" fullWidth variant="contained" size="large"
            disabled={isLoading}
            sx={{ 
              mt: 3,
              background: 'linear-gradient(45deg, #69f0ae, #00c853)',
              boxShadow: '0 0 30px #69f0ae',
              '&:hover': { boxShadow: '0 0 50px #69f0ae' },
            }}
          >
            {isLoading ? <CircularProgress size={24} sx={{ color: '#03070f' }} /> : 'Create Account'}
          </NeonButton>
        </form>
        <Typography align="center" sx={{ mt: 2, color: 'rgba(255,255,255,0.6)' }}>
          Already have an account? <Link to="/login" style={{ color: '#00e5ff' }}>Login</Link>
        </Typography>
      </GlassContainer>
    </Box>
  );
};