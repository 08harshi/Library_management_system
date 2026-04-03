import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, X, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const DragDropImageUpload = ({ onImageSelect, initialPreview = null, label = "Upload Image" }) => {
    const [isDragging, setIsDragging] = useState(false);
    const [preview, setPreview] = useState(initialPreview);
    const [fileName, setFileName] = useState('');
    const [imageUrl, setImageUrl] = useState('');

    const ACCEPTED_FORMATS = ['image/jpeg', 'image/png', 'image/webp'];
    const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

    const validateFile = (file) => {
        if (!ACCEPTED_FORMATS.includes(file.type)) {
            toast.error('Invalid image format. Only JPG, PNG, and WebP allowed.');
            return false;
        }
        if (file.size > MAX_FILE_SIZE) {
            toast.error('Image size must be less than 2MB.');
            return false;
        }
        return true;
    };

    const handleFile = (file) => {
        if (!validateFile(file)) return;

        setFileName(file.name);
        const reader = new FileReader();
        reader.onload = (e) => {
            setPreview(e.target.result);
            setImageUrl(''); // Clear URL if file is selected
            onImageSelect({ file, preview: e.target.result, url: null });
            toast.success('Image uploaded successfully!');
        };
        reader.readAsDataURL(file);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFile(files[0]);
        }
    };

    const handleFileInput = (e) => {
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    };

    const handleUrlInput = (url) => {
        if (url.trim()) {
            setImageUrl(url);
            setPreview(url);
            setFileName('');
            onImageSelect({ file: null, preview: url, url: url });
            toast.success('Image URL loaded!');
        }
    };

    const clearImage = () => {
        setPreview(null);
        setFileName('');
        setImageUrl('');
        onImageSelect({ file: null, preview: null, url: null });
    };

    return (
        <div className="w-full space-y-4">
            <label className="text-xs font-medium text-textMuted ml-1">{label}</label>

            {/* Drag and Drop Area */}
            <motion.div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                animate={{ scale: isDragging ? 1.02 : 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 10 }}
                className={`relative border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all ${
                    isDragging
                        ? 'border-primaryPink bg-primaryPink/10'
                        : 'border-textMuted/30 bg-white/5 hover:bg-white/10'
                }`}
            >
                <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileInput}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <motion.div
                    animate={{ y: isDragging ? -5 : 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 10 }}
                    className="flex flex-col items-center gap-3"
                >
                    <Upload
                        size={32}
                        className={`transition-colors ${isDragging ? 'text-primaryPink' : 'text-textMuted'}`}
                    />
                    <div>
                        <p className="text-sm font-medium text-textWhite">
                            {isDragging ? 'Drop your image here' : 'Drag & drop image here'}
                        </p>
                        <p className="text-xs text-textMuted mt-1">or click to browse</p>
                        <p className="text-xs text-textMuted mt-2">JPG, PNG, WebP • Max 2MB</p>
                    </div>
                </motion.div>
            </motion.div>

            {/* Image URL Input */}
            <div className="space-y-2">
                <label className="text-xs font-medium text-textMuted">Or paste image URL:</label>
                <input
                    type="url"
                    placeholder="https://example.com/image.jpg"
                    value={imageUrl}
                    onChange={(e) => handleUrlInput(e.target.value)}
                    className="w-full px-4 py-2 bg-white/5 border border-textMuted/20 rounded-lg text-textWhite placeholder-textMuted/50 focus:outline-none focus:border-primaryPink transition-colors"
                />
            </div>

            {/* Image Preview */}
            {preview && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    className="relative rounded-lg overflow-hidden border border-primaryPink/30 bg-white/5 p-2"
                >
                    <img
                        src={preview}
                        alt="Preview"
                        className="w-full h-40 object-cover rounded-md"
                    />
                    <motion.div
                        animate={{ opacity: 1 }}
                        className="absolute top-2 right-2 flex gap-2"
                    >
                        <div className="bg-green-500/80 text-white p-2 rounded-full backdrop-blur">
                            <CheckCircle size={16} />
                        </div>
                        <button
                            onClick={clearImage}
                            className="bg-red-500/80 text-white p-2 rounded-full hover:bg-red-600 transition-colors backdrop-blur"
                        >
                            <X size={16} />
                        </button>
                    </motion.div>
                    {fileName && (
                        <p className="text-xs text-textMuted mt-2 truncate">{fileName}</p>
                    )}
                </motion.div>
            )}
        </div>
    );
};

export default DragDropImageUpload;
