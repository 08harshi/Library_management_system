import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Book, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [token, setToken] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
            toast.error("Please enter a valid email address");
            return;
        }

        setLoading(true);
        try {
            const res = await api.post('/api/auth/forgot-password', { email });
            toast.success('Reset token generated!');
            // Extract token from response if formatted as "Token generated: <token>"
            const tokenStr = res.data.replace('Token generated: ', '');
            setToken(tokenStr);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Request failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-bg-color p-4 relative overflow-hidden">
            <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-primaryPink rounded-full mix-blend-multiply filter blur-[128px] opacity-20"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-[128px] opacity-20"></div>

            <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="glass-panel p-8 md:p-10 rounded-3xl w-full max-w-md relative z-10"
            >
                <div className="flex flex-col items-center mb-6">
                    <div className="w-16 h-16 bg-gradient-to-tr from-primaryPink to-purple-500 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-primaryPink/30">
                        <Book className="text-white" size={32} />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Forgot Password</h2>
                    <p className="text-textMuted text-center text-sm">Enter your email to receive a reset token</p>
                </div>

                {!token ? (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1">
                            <label className="text-xs font-medium text-textMuted ml-1">Email Address</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Mail className="text-textMuted" size={16} />
                                </div>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-slate-800 dark:text-white placeholder-textMuted/50 outline-none focus:border-primaryPink transition-all text-sm"
                                    placeholder="Enter your email"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 bg-gradient-to-r from-primaryPink to-purple-600 hover:shadow-lg hover:shadow-primaryPink/25 text-white rounded-xl font-medium transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed mt-2"
                        >
                            {loading ? 'Processing...' : 'Send Reset Link'}
                        </button>
                    </form>
                ) : (
                    <div className="text-center space-y-4">
                        <div className="p-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl">
                            <p className="text-xs text-textMuted mb-2">Simulated Email Token:</p>
                            <p className="text-sm font-mono text-slate-800 dark:text-white select-all break-all">{token}</p>
                        </div>
                        <Link 
                            to={`/reset-password?token=${token}`}
                            className="inline-block w-full py-3 bg-gradient-to-r from-primaryPink to-purple-600 text-white rounded-xl font-medium text-center shadow-lg hover:shadow-primaryPink/25 transition-all"
                        >
                            Go to Reset Password
                        </Link>
                    </div>
                )}

                <div className="text-center mt-6">
                    <Link to="/login" className="text-sm text-textMuted hover:text-slate-800 dark:hover:text-white transition-colors">
                        Back to Login
                    </Link>
                </div>
            </motion.div>
        </div>
    );
};

export default ForgotPassword;
