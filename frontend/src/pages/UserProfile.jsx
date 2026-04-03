import React, { useState, useEffect } from 'react';
import { User, Shield, Mail, Phone, MapPin, Edit2, Save, X, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { userAPI, borrowAPI } from '../services/api';
import Button from '../components/Button';
import DragDropImageUpload from '../components/DragDropImageUpload';
import PasswordStrengthMeter from '../components/PasswordStrengthMeter';
import PageWrapper from '../components/PageWrapper';

const UserProfile = () => {
    const [user, setUser] = useState(null);
    const [borrowCount, setBorrowCount] = useState(0);
    const [isEditing, setIsEditing] = useState(false);
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [showOldPassword, setShowOldPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [profileData, setProfileData] = useState({
        name: '',
        email: '',
        phone: '',
        department: '',
        profileImage: null,
        imagePreview: null
    });
    const [passwordData, setPasswordData] = useState({
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [passwordErrors, setPasswordErrors] = useState({});
    const [profileErrors, setProfileErrors] = useState({});

    useEffect(() => {
        fetchUserProfile();
        fetchBorrowCount();
    }, []);

    const fetchUserProfile = async () => {
        try {
            const response = await userAPI.getMyProfile();
            setUser(response.data);
            setProfileData({
                name: response.data.name,
                email: response.data.email,
                phone: response.data.phone || '',
                department: response.data.department || '',
                profileImage: null,
                imagePreview: response.data.profileImage ? userAPI.getProfileImage(response.data.profileImage) : null
            });
        } catch (error) {
            toast.error('Failed to load profile');
            console.error(error);
        } finally {
            setPageLoading(false);
        }
    };

    const fetchBorrowCount = async () => {
        try {
            const response = await borrowAPI.getBorrowCount();
            setBorrowCount(response.data.borrowCount);
        } catch (error) {
            console.error('Failed to fetch borrow count:', error);
        }
    };

    const validatePassword = () => {
        const errors = {};
        if (!passwordData.oldPassword) errors.oldPassword = 'Current password is required';
        
        if (!passwordData.newPassword) {
            errors.newPassword = 'New password is required';
        } else if (passwordData.newPassword.length < 6) {
            errors.newPassword = 'Minimum 6 characters required';
        } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])/.test(passwordData.newPassword)) {
            errors.newPassword = 'Must include uppercase, lowercase and number';
        }

        if (passwordData.oldPassword === passwordData.newPassword) {
            errors.newPassword = 'New password cannot be same as current password';
        }
        
        if (!passwordData.confirmPassword) {
            errors.confirmPassword = 'Please confirm your password';
        } else if (passwordData.newPassword !== passwordData.confirmPassword) {
            errors.confirmPassword = 'Passwords do not match';
        }
        
        setPasswordErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleImageSelect = (data) => {
        if (data.file) {
            setProfileData(prev => ({
                ...prev,
                profileImage: data.file,
                imagePreview: data.preview
            }));
        } else if (data.url) {
            setProfileData(prev => ({
                ...prev,
                profileImage: null,
                imagePreview: data.url
            }));
        } else {
            setProfileData(prev => ({
                ...prev,
                profileImage: null,
                imagePreview: null
            }));
        }
    };

    useEffect(() => {
        return () => {
            if (profileData.imagePreview && profileData.imagePreview.startsWith('blob:')) {
                URL.revokeObjectURL(profileData.imagePreview);
            }
        };
    }, [profileData.imagePreview]);

    const validateProfile = () => {
        const errors = {};
        if (!profileData.name.match(/^[A-Za-z ]{3,30}$/)) {
            errors.name = "Name must be 3-30 letters only";
        }
        if (!profileData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
            errors.email = "Invalid email format";
        }
        if (profileData.phone && !profileData.phone.match(/^[0-9]{10}$/)) {
            errors.phone = "Phone must be 10 digits";
        }
        if (!profileData.department) {
            errors.department = "Please select department";
        }
        setProfileErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleProfileChange = (e) => {
        const { name, value, files } = e.target;
        if (name === 'profileImage' && files && files[0]) {
            setProfileData(prev => ({
                ...prev,
                profileImage: files[0],
                imagePreview: URL.createObjectURL(files[0])
            }));
        } else {
            setProfileData(prev => {
                const newData = { ...prev, [name]: value };
                return newData;
            });
            // Clear error when typing
            setProfileErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({
            ...prev,
            [name]: value
        }));
        // Clear error when typing
        setPasswordErrors(prev => ({ ...prev, [name]: '' }));
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        if (!validateProfile()) {
            toast.error('Please fix the errors before saving');
            return;
        }

        setSubmitting(true);
        try {
            const formData = new FormData();
            formData.append('name', profileData.name);
            formData.append('email', profileData.email);
            formData.append('phone', profileData.phone || '');
            formData.append('department', profileData.department);
            if (profileData.profileImage) {
                formData.append('file', profileData.profileImage);
            }

            const response = await userAPI.updateProfile(formData);
            
            const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
            const updatedUser = {
                ...currentUser,
                name: response.data.name,
                email: response.data.email,
                profileImage: response.data.profileImage
            };
            localStorage.setItem('user', JSON.stringify(updatedUser));
            localStorage.setItem('name', response.data.name);
            
            window.dispatchEvent(new Event('userUpdate'));
            
            toast.success('Profile updated successfully! ✅');
            setIsEditing(false);
            fetchUserProfile();
        } catch (error) {
            console.error('Profile update error:', error);
            toast.error(error.response?.data?.error || 'Failed to update profile');
        } finally {
            setSubmitting(false);
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (!validatePassword()) {
            toast.error('Please fix the errors before changing');
            return;
        }

        setSubmitting(true);
        try {
            await userAPI.changePassword(
                passwordData.oldPassword,
                passwordData.newPassword,
                passwordData.confirmPassword
            );
            toast.success('Password changed successfully! ✅');
            setIsChangingPassword(false);
            setPasswordData({
                oldPassword: '',
                newPassword: '',
                confirmPassword: ''
            });
        } catch (error) {
            console.error('Password change error:', error);
            toast.error(error.response?.data?.error || 'Failed to change password');
        } finally {
            setSubmitting(false);
        }
    };

    if (pageLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="w-12 h-12 border-4 border-primaryPink/30 border-t-primaryPink rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <PageWrapper>
            <div className="max-w-4xl mx-auto space-y-6">
            {/* Profile Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel p-8 rounded-2xl border border-slate-200 dark:border-white/10 bg-bg-primary"
            >
                <div className="flex flex-col md:flex-row gap-8 items-start md:items-center">
                    {/* Profile Image */}
                    <div className="relative">
                        <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-primaryPink/30 to-purple-500/30 flex items-center justify-center border-2 border-primaryPink/50 overflow-hidden">
                            {profileData.imagePreview ? (
                                <img
                                    src={profileData.imagePreview}
                                    alt={profileData.name}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <User size={64} className="text-primaryPink/60" />
                            )}
                        </div>
                    </div>

                    {/* Profile Info */}
                    <div className="flex-1">
                        <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">{profileData.name}</h1>
                        <div className="space-y-2 text-slate-500 dark:text-gray-400 mb-4">
                            <div className="flex items-center gap-2">
                                <Mail size={18} className="text-primaryPink" />
                                <span className="text-slate-700 dark:text-gray-300">{profileData.email}</span>
                            </div>
                            {profileData.phone && (
                                <div className="flex items-center gap-2">
                                    <Phone size={18} className="text-primaryPink" />
                                    <span className="text-slate-700 dark:text-gray-300">{profileData.phone}</span>
                                </div>
                            )}
                            {profileData.department && (
                                <div className="flex items-center gap-2">
                                    <MapPin size={18} className="text-primaryPink" />
                                    <span className="text-slate-700 dark:text-gray-300">{profileData.department}</span>
                                </div>
                            )}
                        </div>
                        
                        {/* Borrow Stats */}
                        <div className="flex gap-4">
                            <div className="bg-primaryPink/10 px-4 py-2 rounded-lg border border-primaryPink/20">
                                <p className="text-xs font-bold text-slate-400 dark:text-gray-500 uppercase tracking-widest">Books Borrowed</p>
                                <p className="text-2xl font-bold text-primaryPink">{borrowCount}/3</p>
                            </div>
                        </div>
                    </div>

                    {!isEditing && !isChangingPassword && (
                        <div className="flex flex-col gap-2 w-full md:w-auto">
                            <Button variant="primary" onClick={() => setIsEditing(true)} fullWidth className="md:w-auto">
                                <Edit2 size={18} /> Edit Profile
                            </Button>
                            <Button variant="secondary" onClick={() => setIsChangingPassword(true)} fullWidth className="md:w-auto">
                                <Shield size={18} /> Change Password
                            </Button>
                        </div>
                    )}
                </div>
            </motion.div>

            {/* Edit Profile Form */}
            {isEditing && (
                <motion.form
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    onSubmit={handleUpdateProfile}
                    className="glass-panel p-8 rounded-2xl border border-slate-200 dark:border-white/10 space-y-6 bg-bg-primary"
                >
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Edit Profile</h2>

                    {/* Profile Photo Upload with Drag&Drop */}
                    <DragDropImageUpload 
                        onImageSelect={handleImageSelect}
                        initialPreview={profileData.imagePreview}
                        label="Profile Photo"
                    />

                    {/* Name */}
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-500 dark:text-textMuted uppercase tracking-wider">Full Name</label>
                        <input
                            type="text"
                            name="name"
                            value={profileData.name}
                            onChange={handleProfileChange}
                            className={`w-full bg-slate-50 dark:bg-white/5 rounded-xl py-3 px-4 text-slate-800 dark:text-white outline-none border-2 transition-all text-sm ${
                                profileErrors.name ? 'border-red-500' : (profileData.name && !profileErrors.name ? 'border-green-500' : 'border-slate-200 dark:border-white/10')
                            }`}
                        />
                        {profileErrors.name && <p className="text-red-500 text-xs flex items-center gap-1 mt-1"><AlertCircle size={14} /> {profileErrors.name}</p>}
                    </div>

                    {/* Email */}
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-500 dark:text-textMuted uppercase tracking-wider">Email Address</label>
                        <input
                            type="email"
                            name="email"
                            value={profileData.email}
                            onChange={handleProfileChange}
                            className={`w-full bg-slate-50 dark:bg-white/5 rounded-xl py-3 px-4 text-slate-800 dark:text-white outline-none border-2 transition-all text-sm ${
                                profileErrors.email ? 'border-red-500' : (profileData.email && !profileErrors.email ? 'border-green-500' : 'border-slate-200 dark:border-white/10')
                            }`}
                        />
                        {profileErrors.email && <p className="text-red-500 text-xs flex items-center gap-1 mt-1"><AlertCircle size={14} /> {profileErrors.email}</p>}
                    </div>

                    {/* Phone */}
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-500 dark:text-textMuted uppercase tracking-wider">Phone Number</label>
                        <input
                            type="tel"
                            name="phone"
                            value={profileData.phone}
                            onChange={handleProfileChange}
                            placeholder="10-digit number"
                            className={`w-full bg-slate-50 dark:bg-white/5 rounded-xl py-3 px-4 text-slate-800 dark:text-white outline-none border-2 transition-all text-sm ${
                                profileErrors.phone ? 'border-red-500' : (profileData.phone && !profileErrors.phone ? 'border-green-500' : 'border-slate-200 dark:border-white/10')
                            }`}
                        />
                        {profileErrors.phone && <p className="text-red-500 text-xs flex items-center gap-1 mt-1"><AlertCircle size={14} /> {profileErrors.phone}</p>}
                    </div>

                    {/* Department Dropdown */}
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-500 dark:text-textMuted uppercase tracking-wider">Department</label>
                        <div className="relative">
                            <select
                                name="department"
                                value={profileData.department}
                                onChange={handleProfileChange}
                                className={`w-full bg-slate-50 dark:bg-slate-800 rounded-xl py-3 px-4 text-slate-800 dark:text-white outline-none border-2 transition-all text-sm appearance-none cursor-pointer ${
                                    profileErrors.department ? 'border-red-500' : (profileData.department && !profileErrors.department ? 'border-green-500' : 'border-slate-200 dark:border-white/10')
                                }`}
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
                        {profileErrors.department && <p className="text-red-500 text-xs flex items-center gap-1 mt-1"><AlertCircle size={14} /> {profileErrors.department}</p>}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-6 border-t border-white/10">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setIsEditing(false)}
                            disabled={submitting}
                            fullWidth
                        >
                            <X size={18} /> Cancel
                        </Button>
                        <Button type="submit" variant="primary" disabled={submitting} fullWidth>
                            {submitting ? (
                                <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block" /> Saving...</>
                            ) : (
                                <><Save size={18} /> Save Changes</>
                            )}
                        </Button>
                    </div>
                </motion.form>
            )}

            {/* Change Password Form */}
            {isChangingPassword && (
                <motion.form
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    onSubmit={handleChangePassword}
                    className="glass-panel p-8 rounded-2xl border border-slate-200 dark:border-white/10 space-y-6 bg-bg-primary"
                >
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Change Password</h2>

                    {/* Current Password */}
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-500 dark:text-textMuted uppercase tracking-wider">Current Password</label>
                        <div className="relative">
                            <input
                                type={showOldPassword ? "text" : "password"}
                                name="oldPassword"
                                value={passwordData.oldPassword}
                                onChange={handlePasswordChange}
                                className={`w-full bg-slate-50 dark:bg-white/5 rounded-xl py-3 px-4 pr-11 text-slate-800 dark:text-white outline-none border-2 transition-all text-sm ${
                                    passwordErrors.oldPassword ? 'border-red-500' : 'border-slate-200 dark:border-white/10'
                                }`}
                            />
                            <button
                                type="button"
                                onClick={() => setShowOldPassword(!showOldPassword)}
                                className="absolute inset-y-0 right-0 pr-4 flex items-center text-textMuted hover:text-primaryPink transition-colors"
                            >
                                {showOldPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                        {passwordErrors.oldPassword && <p className="text-red-500 text-xs flex items-center gap-1 mt-1"><AlertCircle size={14} /> {passwordErrors.oldPassword}</p>}
                    </div>

                    {/* New Password with Strength Meter */}
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-500 dark:text-textMuted uppercase tracking-wider">New Password</label>
                        <div className="relative">
                            <input
                                type={showNewPassword ? "text" : "password"}
                                name="newPassword"
                                value={passwordData.newPassword}
                                onChange={handlePasswordChange}
                                className={`w-full bg-slate-50 dark:bg-white/5 rounded-xl py-3 px-4 pr-11 text-slate-800 dark:text-white outline-none border-2 transition-all text-sm ${
                                    passwordErrors.newPassword ? 'border-red-500' : 'border-slate-200 dark:border-white/10'
                                }`}
                            />
                            <button
                                type="button"
                                onClick={() => setShowNewPassword(!showNewPassword)}
                                className="absolute inset-y-0 right-0 pr-4 flex items-center text-textMuted hover:text-primaryPink transition-colors"
                            >
                                {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                        {passwordErrors.newPassword && <p className="text-red-500 text-xs flex items-center gap-1 mt-1"><AlertCircle size={14} /> {passwordErrors.newPassword}</p>}
                        <div className="mt-2">
                            <PasswordStrengthMeter password={passwordData.newPassword} />
                        </div>
                    </div>

                    {/* Confirm Password */}
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-500 dark:text-textMuted uppercase tracking-wider">Confirm New Password</label>
                        <div className="relative">
                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                name="confirmPassword"
                                value={passwordData.confirmPassword}
                                onChange={handlePasswordChange}
                                className={`w-full bg-slate-50 dark:bg-white/5 rounded-xl py-3 px-4 pr-11 text-slate-800 dark:text-white outline-none border-2 transition-all text-sm ${
                                    passwordErrors.confirmPassword ? 'border-red-500' : 'border-slate-200 dark:border-white/10'
                                }`}
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute inset-y-0 right-0 pr-4 flex items-center text-textMuted hover:text-primaryPink transition-colors"
                            >
                                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                        {passwordErrors.confirmPassword && <p className="text-red-500 text-xs flex items-center gap-1 mt-1"><AlertCircle size={14} /> {passwordErrors.confirmPassword}</p>}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-6 border-t border-white/10">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setIsChangingPassword(false)}
                            disabled={submitting}
                            fullWidth
                        >
                            <X size={18} /> Cancel
                        </Button>
                        <Button type="submit" variant="primary" disabled={submitting} fullWidth>
                            {submitting ? (
                                <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block" /> Changing...</>
                            ) : (
                                <><Shield size={18} /> Change Password</>
                            )}
                        </Button>
                    </div>
                </motion.form>
            )}
        </div>
        </PageWrapper>
    );
};

export default UserProfile;
