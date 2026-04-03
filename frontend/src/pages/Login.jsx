import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Book, Lock, Mail, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Button from '../components/Button';
import PageWrapper from '../components/PageWrapper';

const Login = () => {
    const [role, setRole] = useState('USER'); // ADMIN or USER
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        // Load saved credentials if remember me was checked
        const saved = localStorage.getItem('rememberMe');
        if (saved) {
            const data = JSON.parse(saved);
            setFormData(data);
            setRememberMe(true);
        }
    }, []);

    const validateForm = () => {
        let errs = {};
        if (!formData.email.trim()) errs.email = "Email is required";
        else if (!/^\S+@\S+\.\S+$/.test(formData.email)) errs.email = "Invalid email format";

        if (!formData.password) errs.password = "Password is required";

        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleAction = async (e) => {
        e.preventDefault();

        const hasEmptyFields = !formData.email.trim() || !formData.password;
        const isValid = validateForm();
        
        if (hasEmptyFields) {
            toast.error("Please fill all required fields");
            return;
        } else if (!isValid) {
            toast.error("Please fix errors before submitting");
            return;
        }

        setLoading(true);
        try {
            const res = await api.post('/auth/login', { 
                username: formData.email, 
                password: formData.password,
                role: role
            });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('role', res.data.role);
            localStorage.setItem('name', res.data.name || 'User');
            
            // Store complete user data for profile picture and other uses
            localStorage.setItem('user', JSON.stringify({
                token: res.data.token,
                username: res.data.username,
                role: res.data.role,
                name: res.data.name,
                email: res.data.email,
                profileImage: res.data.profileImage,
                userId: res.data.userId
            }));

            // Save credentials if remember me is checked
            if (rememberMe) {
                localStorage.setItem('rememberMe', JSON.stringify(formData));
            } else {
                localStorage.removeItem('rememberMe');
            }

            toast.success('Login successful!');
            navigate('/dashboard');
        } catch (error) {
            const msg = error.response?.data?.message || '';
            if (msg.toLowerCase().includes('account does not exist')) {
                setErrors({ ...errors, email: 'Account does not exist' });
                toast.error('Account does not exist');
            } else if (msg.toLowerCase().includes('incorrect password')) {
                setErrors({ ...errors, password: 'Incorrect password' });
                toast.error('Incorrect password');
            } else {
                toast.error(msg || 'Login failed');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <PageWrapper>
        <div className="min-h-screen flex items-center justify-center bg-bg-color p-4 relative overflow-hidden">
            <button
              onClick={() => window.history.length > 2 ? navigate(-1) : navigate('/')}
              className="absolute top-6 left-6 bg-slate-200/50 dark:bg-white/10 p-2.5 rounded-full hover:bg-primaryPink hover:text-white transition-all text-slate-600 dark:text-white hover:scale-105 z-50 shadow-lg"
              title="Go Back"
            >
              <ArrowLeft size={22} />
            </button>
            <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-primaryPink rounded-full mix-blend-multiply filter blur-[128px] opacity-20"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-[128px] opacity-20"></div>

            <motion.div 
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, type: "spring", stiffness: 50 }}
                className="glass-panel p-8 md:p-10 rounded-3xl w-full max-w-md relative z-10"
            >
                <div className="flex flex-col items-center mb-6">
                    <div className="w-16 h-16 bg-gradient-to-tr from-primaryPink to-purple-500 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-primaryPink/30">
                        <Book className="text-white" size={32} />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Welcome Back</h2>
                    <p className="text-textMuted text-center text-sm">Login to manage the Smart Library System</p>
                </div>

                <div className="flex flex-col mb-6 gap-3">
                    <div className="flex justify-center gap-4 w-full">
                        <button 
                            type="button"
                            onClick={() => setRole('USER')}
                            className={`px-4 py-2 rounded-lg font-semibold transition duration-300 active:scale-95 focus:ring-2 focus:ring-pink-400 ${role === 'USER' ? 'bg-pink-600 text-white shadow-lg scale-105' : 'bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-zinc-700'}`}
                        >
                            Login as User
                        </button>
                        <button 
                            type="button"
                            onClick={() => setRole('ADMIN')}
                            className={`px-4 py-2 rounded-lg font-semibold transition duration-300 active:scale-95 focus:ring-2 focus:ring-pink-400 ${role === 'ADMIN' ? 'bg-pink-600 text-white shadow-lg scale-105' : 'bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-zinc-700'}`}
                        >
                            Login as Admin
                        </button>
                    </div>
                    <p className="mt-2 text-sm text-center text-slate-600 dark:text-white/90">
                        Selected Role: {role}
                    </p>
                </div>

                <form onSubmit={handleAction} className="space-y-4">
                    <div className="space-y-1">
                        <label className="text-xs font-medium text-textMuted ml-1">Email Address</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <Mail className="text-textMuted" size={16} />
                            </div>
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => { setFormData({...formData, email: e.target.value}); setErrors({...errors, email: null}); }}
                                className={`w-full bg-slate-50 dark:bg-white/5 border border-2 ${errors.email ? 'border-red-500' : (formData.email && !errors.email ? 'border-green-500' : 'border-slate-200 dark:border-white/10')} rounded-xl py-3 pl-11 pr-4 text-slate-800 dark:text-white placeholder-textMuted/50 outline-none focus:border-primaryPink transition-all text-sm`}
                                placeholder="name@example.com"
                            />
                        </div>
                        {errors.email && <p className="text-red-500 text-sm mt-1 ml-1 font-medium">{errors.email}</p>}
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-medium text-textMuted ml-1">Password</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <Lock className="text-textMuted" size={16} />
                            </div>
                            <input
                                type={showPassword ? "text" : "password"}
                                value={formData.password}
                                onChange={(e) => { setFormData({...formData, password: e.target.value}); setErrors({...errors, password: null}); }}
                                minLength="6"
                                className={`w-full bg-slate-50 dark:bg-white/5 border border-2 ${errors.password ? 'border-red-500' : (formData.password && !errors.password ? 'border-green-500' : 'border-slate-200 dark:border-white/10')} rounded-xl py-3 pl-11 pr-11 text-slate-800 dark:text-white placeholder-textMuted/50 outline-none focus:border-primaryPink transition-all text-sm`}
                                placeholder="••••••••"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 pr-4 flex items-center text-textMuted hover:text-primaryPink transition-colors"
                            >
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                        {errors.password && <p className="text-red-500 text-sm mt-1 ml-1 font-medium">{errors.password}</p>}
                    </div>

                    {/* Remember Me Checkbox */}
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="rememberMe"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="w-4 h-4 rounded border-textMuted/30 bg-white/10 text-primaryPink cursor-pointer accent-primaryPink"
                        />
                        <label htmlFor="rememberMe" className="text-sm text-textMuted cursor-pointer hover:text-slate-800 dark:hover:text-white transition-colors">
                            Remember me
                        </label>
                    </div>

                    <Button type="submit" disabled={loading} fullWidth className="py-3 mt-2">
                        {loading ? 'Processing...' : 'Sign In'}
                    </Button>

                    <div className="text-right mt-1">
                        <Link to="/forgot-password" className="text-xs text-primaryPink hover:underline font-medium">
                            Forgot Password?
                        </Link>
                    </div>
                    
                    <div className="text-center mt-4">
                        <p className="text-sm text-textMuted">
                            Don't have an account?{' '}
                            <Link to="/register" className="text-primaryPink hover:underline font-medium">
                                Register
                            </Link>
                        </p>
                    </div>
                    <div className="text-center mt-1">
                        <Link to="/" className="text-xs text-textMuted hover:text-slate-800 dark:hover:text-white transition-colors">Go to Home</Link>
                    </div>
                </form>
            </motion.div>
        </div>
        </PageWrapper>
    );
};

export default Login;
