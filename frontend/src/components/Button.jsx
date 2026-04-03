import React from 'react';
import { motion } from 'framer-motion';

const Button = ({ 
    children, 
    onClick, 
    type = "button", 
    variant = "primary", 
    disabled = false, 
    className = "", 
    fullWidth = false,
    ...props 
}) => {
    
    let baseStyles = "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0f0f11] disabled:opacity-50 disabled:cursor-not-allowed";
    
    let variantStyles = "";
    switch (variant) {
        case 'primary':
            variantStyles = "bg-pink-600 hover:bg-pink-700 text-white focus:ring-pink-400";
            break;
        case 'secondary':
            variantStyles = "bg-gray-200 hover:bg-gray-300 text-black focus:ring-gray-400";
            break;
        case 'danger':
            variantStyles = "bg-red-600 hover:bg-red-700 text-white focus:ring-red-400";
            break;
        case 'success':
            variantStyles = "bg-green-600 hover:bg-green-700 text-white focus:ring-green-400";
            break;
        default:
            variantStyles = "bg-pink-600 hover:bg-pink-700 text-white focus:ring-pink-400";
    }

    const widthStyle = fullWidth ? "w-full" : "";

    return (
        <motion.button
            whileHover={!disabled ? { scale: 1.05 } : {}}
            whileTap={!disabled ? { scale: 0.95 } : {}}
            transition={{ duration: 0.2 }}
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`${baseStyles} ${variantStyles} ${widthStyle} ${className}`}
            {...props}
        >
            {children}
        </motion.button>
    );
};

export default Button;
