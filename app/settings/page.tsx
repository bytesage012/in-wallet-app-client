'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, User, Key, Monitor, Trash2, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import api from '@/lib/api';
import { cn } from '@/lib/utils';

type TabType = 'Identity' | 'Security' | 'Sessions' | 'Danger';

export default function Settings() {
    const { user, refreshUser } = useAuth();
    const [activeTab, setActiveTab] = useState<TabType>('Identity');

    // Form States
    const [profileData, setProfileData] = useState({ name: user?.name || '', email: user?.email || '', currentPassword: '' });
    const [securityData, setSecurityData] = useState({ password: '', pin: '', currentPassword: '' });

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    // Sync profile data when user changes
    useEffect(() => {
        if (user) {
            setProfileData({
                name: user.name || '',
                email: user.email || '',
                currentPassword: ''
            });
        }
    }, [user]);

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });
        try {
            await api.put('/user/profile', profileData);
            await refreshUser();
            setMessage({ type: 'success', text: 'Identity synchronized.' });
            setProfileData(prev => ({ ...prev, currentPassword: '' }));
        } catch (err: any) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Verification failed.' });
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateSecurity = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });
        try {
            await api.put('/user/security', securityData);
            setSecurityData({ password: '', pin: '', currentPassword: '' });
            setMessage({ type: 'success', text: 'Protocols hardened.' });
        } catch (err: any) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Handshake failed.' });
        } finally {
            setLoading(false);
        }
    };

    if (!user) return null;

    const tabs: { id: TabType; label: string; icon: any }[] = [
        { id: 'Identity', label: 'Identity', icon: User },
        { id: 'Security', label: 'Security', icon: Shield },
        { id: 'Sessions', label: 'Sessions', icon: Monitor },
        { id: 'Danger', label: ' Danger Zone', icon: AlertTriangle },
    ];

    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-[1000px] mx-auto px-6 py-12 space-y-12"
        >
            {/* Header */}
            <div>
                <h1 className="text-4xl md:text-7xl font-black tracking-tightest text-white leading-none mb-4">
                    Protocols<span className="text-primary">.</span>
                </h1>
                <p className="text-white/30 text-xl font-medium tracking-tight">System configuration and security hardware.</p>
            </div>

            {/* Premium Tab Navigation */}
            <div className="flex flex-wrap gap-2 p-1 bg-white/[0.02] border border-white/[0.05] rounded-[1.2rem] backdrop-blur-md">
                {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={cn(
                                "relative flex items-center gap-3 px-8 py-4 rounded-[1rem] text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-500",
                                isActive ? "text-slate-900" : "text-white/30 hover:text-white/60"
                            )}
                        >
                            {isActive && (
                                <motion.div
                                    layoutId="activeTab"
                                    className="absolute inset-0 bg-primary rounded-[1rem] shadow-[0_0_20px_rgba(6,182,212,0.4)]"
                                    transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                                />
                            )}
                            <tab.icon className={cn("w-4 h-4 relative z-10", isActive ? "text-slate-900" : "text-white/20")} />
                            <span className="relative z-10">{tab.label}</span>
                        </button>
                    );
                })}
            </div>

            {/* Status Message */}
            <AnimatePresence mode="wait">
                {message.text && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className={cn(
                            "p-6 rounded-2xl flex items-center gap-4 border",
                            message.type === 'success'
                                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                                : "bg-red-500/10 border-red-500/20 text-red-400"
                        )}
                    >
                        {message.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
                        <span className="text-sm font-black uppercase tracking-widest">{message.text}</span>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.3 }}
                >
                    {activeTab === 'Identity' && (
                        <Card className="p-10">
                            <h2 className="text-2xl font-black text-white mb-10 tracking-tight">Institutional identity</h2>
                            <form onSubmit={handleUpdateProfile} className="space-y-8">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <Input
                                        label="Legal Name"
                                        value={profileData.name}
                                        onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                                        required
                                    />
                                    <Input
                                        label="Verified Email"
                                        type="email"
                                        value={profileData.email}
                                        onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="pt-8 border-t border-white/5 font-mono">
                                    <Input
                                        label="Authorization Key (Password)"
                                        type="password"
                                        placeholder="Confirm identity to save changes"
                                        value={profileData.currentPassword}
                                        onChange={(e) => setProfileData({ ...profileData, currentPassword: e.target.value })}
                                        required
                                    />
                                </div>
                                <Button type="submit" disabled={loading} className="h-16 px-12 group">
                                    Sync Identity
                                </Button>
                            </form>
                        </Card>
                    )}

                    {activeTab === 'Security' && (
                        <Card className="p-10">
                            <h2 className="text-2xl font-black text-white mb-10 tracking-tight">Core protection</h2>
                            <form onSubmit={handleUpdateSecurity} className="space-y-8">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <Input
                                        label="Rotation: New Password"
                                        type="password"
                                        placeholder="Leave blank to maintain"
                                        value={securityData.password}
                                        onChange={(e) => setSecurityData({ ...securityData, password: e.target.value })}
                                    />
                                    <Input
                                        label="Asset Guard: 4-Digit PIN"
                                        type="password"
                                        monospace
                                        maxLength={4}
                                        placeholder="Update secure PIN"
                                        value={securityData.pin}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            if (/^\d*$/.test(val)) setSecurityData({ ...securityData, pin: val });
                                        }}
                                    />
                                </div>
                                <div className="pt-8 border-t border-white/5">
                                    <Input
                                        label="Current Authorization Key"
                                        type="password"
                                        placeholder="Verify password for handshake"
                                        value={securityData.currentPassword}
                                        onChange={(e) => setSecurityData({ ...securityData, currentPassword: e.target.value })}
                                        required
                                    />
                                </div>
                                <Button variant="outline" type="submit" disabled={loading} className="h-16 px-12 border-orange-500/20 text-orange-400 hover:bg-orange-500/10">
                                    {loading ? 'Hardening...' : 'Secure Protocols'}
                                </Button>
                            </form>
                        </Card>
                    )}

                    {activeTab === 'Sessions' && (
                        <Card className="p-10">
                            <h2 className="text-2xl font-black text-white mb-10 tracking-tight">Terminal feeds</h2>
                            <div className="space-y-4">
                                <div className="p-8 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-between group hover:border-primary/20 transition-all">
                                    <div className="flex items-center gap-6">
                                        <div className="w-3 h-3 rounded-full bg-primary animate-pulse" />
                                        <div>
                                            <p className="text-lg font-bold text-white uppercase tracking-tighter">Current Session</p>
                                            <p className="text-[10px] font-mono text-white/20 uppercase tracking-[0.2em] mt-2">Chrome / UNIX Terminal • 127.0.0.1</p>
                                        </div>
                                    </div>
                                    <div className="status-badge bg-primary/10 text-primary border-primary/20">Authenticated</div>
                                </div>
                            </div>
                        </Card>
                    )}

                    {activeTab === 'Danger' && (
                        <Card className="p-10 border-red-500/10 bg-red-500/[0.01]">
                            <h2 className="text-2xl font-black text-red-400 mb-10 tracking-tight">Exit protocol</h2>
                            <p className="text-white/30 mb-10 font-medium leading-relaxed max-w-xl">
                                Permanently decommissioning an account is an irreversible operation. All capital must be exited and external flows terminated before finalization.
                            </p>
                            <Button variant="ghost" className="text-red-400/50 hover:text-red-400 hover:bg-red-500/10 h-16 px-10 border border-red-500/10">
                                Initialize Decommission
                            </Button>
                        </Card>
                    )}
                </motion.div>
            </AnimatePresence>
        </motion.div>
    );
}
