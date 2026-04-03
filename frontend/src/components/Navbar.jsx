import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Book, Users, Repeat, LayoutDashboard, LogOut, Bell, BookOpen, ArrowLeft, User, ChevronDown } from 'lucide-react';
import api from '../services/api';
import ThemeToggle from './ThemeToggle';

const Navbar = () => {
    const navigate = useNavigate();
    const role = localStorage.getItem('role');
    const [unreadCount, setUnreadCount] = useState(0);
    const [notifications, setNotifications] = useState([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [user, setUser] = useState(null);
    const dropdownRef = useRef(null);
    const userMenuRef = useRef(null);

    const adminItems = [
        { name: 'Dashboard', icon: <LayoutDashboard size={18} />, path: '/dashboard' },
        { name: 'Books', icon: <Book size={18} />, path: '/books' },
        { name: 'Users', icon: <Users size={18} />, path: '/members' },
        { name: 'Issue/Return', icon: <Repeat size={18} />, path: '/issue-return' },
    ];

    const userItems = [
        { name: 'Dashboard', icon: <LayoutDashboard size={18} />, path: '/dashboard' },
        { name: 'Catalog', icon: <BookOpen size={18} />, path: '/catalog' },
    ];

    const menuItems = role === 'ADMIN' ? adminItems : userItems;

    useEffect(() => {
        const loadUser = () => {
            const userData = localStorage.getItem('user');
            if (userData) {
                setUser(JSON.parse(userData));
            }
        };

        loadUser();

        // Listen for profile updates from other components
        window.addEventListener('userUpdate', loadUser);
        
        fetchUnreadCount();
        const interval = setInterval(fetchUnreadCount, 15000);
        
        const handleScroll = () => {
            if (window.scrollY > 20) setScrolled(true);
            else setScrolled(false);
        };
        window.addEventListener('scroll', handleScroll);
        
        return () => {
            clearInterval(interval);
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('userUpdate', loadUser);
        };
    }, []);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setShowDropdown(false);
            if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setShowUserMenu(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const fetchUnreadCount = async () => { try { const res = await api.get('/notifications/unread-count'); setUnreadCount(res.data); } catch (e) {} };
    const fetchNotifications = async () => { try { const res = await api.get('/notifications'); setNotifications(res.data); } catch (e) {} };
    const toggleDropdown = () => { if (!showDropdown) fetchNotifications(); setShowDropdown(!showDropdown); };
    const markAsRead = async (id) => { try { await api.put(`/notifications/${id}/read`); setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n)); setUnreadCount(prev => Math.max(0, prev - 1)); } catch (e) {} };

    const handleLogout = () => { localStorage.removeItem('token'); localStorage.removeItem('role'); navigate('/login'); };

    return (
        <motion.nav 
            initial={{ y: -50 }} animate={{ y: 0 }} transition={{ duration: 0.5, type: 'spring', stiffness: 100 }}
            className={`glass-panel sticky top-0 z-50 px-6 py-4 flex items-center justify-between transition-all duration-300 ${scrolled ? 'shadow-lg bg-bg-color/80 backdrop-blur-md' : 'bg-transparent'}`}
        >
            <Link to="/" className="flex items-center gap-2 group">
                <Book className="text-primaryPink group-hover:text-pink-400 transition-colors cursor-pointer" size={28} />
                <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primaryPink to-slate-800 dark:to-white cursor-pointer group-hover:from-pink-400 group-hover:to-pink-200 transition-all">LMS</h1>
            </Link>
            <div className="hidden md:flex items-center gap-6">
                {menuItems.map((item, index) => (
                    <NavLink key={index} to={item.path}
                        className={({ isActive }) =>
                            `flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-300 ${isActive ? 'text-white bg-primaryPink border border-primaryPink/30 shadow-lg' : 'text-slate-600 dark:text-gray-300 hover:text-primaryPink hover:bg-primaryPink/10'}`
                        }>
                        {item.icon}
                        <span className="font-medium text-sm">{item.name}</span>
                    </NavLink>
                ))}
            </div>
            <div className="flex items-center gap-3">
                <ThemeToggle />
                <div className="relative" ref={dropdownRef}>
                    <button onClick={toggleDropdown} className="relative p-2 rounded-lg text-slate-600 dark:text-gray-300 hover:bg-primaryPink/10 hover:text-primaryPink transition-all">
                        <Bell size={20} />
                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 w-5 h-5 bg-primaryPink rounded-full text-[10px] flex items-center justify-center text-white font-bold animate-pulse">
                                {unreadCount > 9 ? '9+' : unreadCount}
                            </span>
                        )}
                    </button>
                    {showDropdown && (
                        <div className="absolute right-0 mt-2 w-80 glass-panel rounded-xl border border-white/10 dark:border-white/5 shadow-2xl max-h-96 overflow-y-auto z-50">
                            <div className="p-3 border-b border-black/5 dark:border-white/10 flex justify-between items-center bg-white/50 dark:bg-black/50">
                                <h3 className="text-sm font-semibold text-slate-800 dark:text-white">Notifications</h3>
                                {notifications.length > 0 && (
                                    <button onClick={async () => {
                                        if (!window.confirm("Clear all notifications?")) return;
                                        try {
                                            await api.delete('/notifications/admin/clear');
                                            setNotifications([]);
                                            setUnreadCount(0);
                                        } catch(e) {}
                                    }} className="text-[10px] bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white px-2 py-1 rounded transition-colors">
                                        Clear All
                                    </button>
                                )}
                            </div>
                            {notifications.length === 0 ? (
                                <div className="p-4 text-center text-textMuted text-xs">No notifications</div>
                            ) : notifications.map((n) => (
                                <div key={n.id} className={`p-3 border-b border-white/5 text-xs cursor-pointer hover:bg-white/5 transition-colors ${!n.is_read ? 'bg-primaryPink/5' : ''}`}
                                    onClick={() => !n.is_read && markAsRead(n.id)}>
                                    <p className="text-slate-800 dark:text-white/90">{n.message}</p>
                                    <p className="text-textMuted mt-1 text-[10px]">
                                        {!n.is_read && <span className="text-primaryPink mr-2">●</span>}
                                        {new Date(n.created_at || n.createdAt).toLocaleString()}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                <div className="relative" ref={userMenuRef}>
                    <button onClick={() => setShowUserMenu(!showUserMenu)} 
                        className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-600 dark:text-gray-300 hover:bg-primaryPink/10 hover:text-primaryPink transition-all duration-300">
                        {user?.profileImage ? (
                            <img
                                src={`data:image/jpeg;base64,${user.profileImage}`}
                                alt={user?.name || 'Profile'}
                                className="w-8 h-8 rounded-full object-cover border-2 border-primaryPink shadow-sm"
                                onError={(e) => {
                                    e.target.onerror = null; 
                                    e.target.src = 'https://ui-avatars.com/api/?name=' + (user?.name || 'User') + '&background=ec4899&color=fff';
                                }}
                            />
                        ) : (
                            <div className="w-8 h-8 rounded-full bg-primaryPink/10 flex items-center justify-center text-primaryPink border border-primaryPink/30">
                                <User size={18} />
                            </div>
                        )}
                        <ChevronDown size={16} className={`transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
                    </button>
                    {showUserMenu && (
                        <div className="absolute right-0 mt-2 w-48 glass-panel rounded-lg border border-black/5 dark:border-white/10 shadow-xl z-50 overflow-hidden bg-white/90 dark:bg-black/90">
                            <Link to="/profile"
                                onClick={() => setShowUserMenu(false)}
                                className="block px-4 py-2.5 text-sm text-slate-700 dark:text-white hover:bg-primaryPink/10 hover:text-primaryPink border-b border-black/5 dark:border-white/10 flex items-center gap-2 transition-colors">
                                <User size={16} /> My Profile
                            </Link>
                            <button 
                                onClick={() => {
                                    localStorage.removeItem('token');
                                    localStorage.removeItem('role');
                                    localStorage.removeItem('user');
                                    localStorage.removeItem('name');
                                    navigate('/login');
                                    setShowUserMenu(false);
                                }}
                                className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-500/10 flex items-center gap-2 transition-colors">
                                <LogOut size={16} /> Logout
                            </button>
                        </div>
                    )}
                </div>
                <button 
                    onClick={() => window.history.length > 2 ? navigate(-1) : navigate('/dashboard')}
                    title="Go Back"
                    className="ml-2 bg-slate-200/50 dark:bg-white/10 hover:bg-primaryPink hover:text-white p-2 rounded-full text-slate-600 dark:text-white transition-all hover:scale-110 hover:shadow-lg"
                >
                    <ArrowLeft size={18} />
                </button>
            </div>
        </motion.nav>
    );
};

export default Navbar;
