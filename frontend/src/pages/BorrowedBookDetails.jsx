import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Calendar, Clock, AlertTriangle, CreditCard, CheckCircle, BookOpen, Tag } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../services/api';
import Button from '../components/Button';

const BorrowedBookDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [transaction, setTransaction] = useState(null);
    const [returnRequest, setReturnRequest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);

    const fetchDetails = async () => {
        try {
            // Fetch the specific transaction directly by ID
            const res = await api.get(`/transactions/${id}`);
            const tx = res.data;
            setTransaction(tx);
            // Fetch return requests to check if one already exists
            try {
                const rRes = await api.get('/return-requests/my-requests');
                const req = rRes.data.find(r => r.transaction?.id === tx.id);
                if (req) setReturnRequest(req);
            } catch (e) { console.error("Could not fetch return requests"); }
        } catch (error) {
            toast.error("Failed to load transaction details");
            navigate('/dashboard');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDetails();
    }, [id]);

    if (loading) return (
        <div className="flex flex-col items-center justify-center h-64 gap-4">
            <div className="w-10 h-10 border-4 border-primaryPink border-t-transparent rounded-full animate-spin" />
            <p className="text-textMuted">Loading book details...</p>
        </div>
    );
    if (!transaction) return null;

    const dueDate = new Date(transaction.dueDate);
    const today = new Date();
    const isOverdue = today > dueDate && transaction.status === 'ISSUED';
    const daysLate = isOverdue ? Math.ceil((today - dueDate) / (1000 * 60 * 60 * 24)) : 0;
    const daysRemaining = !isOverdue && transaction.status === 'ISSUED'
        ? Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24)) : 0;

    const calculatedFine = daysLate > 0 ? daysLate * 10 : 0;
    const currentFine = (transaction.fine && transaction.fine > 0) ? transaction.fine : calculatedFine;
    const needsPayment = currentFine > 0 && transaction.paymentStatus !== 'PAID';

    const handlePayment = async () => {
        setProcessing(true);
        try {
            const orderRes = await api.post(`/payment/create-order/${transaction.id}`, { amount: currentFine });
            const order = JSON.parse(orderRes.data);
            const options = {
                key: 'rzp_test_rYQpPZJk2kK1h1',
                amount: order.amount,
                currency: "INR",
                name: "Smart Library System",
                description: `Fine payment for late return of ${transaction.bookTitle}`,
                order_id: order.id,
                handler: async function (response) {
                    try {
                        await api.post(`/payment/verify/${transaction.id}`, {
                            razorpayOrderId: response.razorpay_order_id,
                            razorpayPaymentId: response.razorpay_payment_id,
                            razorpaySignature: response.razorpay_signature
                        });
                        toast.success("Payment Successful!");
                        fetchDetails();
                    } catch (e) {
                        toast.error("Payment verification failed.");
                    }
                },
                theme: { color: "#f472b6" }
            };
            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', () => toast.error("Payment Failed"));
            rzp.open();
        } catch (error) {
            toast.error(error.response?.data?.message || "Error initiating payment");
        } finally {
            setProcessing(false);
        }
    };

    const handleRequestReturn = async () => {
        setProcessing(true);
        try {
            await api.post(`/return-requests`, { transactionId: transaction.id });
            // Mark locally so UI updates instantly
            setReturnRequest({ status: 'PENDING' });
            toast.success("Return request sent to admin!");
        } catch (error) {
            const msg = error.response?.data?.error || error.response?.data?.message || error.response?.data || "Failed to send return request";
            toast.error(msg);
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-textMuted hover:text-slate-800 dark:hover:text-white transition-colors group">
                <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
            </button>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel rounded-3xl overflow-hidden border border-slate-200 dark:border-white/10 shadow-2xl bg-bg-primary">
                {/* Status Bar */}
                <div className={`h-3 w-full ${isOverdue ? 'bg-red-500' : transaction.status === 'RETURNED' ? 'bg-green-500' : 'bg-gradient-to-r from-primaryPink to-purple-600'}`} />

                <div className="p-8 md:p-10 space-y-8">
                    {/* Header */}
                    <div>
                        <div className="flex flex-wrap items-center gap-2 mb-3">
                            {transaction.bookCategory ? (
                                <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs font-medium text-textMuted uppercase tracking-wider flex items-center gap-1">
                                    <Tag size={12} /> {transaction.bookCategory}
                                </span>
                            ) : null}
                            {transaction.status === 'RETURNED' && (
                                <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-xs font-medium flex items-center gap-1">
                                    <CheckCircle size={14}/> RETURNED
                                </span>
                            )}
                            {transaction.status === 'ISSUED' && returnRequest?.status === 'PENDING' && (
                                <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-xs font-medium flex items-center gap-1">
                                    <Clock size={14}/> RETURN REQUESTED
                                </span>
                            )}
                            {transaction.status === 'ISSUED' && returnRequest?.status === 'REJECTED' && (
                                <span className="px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-xs font-medium flex items-center gap-1">
                                    <AlertTriangle size={14}/> REQUEST REJECTED
                                </span>
                            )}
                        </div>
                        <div className="flex items-start gap-4">
                            <div className="hidden sm:flex w-16 h-16 rounded-2xl bg-gradient-to-br from-primaryPink/20 to-purple-500/20 border border-white/10 items-center justify-center flex-shrink-0">
                                <BookOpen size={28} className="text-primaryPink" />
                            </div>
                            <div>
                                <h1 className="text-3xl md:text-4xl font-bold text-slate-800 dark:text-white leading-tight">{transaction.bookTitle}</h1>
                                <p className="text-lg text-textMuted mt-1">{transaction.bookAuthor}</p>
                                {transaction.bookIsbn && (
                                    <p className="text-xs text-textMuted/60 mt-1">ISBN: {transaction.bookIsbn}</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Timeline Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-2xl p-5 flex items-start gap-4">
                            <div className="p-3 bg-blue-500/20 text-blue-400 rounded-xl"><Calendar size={24} /></div>
                            <div>
                                <p className="text-textMuted text-sm font-medium">Issue Date</p>
                                <p className="text-slate-800 dark:text-white font-semibold mt-1">{transaction.issueDate}</p>
                            </div>
                        </div>
                        <div className={`bg-slate-50 dark:bg-white/5 border ${isOverdue ? 'border-red-500/30' : 'border-slate-200 dark:border-white/5'} rounded-2xl p-5 flex items-start gap-4`}>
                            <div className={`p-3 rounded-xl ${isOverdue ? 'bg-red-500/20 text-red-400' : 'bg-purple-500/20 text-purple-400'}`}>
                                <Clock size={24} />
                            </div>
                            <div>
                                <p className="text-textMuted text-sm font-medium">Due Date</p>
                                <p className="text-slate-800 dark:text-white font-semibold mt-1">{transaction.dueDate}</p>
                                {transaction.status === 'ISSUED' && (
                                    <p className={`text-xs mt-1 font-medium ${isOverdue ? 'text-red-400' : 'text-green-400'}`}>
                                        {isOverdue ? `${daysLate} days overdue` : `${daysRemaining} days remaining`}
                                    </p>
                                )}
                            </div>
                        </div>
                        {transaction.returnDate && (
                            <div className="bg-green-500/5 border border-green-500/20 rounded-2xl p-5 flex items-start gap-4">
                                <div className="p-3 bg-green-500/20 text-green-400 rounded-xl"><CheckCircle size={24} /></div>
                                <div>
                                    <p className="text-textMuted text-sm font-medium">Returned On</p>
                                    <p className="text-slate-800 dark:text-white font-semibold mt-1">{transaction.returnDate}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Fine & Payment Section (only for ISSUED books) */}
                    {transaction.status === 'ISSUED' && (
                        <div className="pt-6 border-t border-white/5">
                            {currentFine > 0 ? (
                                <div className="bg-gradient-to-br from-red-500/10 to-red-500/5 border border-red-500/20 rounded-2xl p-6">
                                    <div className="flex items-center justify-between flex-wrap gap-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center text-red-400">
                                                <AlertTriangle size={24} />
                                            </div>
                                            <div>
                                                <h3 className="text-red-400 font-semibold mb-1">Overdue Fine</h3>
                                                <p className="text-slate-800 dark:text-white text-2xl font-bold">₹{currentFine}</p>
                                                {transaction.paymentStatus === 'PAID' && (
                                                    <span className="inline-block mt-2 px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded font-medium">Payment Successful</span>
                                                )}
                                            </div>
                                        </div>
                                        {needsPayment && (
                                            <Button variant="danger" onClick={handlePayment} disabled={processing}>
                                                <CreditCard size={18} /> {processing ? 'Processing...' : 'Pay Fine via UPI'}
                                            </Button>
                                        )}
                                    </div>
                                    {needsPayment && (
                                        <p className="text-xs text-red-400/70 mt-4 max-w-md">
                                            Fine is ₹10 per day past the due date. You must clear this before returning the book.
                                        </p>
                                    )}
                                </div>
                            ) : (
                                <div className="bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-2xl p-6 flex flex-col items-center text-center">
                                    <CheckCircle size={32} className="text-green-400 mb-3" />
                                    <h3 className="text-slate-800 dark:text-white font-medium mb-1">No Fines Due</h3>
                                    <p className="text-textMuted text-sm">You're within the return window. No charges apply.</p>
                                </div>
                            )}

                            {/* Return Button */}
                            <div className="mt-8 flex justify-end">
                                {returnRequest?.status === 'PENDING' ? (
                                    <Button variant="secondary" disabled>Waiting for Admin Approval</Button>
                                ) : (
                                    <Button variant="primary" onClick={handleRequestReturn} disabled={needsPayment || processing}>
                                        {processing ? 'Processing...' : '📬 Request Return'}
                                    </Button>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

export default BorrowedBookDetails;
