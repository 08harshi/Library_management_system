import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Book, Users, Repeat, LayoutDashboard, LogOut } from 'lucide-react';
import { motion } from 'framer-motion';

const Sidebar = () => {
    const navigate = useNavigate();

    const menuItems = [
        { name: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/dashboard' },
        { name: 'Books', icon: <Book size={20} />, path: '/books' },
        { name: 'Members', icon: <Users size={20} />, path: '/members' },
        { name: 'Issue/Return', icon: <Repeat size={20} />, path: '/issue-return' },
    ];

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    return (
        <div className="w-64 h-screen glass-panel flex flex-col justify-between py-6 px-4">
            <div>
                <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-2 mb-8 px-2"
                >
                    <Book className="text-primaryPink" size={28} />
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primaryPink to-white">
                        SmartLib
                    </h1>
                </motion.div>

                <nav className="flex flex-col gap-2">
                    {menuItems.map((item, index) => (
                        <NavLink
                            key={index}
                            to={item.path}
                            className={({ isActive }) => 
                                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                                    isActive 
                                    ? 'bg-primaryPink text-white shadow-lg shadow-primaryPink/20' 
                                    : 'text-slate-500 dark:text-gray-400 hover:bg-primaryPink/10 hover:text-primaryPink'
                                }`
                            }
                        >
                            {item.icon}
                            <span className="font-medium">{item.name}</span>
                        </NavLink>
                    ))}
                </nav>
            </div>

            <button 
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 dark:text-gray-400 hover:bg-red-500/10 hover:text-red-500 transition-all duration-300 mt-auto"
            >
                <LogOut size={20} />
                <span className="font-medium">Logout</span>
            </button>
        </div>
    );
};

export default Sidebar;
