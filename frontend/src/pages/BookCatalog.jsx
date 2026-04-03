import React, { useState, useEffect } from 'react';
import { Search, BookOpen, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api, { borrowAPI, bookAPI } from '../services/api';
import Button from '../components/Button';
import PageWrapper from '../components/PageWrapper';

const BookCatalog = () => {
    const [books, setBooks] = useState([]);
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [categories, setCategories] = useState([]);
    const [borrowCount, setBorrowCount] = useState(0);

    useEffect(() => {
        fetchBooks();
        fetchBorrowCount();
    }, []);

    const fetchBooks = async () => {
        try {
            const res = await api.get('/books');
            setBooks(res.data);
            const cats = [...new Set(res.data.map(b => b.category).filter(Boolean))];
            setCategories(cats);
        } catch (error) {
            toast.error("Failed to load books");
        }
    };

    const fetchBorrowCount = async () => {
        try {
            const res = await borrowAPI.getBorrowCount();
            setBorrowCount(res.data.borrowCount);
        } catch (error) {
            console.error('Failed to fetch borrow count:', error);
        }
    };

    const handleBorrowRequest = async (bookId) => {
        if (borrowCount >= 3) {
            toast.error("You have reached the maximum borrow limit of 3 books");
            return;
        }

        try {
            await borrowAPI.createRequest(bookId);
            toast.success("Borrow request sent! Waiting for admin approval.");
            fetchBorrowCount();
        } catch (error) {
            toast.error(error.response?.data?.message || "Request failed");
        }
    };

    const filtered = books.filter(b => {
        const matchSearch = b.title.toLowerCase().includes(search.toLowerCase()) || b.author.toLowerCase().includes(search.toLowerCase());
        const matchCat = !categoryFilter || b.category === categoryFilter;
        return matchSearch && matchCat;
    });

    return (
        <PageWrapper>
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Book Catalog</h1>
                
                {/* Borrow Status */}
                <div className="bg-primaryPink/10 px-4 py-2 rounded-lg border border-primaryPink/30">
                    <p className="text-sm text-textMuted">Books Borrowed</p>
                    <div className="flex items-center gap-2">
                        <p className="text-2xl font-bold text-primaryPink">{borrowCount}/3</p>
                        {borrowCount >= 3 && (
                            <div className="flex items-center gap-1 text-red-400 text-sm">
                                <AlertCircle size={16} />
                                <span>Limit reached</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Search & Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 glass-panel p-3 rounded-2xl flex items-center gap-3">
                    <Search className="text-textMuted" size={18} />
                    <input type="text" placeholder="Search by title or author..." value={search} onChange={e => setSearch(e.target.value)}
                        className="bg-transparent border-none outline-none text-slate-800 dark:text-white w-full text-sm" />
                </div>
                <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}
                    className="glass-panel px-4 py-3 rounded-2xl text-slate-800 dark:text-white text-sm outline-none bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/10 focus:border-primaryPink">
                    <option value="" className="text-black">All Categories</option>
                    {categories.map(c => <option key={c} value={c} className="text-black">{c}</option>)}
                </select>
            </div>

            {/* Card Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {filtered.map((book, i) => (
                    <motion.div key={book.id}
                        initial={{ opacity: 0, y: 50 }} 
                        whileInView={{ opacity: 1, y: 0 }} 
                        viewport={{ once: true, margin: "-50px" }}
                        transition={{ duration: 0.5, delay: (i % 4) * 0.1 }}
                        whileHover={{ scale: 1.05 }}
                        className="glass-panel rounded-2xl overflow-hidden shadow-lg border border-slate-200 dark:border-white/10 hover:border-primaryPink/40 transition-colors duration-300 hover:shadow-primaryPink/20">
                        
                        {/* Book Cover */}
                        <div className="h-48 bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden relative">
                            {book.image ? (
                                <img 
                                    src={bookAPI.getImage(book.image)}
                                    alt={book.title}
                                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                                    loading="lazy"
                                    onError={(e) => {
                                        e.target.onerror = null; // Prevent infinite loop
                                        e.target.src = 'https://via.placeholder.com/150x200?text=' + encodeURIComponent(book.title);
                                    }}
                                />
                            ) : (
                                <BookOpen className="text-slate-400 dark:text-slate-600" size={48} />
                            )}
                            <div className="absolute top-2 right-2 px-2 py-1 bg-primaryPink text-white text-[10px] font-bold rounded-lg shadow-lg">
                                {book.category}
                            </div>
                        </div>

                        <div className="p-4 space-y-3 bg-bg-primary">
                            <div>
                                <h3 className="text-slate-800 dark:text-white font-semibold text-sm truncate">{book.title}</h3>
                                <p className="text-slate-500 dark:text-gray-400 text-xs">{book.author}</p>
                            </div>
                            
                            <div className="flex items-center justify-between">
                                <span className={`text-xs font-medium ${book.available > 0 ? 'text-emerald-500 dark:text-emerald-400' : 'text-rose-500 dark:text-rose-400'}`}>
                                    {book.available > 0 ? `${book.available} available` : 'Out of Stock'}
                                </span>
                            </div>

                            <Button 
                                variant={book.available > 0 && borrowCount < 3 ? 'primary' : 'secondary'}
                                onClick={() => handleBorrowRequest(book.id)} 
                                disabled={book.available <= 0 || borrowCount >= 3}
                                fullWidth
                                className="mt-2"
                                title={borrowCount >= 3 ? "You have reached the borrow limit" : ""}
                            >
                                {book.available <= 0 ? 'Out of Stock' : borrowCount >= 3 ? 'Borrow Limit Reached' : 'Request to Borrow'}
                            </Button>
                        </div>
                    </motion.div>
                ))}
            </div>

            {filtered.length === 0 && (
                <div className="text-center py-16 text-textMuted">
                    <BookOpen size={48} className="mx-auto mb-4 opacity-30" />
                    <p>No books found</p>
                </div>
            )}
        </div>
        </PageWrapper>
    );
};

export default BookCatalog;
