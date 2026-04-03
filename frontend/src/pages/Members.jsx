import React, { useState, useEffect } from 'react';
import { Search, Trash2, Mail, ChevronLeft, ChevronRight, UserCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import SliderComponent from 'react-slick';
import api from '../services/api';
import Button from '../components/Button';

// Import CSS for slick-carousel
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

// Custom Arrow Components
const Slider = SliderComponent.default || SliderComponent;

const PrevArrow = (props) => {
    const { className, style, onClick } = props;
    return (
        <div
            className={`absolute -left-4 md:-left-6 top-1/2 -translate-y-1/2 z-10 cursor-pointer w-12 h-12 bg-primaryPink rounded-full shadow-lg shadow-primaryPink/40 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:bg-pink-500 ${className?.includes('slick-disabled') ? 'opacity-50 cursor-not-allowed border-none' : ''}`}
            style={{ ...style }}
            onClick={onClick}
        >
            <ChevronLeft className="text-white ml-[-2px]" size={28} />
        </div>
    );
};

const NextArrow = (props) => {
    const { className, style, onClick } = props;
    return (
        <div
            className={`absolute -right-4 md:-right-6 top-1/2 -translate-y-1/2 z-10 cursor-pointer w-12 h-12 bg-primaryPink rounded-full shadow-lg shadow-primaryPink/40 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:bg-pink-500 ${className?.includes('slick-disabled') ? 'opacity-50 cursor-not-allowed border-none' : ''}`}
            style={{ ...style }}
            onClick={onClick}
        >
            <ChevronRight className="text-white mr-[-2px]" size={28} />
        </div>
    );
};

const Members = () => {
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState('');

    const fetchUsers = async () => {
        try {
            const res = await api.get('/users');
            setUsers(res.data);
        } catch (error) {
            toast.error("Failed to load users");
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this user?")) return;
        try {
            await api.delete(`/users/${id}`);
            toast.success("User deleted successfully!");
            setUsers(prev => prev.filter(u => u.id !== id));
        } catch (error) {
            toast.error(error.response?.data?.message || "Cannot delete user. User has borrowed books.");
        }
    };

    const filteredUsers = users.filter(u => {
        const nameStr = u.name || '';
        const idStr = u.userId || '';
        return nameStr.toLowerCase().includes(search.toLowerCase()) || 
               idStr.toLowerCase().includes(search.toLowerCase());
    });
    
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, info: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, info) {
    this.setState({ info });
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 bg-red-900 text-white rounded-xl">
          <h2 className="text-2xl font-bold mb-4">React Crashed!</h2>
          <pre className="whitespace-pre-wrap">{this.state.error?.toString()}</pre>
          <pre className="whitespace-pre-wrap mt-4 text-sm opacity-80">{this.state.info?.componentStack}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

    // Slider Settings
    const settings = {
        dots: true,
        infinite: false,
        speed: 500,
        slidesToShow: 3,
        slidesToScroll: 1,
        prevArrow: <PrevArrow />,
        nextArrow: <NextArrow />,
        cssEase: "cubic-bezier(0.87, 0, 0.13, 1)",
        responsive: [
            {
                breakpoint: 1024,
                settings: {
                    slidesToShow: 2,
                }
            },
            {
                breakpoint: 640,
                settings: {
                    slidesToShow: 1,
                }
            }
        ]
    };

    return (
        <div className="space-y-8 max-w-[1400px] mx-auto px-4 lg:px-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-500 dark:from-white dark:to-gray-400 bg-clip-text text-transparent">User Management</h1>
                    <p className="text-textMuted mt-1">Manage library members and their access levels.</p>
                </div>
            </div>

            <div className="glass-panel p-4 rounded-xl flex items-center gap-3 border border-slate-200 dark:border-white/5 shadow-inner">
                <Search className="text-primaryPink ml-2" />
                <input 
                    type="text" 
                    placeholder="Search by name or User ID..." 
                    className="bg-transparent border-none outline-none text-slate-800 dark:text-white w-full text-lg placeholder:text-slate-400 dark:placeholder:text-white/20" 
                    value={search} 
                    onChange={e => setSearch(e.target.value)} 
                />
            </div>

            <div className="py-8 relative px-4 md:px-8">
                {filteredUsers.length === 0 ? (
                    <motion.div 
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} 
                        className="glass-panel p-12 rounded-3xl text-center flex flex-col items-center justify-center border border-white/5"
                    >
                        <UserCircle size={64} className="text-textMuted mb-4 opacity-50" />
                        <h3 className="text-2xl text-slate-800 dark:text-white font-semibold">No users available</h3>
                        <p className="text-textMuted mt-2">Try adjusting your search criteria.</p>
                    </motion.div>
                ) : (
                    <ErrorBoundary>
                        <div className="slider-container">
                            <Slider {...settings}>
                                {filteredUsers.map((user, i) => (
                                    <div key={user.id} className="p-3">
                                        <motion.div 
                                            initial={{ opacity: 0, scale: 0.9 }} 
                                            animate={{ opacity: 1, scale: 1 }} 
                                            transition={{ delay: i * 0.05, duration: 0.3 }}
                                            className="h-full glass-panel rounded-2xl p-6 border border-slate-200 dark:border-white/10 hover:border-primaryPink/50 transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_20px_40px_-15px_rgba(236,72,153,0.3)] shadow-xl flex flex-col justify-between"
                                        >
                                        <div>
                                            <div className="flex justify-between items-start mb-6">
                                                <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-primaryPink to-purple-600 flex items-center justify-center shadow-lg shadow-primaryPink/30 font-bold text-xl text-white uppercase tracking-wider">
                                                    {user.name ? user.name.charAt(0) : '?'}
                                                </div>
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase shadow-inner ${
                                                    user.role === 'ADMIN' ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
                                                    : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                                                }`}>
                                                    {user.role}
                                                </span>
                                            </div>
                                            
                                            <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-2 tracking-tight">{user.name || 'Unknown User'}</h3>
                                            
                                            <div className="space-y-3 mb-8">
                                                <div className="flex items-center text-sm text-slate-600 dark:text-gray-300 bg-slate-100 dark:bg-white/5 p-2.5 rounded-lg border border-slate-200 dark:border-white/5">
                                                    <Mail size={16} className="text-primaryPink mr-3" />
                                                    <span className="truncate" title={user.email}>{user.email || 'No email'}</span>
                                                </div>
                                                <div className="flex items-center justify-between text-sm text-slate-600 dark:text-gray-300 bg-slate-100 dark:bg-white/5 p-2.5 rounded-lg border border-slate-200 dark:border-white/5">
                                                    <span className="text-textMuted font-medium uppercase text-[10px] tracking-wider">ID</span>
                                                    <span className="font-mono text-slate-800 dark:text-white/90">{user.userId || 'No ID'}</span>
                                                </div>
                                                <div className="flex items-center justify-between text-sm text-slate-600 dark:text-gray-300 bg-slate-100 dark:bg-white/5 p-2.5 rounded-lg border border-slate-200 dark:border-white/5">
                                                    <span className="text-textMuted font-medium uppercase text-[10px] tracking-wider">Department</span>
                                                    <span className="font-medium text-slate-800 dark:text-white/90">{user.department || 'Unassigned'}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-auto">
                                            {user.role !== 'ADMIN' ? (
                                                <Button 
                                                    variant="danger" 
                                                    onClick={() => handleDelete(user.id)} 
                                                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-red-500/20 hover:border-red-500/60 shadow-lg shadow-red-500/10 bg-red-500/10 text-red-400 hover:text-white hover:bg-red-500 transition-all duration-300"
                                                >
                                                    <Trash2 size={18} /> Delete User
                                                </Button>
                                            ) : (
                                                <div className="text-center text-xs text-textMuted italic bg-slate-100 dark:bg-white/5 p-3 rounded-xl border border-slate-200 dark:border-white/5">
                                                     Protected Administrator Account
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                </div>
                            ))}
                            </Slider>
                        </div>
                    </ErrorBoundary>
                )}
            </div>
        </div>
    );
};

export default Members;
