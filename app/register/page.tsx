'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export default function Register() {
    const { login } = useAuth();
    const [formData, setFormData] = useState({ name: '', email: '', password: '', pin: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (formData.pin.length !== 4) {
            setError('PIN must be exactly 4 digits');
            setLoading(false);
            return;
        }

        try {
            const res = await api.post('/auth/register', formData);
            login(res.data.token, res.data.user);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen relative overflow-hidden px-4">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/20 rounded-full blur-[120px] -z-10" />

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md"
            >
                <div className="text-center mb-10">
                    <h1 className="text-4xl font-black tracking-tightest mb-2 text-white">Join the Flow<span className="text-primary">.</span></h1>
                    <p className="text-white/40 font-medium">Boutique fintech for the modern era.</p>
                </div>

                <Card variant="glass" className="p-10">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <Input
                            label="Identification"
                            placeholder="John Doe"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                        />
                        <Input
                            label="Email Address"
                            type="email"
                            placeholder="hub@payflow.io"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            required
                        />
                        <Input
                            label="Security Key (Password)"
                            type="password"
                            placeholder="••••••••"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            required
                        />
                        <Input
                            label="Transaction PIN (4 Digits)"
                            type="password"
                            monospace
                            maxLength={4}
                            placeholder="••••"
                            value={formData.pin}
                            onChange={(e) => {
                                const val = e.target.value;
                                if (/^\d*$/.test(val)) setFormData({ ...formData, pin: val });
                            }}
                            required
                        />

                        {error && (
                            <motion.p
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-red-400 text-xs font-bold uppercase tracking-widest text-center"
                            >
                                {error}
                            </motion.p>
                        )}

                        <Button type="submit" className="w-full h-14 rounded-2xl" disabled={loading}>
                            {loading ? 'Processing...' : 'Secure Access'}
                        </Button>
                    </form>

                    <div className="mt-8 text-center text-sm">
                        <span className="text-white/30">Already in the circle? </span>
                        <Link href="/login" className="text-primary font-bold hover:underline underline-offset-4">
                            Authorize Login
                        </Link>
                    </div>
                </Card>
            </motion.div>
        </div>
    );
}
