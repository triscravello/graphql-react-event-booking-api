import React, { useState } from 'react';
import './App.css';
import { BrowserRouter, Route, Navigate, Routes }  from 'react-router-dom';

import AuthPage from './pages/Auth'; 
import BookingPage from './pages/Booking';
import EventsPage from './pages/Events';
import MainNavigation from './components/Navigation/MainNavigation';
import authContext from './context/auth-context';

function App() {
  const [token, setToken] = useState(null);
  const [userId, setUserId] = useState(null);

  const login = (token, userId, tokenExpiration) => {
    setToken(token);
    setUserId(userId);
  };

  const logout = () => {
    setToken(null);
    setUserId(null);
  };

  return (
      <BrowserRouter>
        <authContext.Provider
          value={{
            token: token,
            userId: userId,
            login: login,
            logout: logout
          }}
        >
          <MainNavigation />
          <main className='main-content'>
            <Routes>
              <Route 
                path="/" 
                element={
                  token ? <Navigate to="/events" replace /> : <Navigate to="/auth" replace />
                } 
              />
              <Route 
                path="/auth" 
                element={!token ? <AuthPage /> : <Navigate to="/events" replace />} 
              />
              <Route 
                path="/events" 
                element={<EventsPage />} 
              />
              <Route 
                path="/bookings" 
                element={token ? <BookingPage /> : <Navigate to="/auth" replace />} 
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </authContext.Provider>
      </BrowserRouter>
    );
}

export default App;
