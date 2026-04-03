import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PageWrapper from '../components/PageWrapper';
import { motion } from 'framer-motion';
import { Library, ShieldCheck, Zap, BookOpen } from 'lucide-react';

const Home = () => {
    const [offset, setOffset] = useState(0);

    useEffect(() => {
        const handleScroll = () => {
            if (window.innerWidth >= 768) {
                setOffset(window.pageYOffset);
            }
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <PageWrapper>
        <div className="min-h-screen bg-bg-color text-text-color font-sans selection:bg-primaryPink selection:text-white overflow-x-hidden">
            {/* Navbar for Home */}
            <nav className="glass-panel sticky top-0 z-50 px-6 py-4 flex items-center justify-between border-b border-white/5 backdrop-blur-xl bg-bg-color/40">
                <div className="flex items-center gap-2">
                    <Library className="text-primaryPink" size={28} />
                    <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">SmartLib<span className="text-primaryPink">.</span></h1>
                </div>
                <div className="flex items-center gap-4">
                    <Link to="/login" className="px-5 py-2 rounded-full font-medium text-sm text-textMuted hover:text-slate-800 dark:hover:text-white transition">Login</Link>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative pt-32 pb-20 px-6 lg:pt-48 lg:pb-32 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-bg-color via-bg-color/90 to-primaryPink/5 -z-10" style={{ transform: `translateY(${offset * 0.3}px)` }} />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primaryPink rounded-full blur-[120px] opacity-10 -z-10 animate-pulse" />
                
                <div className="max-w-5xl mx-auto text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                    >
                        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 text-slate-800 dark:text-white">
                            Smart Library <br className="hidden md:block" />
                            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primaryPink to-purple-500">
                                Management System
                            </span>
                        </h1>
                        <p className="text-lg md:text-2xl text-gray-400 mb-12 max-w-2xl mx-auto leading-relaxed">
                            Organize, read, and manage collections with a next-generation library experience. Beautifully designed and lightning fast.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link to="/login" className="w-full sm:w-auto px-8 py-3 rounded-full text-base font-medium bg-gradient-to-r from-primaryPink to-purple-600 text-white shadow-[0_0_20px_rgba(244,114,182,0.4)] hover:shadow-[0_0_30px_rgba(244,114,182,0.6)] transition duration-300 hover:-translate-y-1">
                                Get Started
                            </Link>
                            <a href="#features" className="w-full sm:w-auto px-8 py-3 rounded-full text-base font-medium glass-panel text-slate-800 dark:text-white hover:bg-primaryPink/10 transition duration-300 border border-slate-200 dark:border-white/10">
                                View Features
                            </a>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-24 px-6 bg-bg-color/50">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-5xl font-bold mb-4 text-slate-800 dark:text-white">Powerful Features</h2>
                        <p className="text-textMuted">Everything you need to manage a modern library.</p>
                    </div>
                    
                    <div className="grid md:grid-cols-3 gap-6">
                        {[
                            { icon: <BookOpen className="text-primaryPink" size={32}/>, title: "Extensive Catalog", desc: "Easily manage thousands of books with an intuitive interface." },
                            { icon: <Zap className="text-primaryPink" size={32}/>, title: "Lighting Fast", desc: "Built on a modern stack ensuring zero lag and real-time updates." },
                            { icon: <ShieldCheck className="text-primaryPink" size={32}/>, title: "Secure System", desc: "Advanced authentication and role-based access control." }
                        ].map((feature, i) => (
                            <motion.div 
                                key={i}
                                whileHover={{ y: -10 }}
                                className="glass-panel p-8 rounded-2xl border border-slate-200 dark:border-white/5 hover:border-primaryPink/30 transition-colors bg-bg-primary"
                            >
                                <div className="p-4 bg-slate-100 dark:bg-white/5 rounded-xl w-fit mb-6">
                                    {feature.icon}
                                </div>
                                <h3 className="text-xl font-bold mb-3 text-slate-800 dark:text-white">{feature.title}</h3>
                                <p className="text-textMuted leading-relaxed">{feature.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* About Section */}
            <section className="py-24 px-6 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-bg-color via-bg-color to-bg-color/80 -z-10" style={{ transform: `translateY(${offset * 0.15}px)` }} />
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-12">
                    <div className="flex-1 space-y-6">
                        <h2 className="text-3xl md:text-5xl font-bold text-slate-800 dark:text-white">About the System</h2>
                        <p className="text-textMuted text-lg leading-relaxed">
                            Designed with the future in mind, this Library Management System drops the clunky legacy interfaces for a modern, glass-paneled experience. We aim to make borrowing, returning, and tracking books as effortless as possible.
                        </p>
                        <ul className="space-y-3">
                            {["Automated Fine Calculations", "Borrowing Limit Checks", "Real-time Dashboard Analytics"].map((item, i) => (
                                <li key={i} className="flex items-center gap-3 text-gray-300">
                                    <div className="w-2 h-2 rounded-full bg-[#f472b6]" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="flex-1 relative">
                        <div className="absolute inset-0 bg-gradient-to-r from-[#f472b6] to-purple-600 rounded-2xl blur-3xl opacity-20 animate-pulse" />
                        <motion.div 
                            whileHover={{ scale: 1.02 }}
                            className="glass-panel p-2 rounded-2xl relative mt-10 md:mt-0"
                        >
                            <img src="https://images.unsplash.com/photo-1568667256549-094345857637?auto=format&fit=crop&q=80" alt="Library" className="rounded-xl object-cover w-full h-[300px] md:h-[400px]" />
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Gallery Section */}
            <section className="py-24 px-6 bg-black">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-5xl font-bold mb-4">Our Gallery</h2>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                            "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&q=80",
                            "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&q=80",
                            "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&q=80",
                            "https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&q=80"
                        ].map((img, i) => (
                            <motion.div key={i} whileHover={{ scale: 1.05 }} className="overflow-hidden rounded-xl h-48">
                                <img src={img} className="w-full h-full object-cover transition duration-300 hover:scale-110" alt="Gallery item" />
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-slate-200 dark:border-white/10 py-12 px-6 bg-bg-color">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-2">
                        <Library className="text-primaryPink" size={24} />
                        <span className="text-xl font-bold text-slate-800 dark:text-white">SmartLib</span>
                    </div>
                    <p className="text-gray-500 text-sm">© 2026 SmartLib Management System. All rights reserved.</p>
                </div>
            </footer>
        </div>
        </PageWrapper>
    );
};

export default Home;
