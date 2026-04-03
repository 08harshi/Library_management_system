import React, { useState, useEffect } from 'react';
import { Plus, Search, Trash2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api, { bookAPI } from '../services/api';
import Button from '../components/Button';
import PageWrapper from '../components/PageWrapper';

const Books = () => {
    const [books, setBooks] = useState([]);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [isDeleting, setIsDeleting] = useState(null);
    const [editingBook, setEditingBook] = useState(null);
    const [formData, setFormData] = useState({ title: '', author: '', isbn: '', category: '', quantity: 1, imageFile: null, imagePreview: null });
    const [touched, setTouched] = useState({ title: false, author: false, isbn: false, category: false, quantity: false });
    const [errors, setErrors] = useState({});
    
    const role = localStorage.getItem('role');

    const fetchBooks = async () => {
        try { const res = await api.get('/books'); setBooks(res.data); }
        catch (error) { toast.error("Failed to load books"); }
    };

    useEffect(() => { fetchBooks(); }, []);

    // Validation Rules
    const validateField = (name, value) => {
        let error = null;
        switch (name) {
            case 'title':
                if (!value || value.trim() === '') error = "Title is required";
                else if (!/^[A-Za-z0-9 ]{3,100}$/.test(value)) error = "Title must be 3-100 chars (alphanumeric & spaces)";
                break;
            case 'author':
                if (!value || value.trim() === '') error = "Author is required";
                else if (!/^[A-Za-z ]{3,50}$/.test(value)) error = "Author must be 3-50 chars (alphabets & spaces only)";
                break;
            case 'isbn':
                if (!value || value.trim() === '') error = "ISBN is required";
                else if (!/^(\d{10}|\d{13})$/.test(value)) error = "ISBN must be exactly 10 or 13 digits";
                break;
            case 'category':
                if (!value || value.trim() === '') error = "Category is required";
                else if (!/^[A-Za-z ]{3,50}$/.test(value)) error = "Category must be 3-50 chars (alphabets only)";
                break;
            case 'quantity':
                if (!value) error = "Quantity is required";
                else if (value < 1 || value > 1000) error = "Quantity must be between 1 and 1000";
                break;
            default:
                break;
        }
        return error;
    };

    const handleChange = (e) => {
        const { name, value, files } = e.target;
        
        if (name === 'imageFile' && files && files[0]) {
            const file = files[0];
            setFormData(prev => ({ ...prev, imageFile: file, imagePreview: URL.createObjectURL(file) }));
        } else {
            const val = name === 'quantity' ? (value ? parseInt(value) : '') : value;
            setFormData(prev => ({ ...prev, [name]: val }));
            
            // Real-time validation
            const error = validateField(name, val);
            setErrors(prev => ({ ...prev, [name]: error }));
            setTouched(prev => ({ ...prev, [name]: true }));
        }
    };

    const handleBlur = (e) => {
        const { name, value } = e.target;
        setTouched(prev => ({ ...prev, [name]: true }));
        setErrors(prev => ({ ...prev, [name]: validateField(name, value) }));
    };

    const isFormValid = () => {
        const newErrors = {};
        Object.keys(formData).forEach(key => {
            const error = validateField(key, formData[key]);
            if (error) newErrors[key] = error;
        });
        setErrors(newErrors);
        
        // Mark all touched
        const allTouched = Object.keys(touched).reduce((acc, key) => ({...acc, [key]: true}), {});
        setTouched(allTouched);

        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!isFormValid()) {
            toast.error("Please fill all fields correctly");
            return;
        }
        try {
            const data = new FormData();
            data.append('title', formData.title);
            data.append('author', formData.author);
            data.append('isbn', formData.isbn);
            data.append('category', formData.category);
            data.append('quantity', formData.quantity);
            if (formData.imageFile) {
                data.append('file', formData.imageFile);
            }

            if (editingBook) {
                // Use the new update-with-image endpoint for both image and data updates
                await api.post(`/books/${editingBook}/update-with-image`, data);
                toast.success("Book updated successfully");
            } else {
                if (formData.imageFile) {
                    await bookAPI.addBookWithImage(data);
                } else {
                    await bookAPI.addBook(formData);
                }
                toast.success("Book added successfully");
            }
            closeModal();
            fetchBooks();
        } catch (error) { 
            toast.error(error.response?.data?.error || error.response?.data?.message || `Error ${editingBook ? 'updating' : 'adding'} book`); 
        }
    };

    const openAddModal = () => {
        setEditingBook(null);
        setFormData({ title: '', author: '', isbn: '', category: '', quantity: 1 });
        setErrors({});
        setTouched({ title: false, author: false, isbn: false, category: false, quantity: false });
        setShowModal(true);
    };

    const openEditModal = (book) => {
        setEditingBook(book.id);
        setFormData({ title: book.title, author: book.author, isbn: book.isbn, category: book.category, quantity: book.quantity });
        setErrors({});
        setTouched({ title: true, author: true, isbn: true, category: true, quantity: true });
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingBook(null);
        setFormData({ title: '', author: '', isbn: '', category: '', quantity: 1, imageFile: null, imagePreview: null });
        setErrors({});
        setTouched({ title: false, author: false, isbn: false, category: false, quantity: false });
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this book? This will also remove all associated reservations, borrows, and transaction history for this book.")) return;
        
        setIsDeleting(id);
        try { 
            await api.delete(`/books/${id}`); 
            setBooks(prev => prev.filter(book => book.id !== id));
            toast.success("Book and all related records deleted successfully"); 
        }
        catch (error) { 
            const errorMsg = error.response?.data?.message || "Cannot delete book. It might be currently in an active transaction.";
            toast.error(errorMsg);
            console.error("Delete error:", error);
        }
        finally { setIsDeleting(null); }
    };

    const handleClearBooks = async () => {
        if (books.length === 0) {
            toast.error("There are no books to delete");
            return;
        }
        
        const confirmClear = window.confirm("⚠️ WARNING: Are you sure you want to delete ALL books and ALL related transaction history?");
        
        if (!confirmClear) return;
        
        const secondConfirm = window.confirm("Are you ABSOLUTELY sure? This will wipe all library records including borrows and returns.");
        if (!secondConfirm) return;

        try {
            toast.loading("Clearing all book records...", { id: 'clear-books' });
            const res = await api.delete(`/books/clear`);
            toast.success(res.data?.message || "Library book records cleared successfully", { id: 'clear-books' });
            fetchBooks();
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to clear books system-wide", { id: 'clear-books' });
            console.error("Clear books error:", error);
        }
    };

    const filteredBooks = books.filter(b =>
        b.title.toLowerCase().includes(search.toLowerCase()) || b.author.toLowerCase().includes(search.toLowerCase())
    );

    // Dynamic Input styling based on validation state
    const getInputClass = (name) => {
        const baseClass = "w-full bg-slate-100 dark:bg-white/5 rounded-xl py-3 px-4 text-slate-900 dark:text-white outline-none transition-all text-sm border-2 ";
        if (!touched[name]) return baseClass + "border-slate-200 dark:border-white/10 focus:border-primaryPink/50";
        return baseClass + (errors[name] ? "border-red-500 focus:border-red-400 bg-red-500/5" : "border-emerald-500 focus:border-emerald-400 bg-emerald-500/5 dark:bg-emerald-500/10");
    };

    return (
        <PageWrapper>
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Book Management</h1>
                <div className="flex items-center gap-3 w-full md:w-auto">
                    {role === 'ADMIN' && (
                        <Button 
                            variant="danger" 
                            onClick={handleClearBooks} 
                            disabled={books.length === 0}
                            title={books.length === 0 ? "No books available" : ""}
                        >
                            <Trash2 size={18} /> Clear Data
                        </Button>
                    )}
                    {role === 'ADMIN' && (
                        <Button variant="primary" onClick={openAddModal}>
                            <Plus size={18} /> Add Book
                        </Button>
                    )}
                </div>
            </div>

            <div className="glass-panel p-2 rounded-2xl flex items-center gap-3 border border-slate-200 dark:border-white/10 relative overflow-hidden">
                <div className="pl-4">
                    <Search className="text-slate-400 dark:text-gray-500" size={20} />
                </div>
                <input type="text" placeholder="Search by title or author..." className="bg-transparent border-none outline-none text-slate-800 dark:text-white w-full py-2 placeholder-slate-400 dark:placeholder-gray-500" value={search} onChange={e => setSearch(e.target.value)} />
            </div>

            {filteredBooks.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredBooks.map((book, i) => (
                        <motion.div 
                            initial={{ opacity: 0, y: 20 }} 
                            animate={{ opacity: 1, y: 0 }} 
                            transition={{ delay: i * 0.05 }} 
                            key={book.id} 
                            className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-white/10 shadow-lg hover:shadow-2xl hover:scale-[1.02] transition-all flex flex-col h-full bg-bg-primary"
                        >
                            {/* Book Image */}
                            <div className="mb-4 h-40 bg-slate-100 dark:bg-slate-800/50 rounded-xl overflow-hidden flex items-center justify-center relative border border-slate-100 dark:border-white/5">
                                {book.image ? (
                                    <img 
                                        src={bookAPI.getImage(book.image)}
                                        alt={book.title}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = 'https://via.placeholder.com/150x200?text=' + encodeURIComponent(book.title);
                                        }}
                                    />
                                ) : (
                                    <Plus className="text-slate-300 dark:text-slate-700" size={40} />
                                )}
                            </div>
                            
                            <div className="flex-grow space-y-3">
                                <div className="flex justify-between items-start gap-2">
                                    <h3 className="text-lg font-bold text-slate-800 dark:text-white line-clamp-1">{book.title}</h3>
                                    <span className="px-2.5 py-1 bg-primaryPink/10 rounded-lg text-[10px] font-bold text-primaryPink whitespace-nowrap uppercase">{book.category}</span>
                                </div>
                                
                                <p className="text-sm text-slate-500 dark:text-gray-400 font-medium">{book.author}</p>
                                
                                <div className="pt-2 flex flex-col gap-1.5 border-t border-black/5 dark:border-white/5">
                                    <div className="flex justify-between text-xs text-textMuted">
                                        <span>ISBN:</span>
                                        <span className="font-mono text-slate-700 dark:text-white/80">{book.isbn}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs text-slate-500 dark:text-gray-400 mt-1">
                                        <span>Availability:</span>
                                        <div className="inline-flex items-center gap-1.5 bg-slate-100 dark:bg-black/20 px-2 py-0.5 rounded-md border border-slate-200 dark:border-white/5">
                                            <span className="font-bold text-slate-800 dark:text-white">{book.quantity}</span>
                                            <span className="opacity-50">|</span>
                                            <span className={`font-bold ${book.available > 0 ? 'text-emerald-500 dark:text-emerald-400' : 'text-rose-500 dark:text-rose-400'}`}>{book.available}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {role === 'ADMIN' && (
                                <div className="grid grid-cols-2 gap-3 mt-5 pt-4 border-t border-white/10">
                                    <button 
                                        type="button"
                                        onClick={() => openEditModal(book)}
                                        className="py-2 px-3 flex items-center justify-center gap-2 bg-primaryPink/10 text-primaryPink hover:bg-primaryPink/20 rounded-xl transition-colors text-sm font-semibold"
                                    >
                                        Edit
                                    </button>
                                    <button 
                                        type="button"
                                        onClick={() => handleDelete(book.id)} 
                                        disabled={isDeleting === book.id}
                                        className="py-2 px-3 flex items-center justify-center gap-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-xl transition-colors disabled:opacity-50 text-sm font-semibold"
                                    >
                                        {isDeleting === book.id ? (
                                            <div className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin"></div>
                                        ) : (
                                            <>
                                                <Trash2 size={16} /> Delete
                                            </>
                                        )}
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    ))}
                </div>
            ) : (
                <div className="glass-panel p-12 text-center rounded-2xl border border-slate-200 dark:border-white/10">
                    <p className="text-slate-500 dark:text-gray-400 text-lg">No books found matching your search.</p>
                </div>
            )}

            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
                        <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }} className="glass-panel p-8 md:p-10 rounded-3xl w-full max-w-lg border border-slate-200 dark:border-white/10 shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto custom-scrollbar bg-bg-primary">
                            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primaryPink to-purple-500"></div>
                            
                            <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">{editingBook ? 'Edit Book' : 'Add New Book'}</h2>
                            <p className="text-slate-500 dark:text-gray-400 text-sm mb-8">Enter the book details below. All fields are required.</p>
                            
                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider ml-1">Title</label>
                                    <input type="text" name="title" placeholder="e.g. The Great Gatsby" value={formData.title} onChange={handleChange} onBlur={handleBlur} className={getInputClass('title')} />
                                    {touched.title && <div className="h-4 pl-1 mt-1">
                                        {errors.title ? <p className="text-red-500 text-sm font-medium flex items-center gap-1"><AlertCircle size={14}/> {errors.title}</p> 
                                        : <p className="text-green-500 text-sm font-medium">Title looks good!</p>}
                                    </div>}
                                </div>
                                
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider ml-1">Author</label>
                                    <input type="text" name="author" placeholder="e.g. F. Scott Fitzgerald" value={formData.author} onChange={handleChange} onBlur={handleBlur} className={getInputClass('author')} />
                                    {touched.author && <div className="h-4 pl-1 mt-1">
                                        {errors.author ? <p className="text-red-500 text-sm font-medium flex items-center gap-1"><AlertCircle size={14}/> {errors.author}</p> 
                                        : <p className="text-green-500 text-sm font-medium">Author name valid.</p>}
                                    </div>}
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold text-textMuted uppercase tracking-wider ml-1">ISBN</label>
                                        <input type="text" name="isbn" placeholder="10 or 13 digits" value={formData.isbn} onChange={handleChange} onBlur={handleBlur} className={getInputClass('isbn')} />
                                        {touched.isbn && <div className="h-4 pl-1 mt-1">
                                            {errors.isbn ? <p className="text-red-500 text-sm font-medium flex items-center gap-1"><AlertCircle size={14}/> {errors.isbn}</p> 
                                            : <p className="text-green-500 text-sm font-medium">Valid ISBN format.</p>}
                                        </div>}
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold text-textMuted uppercase tracking-wider ml-1">Category</label>
                                        <input type="text" name="category" placeholder="e.g. Fiction" value={formData.category} onChange={handleChange} onBlur={handleBlur} className={getInputClass('category')} />
                                        {touched.category && <div className="h-4 pl-1 mt-1">
                                            {errors.category ? <p className="text-red-500 text-sm font-medium flex items-center gap-1"><AlertCircle size={14}/> {errors.category}</p> 
                                            : <p className="text-green-500 text-sm font-medium">Category looks good.</p>}
                                        </div>}
                                    </div>
                                </div>
                                
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-textMuted uppercase tracking-wider ml-1">Quantity</label>
                                    <input type="number" name="quantity" min="1" max="1000" placeholder="1" value={formData.quantity} onChange={handleChange} onBlur={handleBlur} className={getInputClass('quantity')} />
                                    {touched.quantity && <div className="h-4 pl-1 mt-1">
                                        {errors.quantity ? <p className="text-red-500 text-sm font-medium flex items-center gap-1"><AlertCircle size={14}/> {errors.quantity}</p> 
                                        : <p className="text-green-500 text-sm font-medium">Quantity is valid.</p>}
                                    </div>}
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-textMuted uppercase tracking-wider ml-1">Book Image (Optional)</label>
                                    <input type="file" name="imageFile" accept="image/*" onChange={handleChange} className="w-full bg-slate-50 dark:bg-white/5 rounded-xl py-3 px-4 text-slate-800 dark:text-white outline-none transition-all text-sm border-2 border-slate-200 dark:border-white/10 focus:border-primaryPink/50" />
                                    {formData.imagePreview && (
                                        <div className="mt-3 h-32 rounded-lg overflow-hidden border-2 border-primaryPink/30">
                                            <img src={formData.imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                        </div>
                                    )}
                                </div>
                                
                                <div className="flex justify-end gap-3 pt-6 border-t border-black/5 dark:border-white/5 sm:flex-row flex-col-reverse">
                                    <Button variant="secondary" onClick={closeModal} fullWidth className="sm:w-auto">Cancel</Button>
                                    <Button type="submit" variant="primary" fullWidth className="sm:w-auto" disabled={Object.keys(errors).some(k => errors[k]) || (!editingBook && !Object.keys(touched).some(k => touched[k]))}>
                                        {editingBook ? 'Update Book' : 'Save Book'}
                                    </Button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
        </PageWrapper>
    );
};

export default Books;
