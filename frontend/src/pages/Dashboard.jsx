import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Book, Users, Repeat, AlertTriangle, BookOpen, Calendar, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';
import PageWrapper from '../components/PageWrapper';

const StatCard = ({ title, value, icon: Icon, color, delay }) => (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay }}
        className="glass-panel p-6 rounded-2xl flex items-center gap-6 relative overflow-hidden group">
        <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-10 transition-transform group-hover:scale-150 ${color}`}></div>
        <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-white shadow-lg ${color}`}><Icon size={24} /></div>
        <div>
            <p className="text-textMuted text-sm font-medium mb-1">{title}</p>
            <h3 className="text-3xl font-bold text-slate-800 dark:text-white">{value}</h3>
        </div>
    </motion.div>
);

const Dashboard = () => {
    const role = localStorage.getItem('role');
    const [stats, setStats] = useState({ totalBooks: 0, totalMembers: 0, issuedBooks: 0, overdueBooks: 0 });
    const [loading, setLoading] = useState(true);
    const [transactions, setTransactions] = useState([]);
    const [returnRequests, setReturnRequests] = useState([]);
    const [borrowRequests, setBorrowRequests] = useState([]);
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        const fetchNotifications = async () => {
            if (role === 'ADMIN') return;
            try {
                const res = await api.get('/notifications');
                setNotifications(res.data);
            } catch (error) { console.error("Failed to fetch notifications", error); }
        };
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 10000);
        return () => clearInterval(interval);
    }, [role]);

    const markNotificationAsRead = async (id) => {
        try {
            await api.put(`/notifications/${id}/read`);
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
        } catch (e) {}
    };

    const handleRequestReturn = async (e, transactionId) => {
        e.stopPropagation();
        try {
            const res = await api.post('/return-requests', { transactionId });
            setReturnRequests(prev => [...prev, res.data]);
            alert("Return request sent");
        } catch (err) {
            alert(err.response?.data?.message || err.response?.data || "Request failed");
        }
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const txUrl = role === 'ADMIN' ? '/transactions' : '/transactions/my';
                const [statsRes, txRes, reqsRes, borrowReqsRes] = await Promise.all([
                    role === 'ADMIN' ? api.get('/dashboard/stats') : Promise.resolve({ data: {} }),
                    api.get(txUrl),
                    role === 'ADMIN' ? Promise.resolve({ data: [] }) : api.get('/return-requests/my-requests'),
                    role === 'ADMIN' ? Promise.resolve({ data: [] }) : api.get('/borrow-requests/my')
                ]);
                if (role === 'ADMIN') setStats(statsRes.data);
                else {
                    setReturnRequests(reqsRes.data || []);
                    setBorrowRequests(borrowReqsRes.data || []);
                }
                setTransactions(txRes.data.sort((a, b) => b.id - a.id));
            } catch (error) { console.error("Failed to fetch dashboard data", error); }
            finally { setLoading(false); }
        };
        fetchData();
    }, [role]);

    const userStats = React.useMemo(() => {
        if (role === 'ADMIN') return {};
        const issued = transactions.filter(t => t.status === 'ISSUED');
        const overdue = issued.filter(t => new Date() > new Date(t.dueDate));
        return { borrowed: transactions.length, issued: issued.length, overdue: overdue.length };
    }, [transactions, role]);

    const userRequests = React.useMemo(() => {
        if (role === 'ADMIN') return [];
        return [
            ...borrowRequests.map(r => ({ ...r, type: 'BORROW' })),
            ...returnRequests.map(r => ({ ...r, type: 'RETURN', book: r.transaction?.book }))
        ].sort((a, b) => new Date(b.requestDate) - new Date(a.requestDate));
    }, [borrowRequests, returnRequests, role]);

    const isOverdue = (dueDate) => new Date() > new Date(dueDate);
    const navigate = useNavigate();
    const name = localStorage.getItem('name') || (role === 'ADMIN' ? 'Admin' : 'User');
    
    if (loading) return <div className="p-8 text-primaryPink">Loading...</div>;

    return (
        <PageWrapper>
        <div className="space-y-8">
            <div>
                <h1 className="text-4xl font-bold text-slate-800 dark:text-white mb-2">
                    Hello, <span className="text-primaryPink">{name}</span> 👋
                </h1>
                <p className="text-textMuted text-lg">Welcome back to Library Management System</p>
            </div>

            {/* Stat Cards */}
            {role === 'ADMIN' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard title="Total Books" value={stats.totalBooks} icon={Book} color="bg-blue-500" delay={0.2} />
                    <StatCard title="Total Members" value={stats.totalMembers} icon={Users} color="bg-purple-500" delay={0.4} />
                    <StatCard title="Issued Books" value={stats.issuedBooks} icon={Repeat} color="bg-primaryPink" delay={0.6} />
                    <StatCard title="Overdue Books" value={stats.overdueBooks} icon={AlertTriangle} color="bg-red-500" delay={0.8} />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <StatCard title="My Borrowings" value={userStats.borrowed} icon={Book} color="bg-blue-500" delay={0.2} />
                    <StatCard title="Active Issues" value={userStats.issued} icon={Repeat} color="bg-primaryPink" delay={0.4} />
                    <StatCard title="Overdue" value={userStats.overdue} icon={AlertTriangle} color="bg-red-500" delay={0.6} />
                </div>
            )}

            {/* USER: My Requests Tracker */}
            {role !== 'ADMIN' && (
                <div>
                    <h2 className="text-xl font-semibold text-slate-800 dark:text-white mb-4">My Requests</h2>
                    {userRequests.length === 0 ? (
                        <div className="glass-panel rounded-2xl p-6 text-center text-textMuted border border-white/5">
                            <p className="text-sm">No recent requests.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            {userRequests.map((req, i) => (
                                <motion.div key={`${req.type}-${req.id}`} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}
                                    className="flex items-center justify-between p-4 glass-panel rounded-2xl border border-slate-200 dark:border-white/10 hover:border-primaryPink/20 transition-all">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1.5">
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${req.type === 'BORROW' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'bg-purple-500/20 text-purple-400 border border-purple-500/30'}`}>
                                                {req.type}
                                            </span>
                                        </div>
                                        <p className="text-slate-800 dark:text-white font-medium text-lg leading-tight">{req.book?.title}</p>
                                        <p className="text-textMuted text-xs flex items-center gap-1 mt-1">
                                            <Calendar size={12} /> {req.requestDate}
                                        </p>
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                        <span className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider border shadow-sm ${
                                            req.status === 'APPROVED' ? 'bg-green-500/20 text-green-400 border-green-500/40' :
                                            req.status === 'REJECTED' ? 'bg-red-500/20 text-red-400 border-red-500/40' :
                                            'bg-yellow-500/20 text-yellow-400 border-yellow-500/40'
                                        }`}>
                                            {req.status}
                                        </span>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* USER: Notifications Panel */}
            {role !== 'ADMIN' && (
                <div className="glass-panel rounded-2xl p-6 border border-slate-200 dark:border-white/5 mb-6">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold text-slate-800 dark:text-white">My Notifications</h2>
                        {notifications.length > 0 && (
                            <button onClick={async () => {
                                if (!window.confirm("Clear all notifications?")) return;
                                try {
                                    await api.delete('/notifications/user/0/clear');
                                    setNotifications([]);
                                } catch(e) {}
                            }} className="bg-red-500/20 text-red-500 hover:bg-red-500 hover:text-white px-3 py-1 rounded font-medium text-xs border border-red-500/30 transition-all">
                                Clear All
                            </button>
                        )}
                    </div>
                    {notifications.length === 0 ? (
                        <div className="glass-panel rounded-2xl p-6 text-center text-textMuted border border-white/5">
                            <p className="text-sm">No new notifications.</p>
                        </div>
                    ) : (
                        <div className="space-y-3 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                            {notifications.map(n => (
                                <motion.div key={n.id} initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
                                    onClick={() => !n.is_read && markNotificationAsRead(n.id)}
                                    className={`flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-xl transition-all cursor-pointer border ${!n.is_read ? 'bg-primaryPink/10 border-primaryPink/30 shadow-[0_0_10px_rgba(244,114,182,0.1)]' : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'}`}>
                                    <div className="flex-1">
                                        <p className="text-slate-800 dark:text-white font-medium text-sm sm:text-base leading-snug">{n.message}</p>
                                        <p className="text-textMuted text-xs flex items-center gap-1 mt-1.5 opacity-80">
                                            <Clock size={12} /> {new Date(n.created_at || n.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                    <div className="mt-3 sm:mt-0 flex items-center gap-4">
                                        {n.status && (
                                            <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold text-white uppercase tracking-wider shadow-sm flex items-center gap-1.5 ${
                                                n.status === 'APPROVED' ? 'bg-green-500/80 border border-green-500' :
                                                n.status === 'REJECTED' ? 'bg-red-500/80 border border-red-500' :
                                                'bg-yellow-500/80 border border-yellow-500 text-yellow-900'
                                            }`}>
                                                {n.status === 'APPROVED' ? '✔' : n.status === 'REJECTED' ? '❌' : '⏳'} {n.status}
                                            </span>
                                        )}
                                        {!n.is_read && <span className="w-2.5 h-2.5 rounded-full bg-primaryPink shadow-[0_0_6px_rgba(244,114,182,0.8)]"></span>}
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* USER: My Borrowed Books as Cards */}
            {role !== 'ADMIN' && (
                <div>
                    <h2 className="text-xl font-semibold text-slate-800 dark:text-white mb-4">My Borrowed Books</h2>
                    {transactions.filter(t => t.status === 'ISSUED').length === 0 ? (
                        <div className="glass-panel rounded-2xl p-8 text-center text-textMuted">
                            <BookOpen size={48} className="mx-auto mb-3 opacity-30" />
                            <p>No active borrowings</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {transactions.filter(t => t.status === 'ISSUED').map((tx, i) => {
                                const hasPendingRequest = returnRequests.some(r => r.transaction?.id === tx.id && r.status === 'PENDING');
                                return (
                                <motion.div key={tx.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                                    onClick={() => navigate(`/user/book-details/${tx.id}`)}
                                    className={`cursor-pointer glass-panel rounded-2xl overflow-hidden border transition-all hover:-translate-y-1 hover:shadow-2xl ${isOverdue(tx.dueDate) ? 'border-red-500/40 hover:shadow-red-500/20' : 'border-white/10 hover:border-primaryPink/40 hover:shadow-primaryPink/20'}`}>
                                    <div className={`h-2 ${isOverdue(tx.dueDate) ? 'bg-red-500' : 'bg-gradient-to-r from-primaryPink to-purple-500'}`}></div>
                                    <div className="p-5 space-y-3">
                                        <div>
                                            {hasPendingRequest ? (
                                                <span className="inline-block mb-2 px-2 py-1 bg-yellow-500/20 border border-yellow-500/30 text-yellow-400 rounded-md text-[10px] font-bold tracking-wider uppercase">
                                                    Return Requested
                                                </span>
                                            ) : null}
                                            <h3 className="text-slate-800 dark:text-white font-semibold truncate">{tx.bookTitle}</h3>
                                            <p className="text-textMuted text-xs">{tx.bookAuthor}</p>
                                        </div>
                                        <div className="flex items-center gap-4 text-xs text-textMuted">
                                            <span className="flex items-center gap-1"><Calendar size={12} /> {tx.issueDate}</span>
                                            <span className="flex items-center gap-1"><Clock size={12} /> Due: {tx.dueDate}</span>
                                        </div>
                                        {isOverdue(tx.dueDate) && (
                                            <div className="flex items-center gap-2 text-red-400 text-xs bg-red-500/10 p-2 rounded-lg">
                                                <AlertTriangle size={14} /> Overdue! Fine may apply.
                                            </div>
                                        )}
                                        <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between w-full">
                                            <span className="text-xs text-primaryPink font-medium group-hover:underline">View Details →</span>
                                            {hasPendingRequest ? (
                                                <button disabled className="bg-gray-600 text-white px-3 py-1 rounded text-xs cursor-not-allowed">Requested</button>
                                            ) : (
                                                <button onClick={(e) => handleRequestReturn(e, tx.id)} className="bg-pink-600 hover:bg-pink-700 text-white px-3 py-1 rounded text-xs transition">Request Return</button>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            )})}
                        </div>
                    )}
                </div>
            )}

            {/* ADMIN: Actions & System */}
            {role === 'ADMIN' && (
                <div className="flex justify-end mb-6">
                    <button onClick={async () => {
                        if (!window.confirm("This will delete ALL data. Continue?")) return;
                        try {
                            const res = await api.post('/admin/reset-system');
                            alert(res.data);
                            window.location.reload();
                        } catch(e) {
                            alert("Failed to reset system");
                        }
                    }} className="flex items-center gap-2 bg-red-500/20 text-red-500 hover:bg-red-500 hover:text-white border border-red-500/50 px-4 py-2 rounded-xl font-bold uppercase text-sm tracking-wider transition-all shadow-[0_0_15px_rgba(239,68,68,0.2)] hover:shadow-[0_0_20px_rgba(239,68,68,0.5)]">
                        <AlertTriangle size={18} /> Reset System
                    </button>
                </div>
            )}

            {/* ADMIN: Borrowed Books Table */}
            {role === 'ADMIN' && (
                <div className="glass-panel rounded-2xl p-6 border border-slate-200 dark:border-white/5 overflow-x-auto">
                    <h3 className="text-xl text-slate-800 dark:text-white font-medium mb-4">All Borrowed Books</h3>
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-white/5 border-b border-white/10">
                                <th className="p-3 font-medium text-textMuted text-sm">User</th>
                                <th className="p-3 font-medium text-textMuted text-sm">Book</th>
                                <th className="p-3 font-medium text-textMuted text-sm">Author</th>
                                <th className="p-3 font-medium text-textMuted text-sm">Issue Date</th>
                                <th className="p-3 font-medium text-textMuted text-sm">Due Date</th>
                                <th className="p-3 font-medium text-textMuted text-sm">Status</th>
                                <th className="p-3 font-medium text-textMuted text-sm">Fine</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.map((tx, i) => (
                                <motion.tr key={tx.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }} className="border-b border-white/5 last:border-none hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                                    <td className="p-3 text-slate-800 dark:text-white text-sm font-medium">{tx.userName || "System"}</td>
                                    <td className="p-3 text-gray-300 text-sm">{tx.bookTitle}</td>
                                    <td className="p-3 text-textMuted text-sm">{tx.bookAuthor}</td>
                                    <td className="p-3 text-textMuted text-sm">{tx.issueDate}</td>
                                    <td className="p-3 text-textMuted text-sm">{tx.dueDate}</td>
                                    <td className="p-3 text-sm">
                                        {tx.status === 'ISSUED' ? (
                                            <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded-md text-xs">ISSUED</span>
                                        ) : (
                                            <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded-md text-xs">RETURNED</span>
                                        )}
                                    </td>
                                    <td className="p-3 text-sm">{tx.fine > 0 ? <span className="text-red-400 font-medium">₹{tx.fine}</span> : <span className="text-textMuted">-</span>}</td>
                                </motion.tr>
                            ))}
                            {transactions.length === 0 && (
                                <tr><td colSpan={7} className="p-4 text-center text-textMuted text-sm">No transactions yet</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* USER: History */}
            {role !== 'ADMIN' && transactions.filter(t => t.status === 'RETURNED').length > 0 && (
                <div className="glass-panel rounded-2xl p-6 border border-slate-200 dark:border-white/5">
                    <h3 className="text-xl text-slate-800 dark:text-white font-medium mb-4">Return History</h3>
                    <div className="space-y-3">
                        {transactions.filter(t => t.status === 'RETURNED').map((tx, i) => (
                            <div key={tx.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-white/5 rounded-xl text-sm border border-slate-200 dark:border-white/5">
                                <div>
                                    <p className="text-slate-800 dark:text-white font-medium">{tx.bookTitle}</p>
                                    <p className="text-textMuted text-xs">{tx.issueDate} → {tx.returnDate}</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    {tx.fine > 0 && <span className="text-red-400 text-xs font-medium">Fine: ₹{tx.fine}</span>}
                                    <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded-md text-xs">RETURNED</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
        </PageWrapper>
    );
};

export default Dashboard;
