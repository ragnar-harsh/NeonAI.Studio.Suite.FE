import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  InputAdornment,
  Link,
  CircularProgress,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from '@mui/material';
import {
  AccountCircle,
  Email,
  Lock,
  AlternateEmail,
  Badge,
} from '@mui/icons-material';
import { GlassContainer } from '../../components/common/GlassContainer';
import { NeonButton } from '../../components/common/NeonButton';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser } from '../../redux/AuthSlice';
import { selectAuthStatus, selectAuthError } from '../../redux/AuthSlice';

// Shared glassmorphism styling for form controls
const glassFieldSx = {
  '& .MuiOutlinedInput-root': {
    color: '#e0f7fa',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    borderRadius: 2,
    transition: 'all 0.25s ease',
    '& fieldset': {
      borderColor: 'rgba(105, 240, 174, 0.35)',
    },
    '&:hover fieldset': {
      borderColor: 'rgba(105, 240, 174, 0.65)',
    },
    '&.Mui-focused fieldset': {
      borderColor: '#69f0ae',
      boxShadow: '0 0 12px rgba(105, 240, 174, 0.45)',
    },
  },
  '& .MuiInputLabel-root': {
    color: 'rgba(224, 247, 250, 0.7)',
  },
  '& .MuiInputLabel-root.Mui-focused': {
    color: '#69f0ae',
  },
};

const glassSelectSx = {
  color: '#e0f7fa',
  backgroundColor: 'rgba(255, 255, 255, 0.06)',
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  borderRadius: 2,
  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: 'rgba(105, 240, 174, 0.35)',
  },
  '&:hover .MuiOutlinedInput-notchedOutline': {
    borderColor: 'rgba(105, 240, 174, 0.65)',
  },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: '#69f0ae',
    boxShadow: '0 0 12px rgba(105, 240, 174, 0.45)',
  },
  '& .MuiSvgIcon-root': {
    color: '#69f0ae',
  },
};

// Glassmorphism styling for the dropdown menu popup
const glassMenuProps = {
  PaperProps: {
    sx: {
      backgroundColor: 'rgba(10, 31, 46, 0.85)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      border: '1px solid rgba(105, 240, 174, 0.3)',
      borderRadius: 2,
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.55)',
      color: '#e0f7fa',
      '& .MuiMenuItem-root': {
        '&:hover': {
          backgroundColor: 'rgba(105, 240, 174, 0.15)',
        },
        '&.Mui-selected': {
          backgroundColor: 'rgba(105, 240, 174, 0.25)',
          '&:hover': {
            backgroundColor: 'rgba(105, 240, 174, 0.35)',
          },
        },
      },
    },
  },
};

const ROLES = [
  { value: 'Admin', label: 'Admin' },
  { value: 'Editor', label: 'Editor' },
  { value: 'Viewer', label: 'Viewer' },
];

export const SignupPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const status = useSelector(selectAuthStatus);
  const serverError = useSelector(selectAuthError);

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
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

    const result = await dispatch(
      registerUser({ name, username, email, password, role })
    );
    if (registerUser.fulfilled.match(result)) {
      navigate('/dashboard');
    }
  };

  const displayError =
    localError || (typeof serverError === 'string' ? serverError : '');

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(circle at 70% 30%, #0a1f2e 0%, #03070f 90%)',
        p: 3,
      }}
    >
      <GlassContainer maxWidth="xs" sx={{ p: 4 }}>
        <Typography variant="h4" align="center" sx={{ color: '#69f0ae', mb: 3 }}>
          Sign Up
        </Typography>
        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Full Name"
            variant="outlined"
            margin="normal"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isLoading}
            sx={glassFieldSx}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <AccountCircle sx={{ color: '#69f0ae' }} />
                </InputAdornment>
              ),
            }}
          />

          {/* Glassmorphism Role Dropdown */}
          <FormControl fullWidth margin="normal" disabled={isLoading} sx={{ mt: 2 }}>
            <InputLabel id="role-label" sx={{ color: 'rgba(224, 247, 250, 0.7)' }}>
              Role
            </InputLabel>
            <Select
              labelId="role-label"
              id="role-select"
              value={role}
              label="Role"
              onChange={(e) => setRole(e.target.value)}
              sx={glassSelectSx}
              MenuProps={glassMenuProps}
              startAdornment={
                <InputAdornment position="start">
                  <Badge sx={{ color: '#69f0ae' }} />
                </InputAdornment>
              }
            >
              {ROLES.map((r) => (
                <MenuItem key={r.value} value={r.value}>
                  {r.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>



          <TextField
            fullWidth
            label="Username"
            variant="outlined"
            margin="normal"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={isLoading}
            sx={glassFieldSx}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <AlternateEmail sx={{ color: '#69f0ae' }} />
                </InputAdornment>
              ),
            }}
          />
          <TextField
            fullWidth
            label="Email"
            variant="outlined"
            margin="normal"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
            sx={glassFieldSx}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Email sx={{ color: '#00e5ff' }} />
                </InputAdornment>
              ),
            }}
          />
          <TextField
            fullWidth
            label="Password"
            type="password"
            variant="outlined"
            margin="normal"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            sx={glassFieldSx}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Lock sx={{ color: '#00e5ff' }} />
                </InputAdornment>
              ),
            }}
          />



          {(localError || serverError) && (
            <Typography color="error" variant="body2" sx={{ mt: 1 }}>
              {localError || serverError}
            </Typography>
          )}
          <NeonButton
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={isLoading}
            sx={{
              mt: 3,
              background: 'linear-gradient(45deg, #69f0ae, #00c853)',
              boxShadow: '0 0 30px #69f0ae',
              '&:hover': { boxShadow: '0 0 50px #69f0ae' },
            }}
          >
            {isLoading ? (
              <CircularProgress size={24} sx={{ color: '#03070f' }} />
            ) : (
              'Create Account'
            )}
          </NeonButton>
        </form>
        <Typography align="center" sx={{ mt: 2, color: 'rgba(255,255,255,0.6)' }}>
          Already have an account?{' '}
          <Link
            component="button"
            type="button"
            onClick={() => navigate('/login')}
            sx={{
              color: '#00e5ff',
              textDecoration: 'none',
              fontWeight: 500,
              '&:hover': { textDecoration: 'underline' },
            }}
          >
            Login
          </Link>
        </Typography>

        {displayError && (
          <Typography color="error" variant="body2" sx={{ mt: 1 }}>
            {displayError}
          </Typography>
        )}
      </GlassContainer>
    </Box>
  );
};