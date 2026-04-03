import React from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const ThemeToggle = () => {
    const { theme, toggleTheme } = useTheme();

    return (
        <motion.button
            onClick={toggleTheme}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="relative w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 transition-colors flex items-center justify-center group"
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
            <motion.div
                initial={false}
                animate={{ rotate: theme === 'dark' ? 0 : 180 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                className="flex items-center justify-center"
            >
                {theme === 'dark' ? (
                    <Moon size={20} className="text-yellow-300" />
                ) : (
                    <Sun size={20} className="text-yellow-500" />
                )}
            </motion.div>

            {/* Tooltip */}
            <motion.span
                initial={{ opacity: 0, y: 10 }}
                whileHover={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 300 }}
                className="absolute bottom-full mb-2 px-3 py-1 bg-white/20 backdrop-blur text-xs text-textWhite rounded whitespace-nowrap pointer-events-none"
            >
                {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </motion.span>
        </motion.button>
    );
};

export default ThemeToggle;
