import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Book, Lock, Mail, User, Briefcase, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Button from '../components/Button';
import PageWrapper from '../components/PageWrapper';
import PasswordStrengthMeter from '../components/PasswordStrengthMeter';

const Register = () => {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ 
        name: '', 
        email: '', 
        phone: '',
        password: '', 
        confirmPassword: '', 
        department: '' 
    });
    const [errors, setErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isFormValid, setIsFormValid] = useState(false);

    const validateField = (name, value) => {
        let error = "";
        switch (name) {
            case "name":
                if (!value.match(/^[A-Za-z ]{3,30}$/)) {
                    error = "Name must be 3-30 letters only";
                }
                break;
            case "email":
                if (!value.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
                    error = "Invalid email format";
                }
                break;
            case "phone":
                if (!value.match(/^[0-9]{10}$/)) {
                    error = "Phone must be 10 digits";
                }
                break;
            case "password":
                if (value.length < 6) {
                    error = "Minimum 6 characters required";
                } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])/.test(value)) {
                    error = "Must include uppercase, lowercase and number";
                }
                break;
            case "confirmPassword":
                if (value !== formData.password) {
                    error = "Passwords do not match";
                }
                break;
            case "department":
                if (!value) {
                    error = "Please select department";
                }
                break;
            default:
                break;
        }
        return error;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        const error = validateField(name, value);
        
        const newFormData = { ...formData, [name]: value };
        const newErrors = { ...errors, [name]: error };
        
        // Special case for confirm password when password changes
        if (name === "password") {
            newErrors.confirmPassword = value !== formData.confirmPassword ? "Passwords do not match" : "";
        }

        setFormData(newFormData);
        setErrors(newErrors);

        // Update overall form validity
        const hasErrors = Object.values(newErrors).some(err => err !== "") || 
                         Object.values(newFormData).some(val => val === "");
        setIsFormValid(!hasErrors);
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        
        if (!isFormValid) {
            toast.error("Please fill all fields correctly");
            return;
        }

        setLoading(true);
        try {
            await api.post('/auth/register', { 
                name: formData.name, 
                email: formData.email, 
                phone: formData.phone,
                password: formData.password, 
                department: formData.department, 
                role: 'USER' 
            });
            toast.success('Registration successful! Please login.');
            navigate('/login');
        } catch (error) {
            const msg = error.response?.data?.message || error.response?.data?.error || 'Registration failed';
            toast.error(msg);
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
            <motion.div initial={{ opacity: 0, x: 100 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, type: "spring", stiffness: 50 }}
                className="glass-panel p-8 md:p-10 rounded-3xl w-full max-w-md relative z-10">
                <div className="flex flex-col items-center mb-6">
                    <div className="w-16 h-16 bg-gradient-to-tr from-primaryPink to-purple-500 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-primaryPink/30">
                        <Book className="text-white" size={32} />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Create Account</h2>
                    <p className="text-textMuted text-center text-sm">Join the Smart Library System</p>
                </div>
                <form onSubmit={handleRegister} className="space-y-4">
                    {/* Name Field */}
                    <div className="space-y-1">
                        <label className="text-xs font-medium text-textMuted ml-1">Full Name</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-textMuted"><User size={16} /></div>
                            <input name="name" type="text" value={formData.name}
                                onChange={handleChange}
                                className={`w-full bg-slate-50 dark:bg-white/5 border-2 ${errors.name ? 'border-red-500' : (formData.name && !errors.name ? 'border-green-500' : 'border-slate-200 dark:border-white/10')} rounded-xl py-2.5 pl-10 pr-4 text-slate-800 dark:text-white placeholder-textMuted/50 outline-none focus:border-primaryPink transition-all text-sm`}
                                placeholder="Enter your name" />
                        </div>
                        {errors.name && <p className="text-red-500 text-xs mt-1 ml-1">{errors.name}</p>}
                    </div>

                    {/* Email Field */}
                    <div className="space-y-1">
                        <label className="text-xs font-medium text-textMuted ml-1">Email Address</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-textMuted"><Mail size={16} /></div>
                            <input name="email" type="email" value={formData.email}
                                onChange={handleChange}
                                className={`w-full bg-slate-50 dark:bg-white/5 border-2 ${errors.email ? 'border-red-500' : (formData.email && !errors.email ? 'border-green-500' : 'border-slate-200 dark:border-white/10')} rounded-xl py-2.5 pl-10 pr-4 text-slate-800 dark:text-white placeholder-textMuted/50 outline-none focus:border-primaryPink transition-all text-sm`}
                                placeholder="Enter email" />
                        </div>
                        {errors.email && <p className="text-red-500 text-xs mt-1 ml-1">{errors.email}</p>}
                    </div>

                    {/* Phone Field */}
                    <div className="space-y-1">
                        <label className="text-xs font-medium text-textMuted ml-1">Phone Number</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-textMuted"><Briefcase size={16} /></div>
                            <input name="phone" type="text" value={formData.phone}
                                onChange={handleChange}
                                className={`w-full bg-slate-50 dark:bg-white/5 border-2 ${errors.phone ? 'border-red-500' : (formData.phone && !errors.phone ? 'border-green-500' : 'border-slate-200 dark:border-white/10')} rounded-xl py-2.5 pl-10 pr-4 text-slate-800 dark:text-white placeholder-textMuted/50 outline-none focus:border-primaryPink transition-all text-sm`}
                                placeholder="10-digit phone number" />
                        </div>
                        {errors.phone && <p className="text-red-500 text-xs mt-1 ml-1">{errors.phone}</p>}
                    </div>

                    {/* Password Field */}
                    <div className="space-y-1">
                        <label className="text-xs font-medium text-textMuted ml-1">Password</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-textMuted"><Lock size={16} /></div>
                            <input name="password" type={showPassword ? "text" : "password"} value={formData.password}
                                onChange={handleChange}
                                className={`w-full bg-slate-50 dark:bg-white/5 border-2 ${errors.password ? 'border-red-500' : (formData.password && !errors.password ? 'border-green-500' : 'border-slate-200 dark:border-white/10')} rounded-xl py-2.5 pl-10 pr-11 text-slate-800 dark:text-white placeholder-textMuted/50 outline-none focus:border-primaryPink transition-all text-sm`}
                                placeholder="Min 6 chars (Upper, Lower, Number)" />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 pr-4 flex items-center text-textMuted hover:text-primaryPink transition-colors"
                            >
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                        {errors.password && <p className="text-red-500 text-xs mt-1 ml-1">{errors.password}</p>}
                        <div className="mt-2">
                            <PasswordStrengthMeter password={formData.password} />
                        </div>
                    </div>

                    {/* Confirm Password Field */}
                    <div className="space-y-1">
                        <label className="text-xs font-medium text-textMuted ml-1">Confirm Password</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-textMuted"><Lock size={16} /></div>
                            <input name="confirmPassword" type={showConfirmPassword ? "text" : "password"} value={formData.confirmPassword}
                                onChange={handleChange}
                                className={`w-full bg-slate-50 dark:bg-white/5 border-2 ${errors.confirmPassword ? 'border-red-500' : (formData.confirmPassword && !errors.confirmPassword ? 'border-green-500' : 'border-slate-200 dark:border-white/10')} rounded-xl py-2.5 pl-10 pr-11 text-slate-800 dark:text-white placeholder-textMuted/50 outline-none focus:border-primaryPink transition-all text-sm`}
                                placeholder="Confirm your password" />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute inset-y-0 right-0 pr-4 flex items-center text-textMuted hover:text-primaryPink transition-colors"
                            >
                                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                        {errors.confirmPassword && <p className="text-red-500 text-xs mt-1 ml-1">{errors.confirmPassword}</p>}
                    </div>

                    {/* Department Dropdown */}
                    <div className="space-y-1">
                        <label className="text-xs font-medium text-textMuted ml-1">Department</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-textMuted"><Briefcase size={16} /></div>
                            <select 
                                name="department" 
                                value={formData.department}
                                onChange={handleChange}
                                className={`w-full bg-slate-50 dark:bg-slate-800 border-2 ${errors.department ? 'border-red-500' : (formData.department && !errors.department ? 'border-green-500' : 'border-slate-200 dark:border-white/10')} rounded-xl py-2.5 pl-10 pr-4 text-slate-800 dark:text-white outline-none focus:border-primaryPink transition-all text-sm appearance-none cursor-pointer`}
                            >
                                <option value="" className="text-slate-800 dark:text-white bg-white dark:bg-slate-800">Select Department</option>
                                <option value="ISE" className="text-slate-800 dark:text-white bg-white dark:bg-slate-800">ISE</option>
                                <option value="ECE" className="text-slate-800 dark:text-white bg-white dark:bg-slate-800">ECE</option>
                                <option value="MECH" className="text-slate-800 dark:text-white bg-white dark:bg-slate-800">Mech</option>
                                <option value="CSE" className="text-slate-800 dark:text-white bg-white dark:bg-slate-800">CSE</option>
                                <option value="AIML" className="text-slate-800 dark:text-white bg-white dark:bg-slate-800">AIML</option>
                                <option value="MBA" className="text-slate-800 dark:text-white bg-white dark:bg-slate-800">MBA</option>
                                <option value="BBA" className="text-slate-800 dark:text-white bg-white dark:bg-slate-800">BBA</option>
                            </select>
                            <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-textMuted">
                                <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
                            </div>
                        </div>
                        {errors.department && <p className="text-red-500 text-xs mt-1 ml-1">{errors.department}</p>}
                    </div>

                    <Button type="submit" disabled={loading || !isFormValid} fullWidth className={`py-3 mt-2 ${loading || !isFormValid ? 'opacity-50 cursor-not-allowed' : 'hover:scale-[1.02]'}`}>
                        {loading ? (
                            <div className="flex items-center justify-center gap-2">
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                Processing...
                            </div>
                        ) : 'Sign Up'}
                    </Button>
                    <div className="text-center mt-4">
                        <p className="text-sm text-textMuted">Already have an account?{' '}
                            <Link to="/login" className="text-primaryPink hover:underline font-medium">Sign In</Link>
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

export default Register;
