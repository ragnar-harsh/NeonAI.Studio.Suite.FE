import { configureStore } from '@reduxjs/toolkit';
import projectsReducer from './ProjectSlice';
import agentReducer from './AgentSlice';
import userReducer from './UserSlice';
import navReducer from './NavSlice';
import themeReducer from './ThemeSlice';
import authReducer from './AuthSlice';

export const store = configureStore({
  reducer: {
    projects: projectsReducer,
    agents: agentReducer,
    user: userReducer,
    nav: navReducer,
    theme: themeReducer,
    auth: authReducer,

  },
});