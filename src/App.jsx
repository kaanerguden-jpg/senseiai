import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import Onboarding from './components/Onboarding'; // Register Flow
import Login from './components/Login';         // Login Flow
import Dashboard from './components/Dashboard';
import { useAuth } from './context/AuthContext';

function App() {
  const { currentUser } = useAuth();
  // Initialize view based on auth state immediately to prevent flash
  const [view, setView] = useState(currentUser ? 'dashboard' : 'landing'); 

  // Sync view with auth state changes
  useEffect(() => {
    // console.log("App Auth Change:", currentUser ? "User Logged In" : "No User", "| Current View:", view);
    
    if (currentUser) {
      if (view !== 'dashboard') {
         setView('dashboard');
      }
    } else {
      // If logged out
      if (view === 'dashboard') {
        // Only redirect to landing if we were on dashboard and lost auth (logout)
        setView('landing');
      }
      // If view is 'login' or 'register', we stay there.
    }
  }, [currentUser, view]);

  const renderView = () => {
    switch(view) {
      case 'landing':
        return (
          <LandingPage 
            onLoginClick={() => setView('login')}
            onRegisterClick={() => setView('register')}
          />
        );
      case 'login':
        return (
          <Login 
            onBack={() => setView('landing')}
            onRegisterClick={() => setView('register')}
            onLoginSuccess={() => setView('dashboard')}
          />
        );
      case 'register':
        return (
          <Onboarding 
            onBack={() => setView('landing')} 
            onComplete={() => setView('dashboard')} 
          />
        );
      case 'dashboard':
          // Pass currentUser to Dashboard to be explicit, though it uses context
          return <Dashboard onLogout={() => setView('landing')} />;
      default:
        return <LandingPage onLoginClick={() => setView('login')} onRegisterClick={() => setView('register')} />;
    }
  };

  return (
    <>
      {renderView()}
    </>
  );
}

export default App;
