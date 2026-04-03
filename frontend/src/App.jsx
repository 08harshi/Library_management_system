import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import Layout from './components/Layout';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import Books from './pages/Books';
import BookCatalog from './pages/BookCatalog';
import Members from './pages/Members';
import IssueReturn from './pages/IssueReturn';
import BorrowedBookDetails from './pages/BorrowedBookDetails';
import UserProfile from './pages/UserProfile';

function ScrollProgressBar() {
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
    return (
        <motion.div style={{ scaleX }} className="fixed top-0 left-0 right-0 h-1 bg-primaryPink origin-left z-[9999]" />
    );
}

function ThemedToaster() {
    const { theme } = useTheme();
    const isDark = theme === 'dark';
    return (
        <Toaster
            position="top-right"
            toastOptions={{
                style: {
                    background: isDark ? '#1e1e1e' : '#ffffff',
                    color: isDark ? '#ffffff' : '#000000',
                    border: '1px solid #ff4081',
                    borderRadius: '10px',
                    boxShadow: isDark
                        ? '0 4px 20px rgba(255,64,129,0.2)'
                        : '0 4px 20px rgba(255,64,129,0.15)',
                },
                success: {
                    iconTheme: { primary: '#ff4081', secondary: isDark ? '#1e1e1e' : '#ffffff' },
                },
                error: {
                    iconTheme: { primary: '#ef4444', secondary: isDark ? '#1e1e1e' : '#ffffff' },
                },
            }}
        />
    );
}

function AppContent() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/books" element={<Books />} />
          <Route path="/catalog" element={<BookCatalog />} />
          <Route path="/user/book-details/:id" element={<BorrowedBookDetails />} />
          <Route path="/profile" element={<UserProfile />} />
          <Route path="/members" element={<Members />} />
          <Route path="/issue-return" element={<IssueReturn />} />
        </Route>
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <ThemeProvider>
      <ScrollProgressBar />
      <ThemedToaster />
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
