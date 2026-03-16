import React from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import { BookMarked, LogOut, User as UserIcon } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from './store/authSlice';

import Topic from './pages/TopicPage/Topic';
import LinkPage from './pages/LinkPage/Link';
import Signin from './pages/AuthPages/Signin';
import ProtectedRoute from './route/ProtectedRoute';

function App() {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <BrowserRouter>
      {/* Hide the global navigation bar if the user is on the Signin page entirely */}
      {isAuthenticated && (
        <div className="app-container" style={{ paddingBottom: 0 }}>
          <nav className="top-nav">
            <Link to="/topics" className="nav-brand">
              <div className="btn-icon" style={{ background: 'var(--accent-primary)', color: 'white' }}>
                <BookMarked size={20} />
              </div>
              Library<span>.</span>
            </Link>

            <div className="flex-gap-2 flex-center">
              {user && (
                <div className="badge badge-info flex-center" style={{ gap: '0.25rem', padding: '0.5rem 1rem' }}>
                  <UserIcon size={14} />
                  {user.UserName || 'User'}
                </div>
              )}
              <button
                className="btn btn-secondary"
                onClick={handleLogout}
                style={{ padding: '0.5rem', borderRadius: '50%' }}
                title="Log Out"
              >
                <LogOut size={18} />
              </button>
            </div>
          </nav>
        </div>
      )}

      <div className={isAuthenticated ? "app-container" : ""} style={isAuthenticated ? { paddingTop: '1rem' } : {}}>
        <main>
          <Routes>
            <Route
              path="/"
              element={isAuthenticated ? <Navigate to="/topics" replace /> : <Navigate to="/signin" replace />}
            />

            <Route path="/signin" element={
              isAuthenticated ? <Navigate to="/topics" replace /> : <Signin />
            } />

            <Route path="/topics" element={
              <ProtectedRoute>
                <Topic />
              </ProtectedRoute>
            } />

            <Route path="/topics/:topicId/links" element={
              <ProtectedRoute>
                <LinkPage />
              </ProtectedRoute>
            } />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
