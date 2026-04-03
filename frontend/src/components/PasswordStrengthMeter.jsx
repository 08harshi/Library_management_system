import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';

const PasswordStrengthMeter = ({ password = '' }) => {
    const calculateStrength = useMemo(() => {
        if (!password) return { score: 0, level: 'Weak', color: 'bg-red-500', requirements: [] };

        const requirements = {
            length: password.length >= 8,
            uppercase: /[A-Z]/.test(password),
            lowercase: /[a-z]/.test(password),
            number: /\d/.test(password),
            special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
        };

        const score = Object.values(requirements).filter(Boolean).length;

        let level = 'Weak';
        let color = 'bg-red-500';

        if (score === 5) {
            level = 'Strong';
            color = 'bg-green-500';
        } else if (score >= 3) {
            level = 'Medium';
            color = 'bg-yellow-500';
        }

        return {
            score,
            level,
            color,
            requirements,
            maxScore: 5,
        };
    }, [password]);

    const requirementsList = [
        { key: 'length', label: '8+ characters', met: calculateStrength.requirements.length },
        { key: 'uppercase', label: 'Uppercase letter', met: calculateStrength.requirements.uppercase },
        { key: 'lowercase', label: 'Lowercase letter', met: calculateStrength.requirements.lowercase },
        { key: 'number', label: 'Number', met: calculateStrength.requirements.number },
        { key: 'special', label: 'Special character (!@#$%^&*)', met: calculateStrength.requirements.special },
    ];

    return (
        <div className="space-y-3">
            {/* Strength Bar */}
            <div className="space-y-2">
                <div className="flex justify-between items-center">
                    <span className="text-xs font-medium text-textMuted">Password Strength</span>
                    <motion.span
                        key={calculateStrength.level}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className={`text-xs font-bold px-2 py-1 rounded-full bg-white/10 ${
                            calculateStrength.level === 'Strong'
                                ? 'text-green-400'
                                : calculateStrength.level === 'Medium'
                                ? 'text-yellow-400'
                                : 'text-red-400'
                        }`}
                    >
                        {calculateStrength.level}
                    </motion.span>
                </div>

                <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{
                            width: `${(calculateStrength.score / calculateStrength.maxScore) * 100}%`,
                        }}
                        transition={{ type: 'spring', stiffness: 100, damping: 15 }}
                        className={`h-full rounded-full transition-colors ${calculateStrength.color}`}
                    />
                </div>
            </div>

            {/* Requirements Checklist */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {requirementsList.map((req) => (
                    <motion.div
                        key={req.key}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.05 }}
                        className="flex items-center gap-2 text-xs"
                    >
                        <motion.div
                            animate={{
                                scale: req.met ? 1 : 0.8,
                                backgroundColor: req.met ? '#10b981' : 'rgba(156, 163, 175, 0.2)',
                            }}
                            transition={{ type: 'spring', stiffness: 300 }}
                            className="rounded-full p-0.5"
                        >
                            {req.met ? (
                                <Check size={12} className="text-white" />
                            ) : (
                                <X size={12} className="text-textMuted/50" />
                            )}
                        </motion.div>
                        <span className={req.met ? 'text-green-400' : 'text-textMuted/60'}>
                            {req.label}
                        </span>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default PasswordStrengthMeter;
