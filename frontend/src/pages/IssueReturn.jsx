import React, { useState, useEffect } from 'react';
import { Repeat, CheckCircle, XCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../services/api';
import Button from '../components/Button';
import PageWrapper from '../components/PageWrapper';

const IssueReturn = () => {
    const [transactions, setTransactions] = useState([]);
    const [pendingRequests, setPendingRequests] = useState([]);
    const [returnRequests, setReturnRequests] = useState([]);

    const fetchData = async () => {
        try {
            const txRes = await api.get('/transactions');
            setTransactions(txRes.data.sort((a,b) => b.id - a.id));
        } catch (error) {
            toast.error("Failed to load transactions");
        }
    };

    const fetchPendingRequests = async () => {
        try {
            const res = await api.get('/borrow-requests/pending');
            setPendingRequests(res.data);
        } catch (e) {}
    };

    const fetchReturnRequests = async () => {
        try {
            const res = await api.get('/return-requests');
            setReturnRequests(res.data.filter(r => r.status === 'PENDING'));
        } catch (e) {}
    };

    useEffect(() => {
        fetchData();
        fetchPendingRequests();
        fetchReturnRequests();
    }, []);

    const handleApproveReturn = async (id) => {
        try {
            await api.put(`/return-requests/approve/${id}`);
            toast.success("Return approved successfully!");
            fetchReturnRequests(); fetchData();
        } catch (error) { toast.error(error.response?.data?.message || "Error approving return"); }
    };

    const handleRejectReturn = async (id) => {
        if (!window.confirm("Reject this return request?")) return;
        try {
            await api.put(`/return-requests/reject/${id}`);
            toast.success("Return request rejected");
            fetchReturnRequests();
        } catch (error) { toast.error(error.response?.data?.message || "Error rejecting return"); }
    };

    const handleApprove = async (id) => {
        try {
            await api.post(`/borrow-requests/${id}/approve`);
            toast.success("Request approved & book issued!");
            fetchPendingRequests(); fetchData();
        } catch (error) { toast.error(error.response?.data?.message || "Approval failed"); }
    };

    const handleReject = async (id) => {
        try {
            await api.post(`/borrow-requests/${id}/reject`);
            toast.success("Request rejected");
            fetchPendingRequests();
        } catch (error) { toast.error(error.response?.data?.message || "Rejection failed"); }
    };

    return (
        <PageWrapper>
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Approve Requests & Monitor Returns</h1>

            {pendingRequests.length > 0 && (
                <div className="glass-panel p-6 rounded-2xl">
                    <h2 className="text-xl font-medium text-slate-800 dark:text-white mb-4">Pending Borrow Requests</h2>
                    <div className="space-y-3">
                        {pendingRequests.map((req, i) => (
                            <motion.div key={req.id} initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.1, duration: 0.4 }} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10 gap-4">
                                <div>
                                    <p className="text-slate-800 dark:text-white font-medium">{req.user?.name} <span className="text-textMuted text-xs">({req.user?.email})</span></p>
                                    <p className="text-textMuted text-sm">Book: <span className="text-slate-800 dark:text-white font-medium">{req.book?.title}</span></p>
                                    <p className="text-textMuted text-xs">Requested: {req.requestDate}</p>
                                </div>
                                <div className="flex gap-2 w-full sm:w-auto">
                                    <Button variant="success" onClick={() => handleApprove(req.id)} className="flex-1 sm:flex-none">
                                        <CheckCircle size={16} /> Approve
                                    </Button>
                                    <Button variant="danger" onClick={() => handleReject(req.id)} className="flex-1 sm:flex-none">
                                        <XCircle size={16} /> Reject
                                    </Button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}

            {returnRequests.length > 0 && (
                <div className="glass-panel p-6 rounded-2xl">
                    <h2 className="text-xl font-medium text-slate-800 dark:text-white mb-4">Pending Return Requests</h2>
                    <div className="space-y-3">
                        {returnRequests.map((req, i) => (
                            <motion.div key={req.id} initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.1, duration: 0.4 }} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10 gap-4">
                                <div>
                                    <p className="text-slate-800 dark:text-white font-medium">{req.user?.name} <span className="text-textMuted text-xs">({req.user?.email})</span></p>
                                    <p className="text-textMuted text-sm">Book: <span className="text-slate-800 dark:text-white font-medium">{req.book?.title}</span></p>
                                    <div className="flex items-center gap-3 mt-1">
                                        <span className="text-textMuted text-xs">Requested: {req.requestDate}</span>
                                        {req.transaction?.fine > 0 && (
                                            <span className={`text-xs font-medium px-2 py-0.5 rounded ${req.transaction.paymentStatus === 'PAID' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                                                Fine: ₹{req.transaction.fine} ({req.transaction.paymentStatus})
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="flex gap-2 w-full sm:w-auto">
                                    <Button variant="success" onClick={() => handleApproveReturn(req.id)} className="flex-1 sm:flex-none">
                                        <CheckCircle size={16} /> Approve Return
                                    </Button>
                                    <Button variant="danger" onClick={() => handleRejectReturn(req.id)} className="flex-1 sm:flex-none">
                                        <XCircle size={16} /> Reject
                                    </Button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}

            <div className="glass-panel rounded-2xl overflow-hidden mt-8">
                <div className="p-6 border-b border-white/10">
                    <h2 className="text-xl font-medium text-slate-800 dark:text-white">Transaction History</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse whitespace-nowrap">
                        <thead>
                            <tr className="bg-white/5 border-b border-white/10">
                                <th className="p-4 font-medium text-textMuted text-sm">User</th>
                                <th className="p-4 font-medium text-textMuted text-sm">Book</th>
                                <th className="p-4 font-medium text-textMuted text-sm">Issue/Due Date</th>
                                <th className="p-4 font-medium text-textMuted text-sm">Status</th>
                                <th className="p-4 font-medium text-textMuted text-sm">Fine</th>
                                <th className="p-4 font-medium text-textMuted text-sm">Pay Status</th>
                                <th className="p-4 font-medium text-textMuted text-sm text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.map((tx, i) => (
                                <motion.tr initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} key={tx.id} className="border-b border-white/5 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                                    <td className="p-4 text-slate-800 dark:text-white font-medium text-sm">{tx.userName || "System"}</td>
                                    <td className="p-4 text-textMuted text-sm truncate max-w-[150px]">{tx.bookTitle}</td>
                                    <td className="p-4 text-textMuted text-sm">
                                        <div>{tx.issueDate}</div>
                                        <div className="text-xs opacity-70">Due: {tx.dueDate}</div>
                                        {tx.returnDate && <div className="text-xs text-primaryPink mt-1">Returned: {tx.returnDate}</div>}
                                    </td>
                                    <td className="p-4">
                                        {tx.status === 'ISSUED' ? (
                                            <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded-md text-xs font-medium border border-yellow-500/20">ISSUED</span>
                                        ) : (
                                            <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-md text-xs font-medium border border-blue-500/20">RETURNED</span>
                                        )}
                                    </td>
                                    <td className="p-4 text-sm">
                                        {tx.fine > 0 ? <span className="text-red-400 font-semibold flex items-center">₹{tx.fine}</span> : <span className="text-textMuted">-</span>}
                                    </td>
                                    <td className="p-4">
                                        {tx.fine > 0 ? (
                                            tx.paymentStatus === 'PAID' ? 
                                            <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded-md text-xs font-medium border border-green-500/20">PAID</span> : 
                                            <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded-md text-xs font-medium border border-red-500/20">UNPAID</span>
                                        ) : (
                                            <span className="text-textMuted text-xs">-</span>
                                        )}
                                    </td>
                                    <td className="p-4 text-right">
                                        {tx.status === 'ISSUED' && (
                                            <span className="text-xs text-textMuted px-2 py-1 bg-white/5 rounded">Waiting for Return Req</span>
                                        )}
                                    </td>
                                </motion.tr>
                            ))}
                            {transactions.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="text-center p-8 text-textMuted">No transactions found</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
        </PageWrapper>
    );
};

export default IssueReturn;
