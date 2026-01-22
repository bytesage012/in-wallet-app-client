'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell, Settings, LogOut, LayoutDashboard, Command } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from './ui/Button';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { cn } from '@/lib/utils';

export function Navbar() {
    const { isAuthenticated, logout, user } = useAuth();
    const pathname = usePathname();
    const [notifications, setNotifications] = useState<any[]>([]);
    const [showNotifications, setShowNotifications] = useState(false);

    useEffect(() => {
        if (isAuthenticated) {
            fetchNotifications();
            const interval = setInterval(fetchNotifications, 30000);
            return () => clearInterval(interval);
        }
    }, [isAuthenticated]);

    const fetchNotifications = async () => {
        try {
            const res = await api.get('/notifications');
            setNotifications(res.data);
        } catch (error) { }
    };

    const unreadCount = notifications.filter(n => !n.isRead).length;

    return (
        <header className="fixed top-8 inset-x-0 z-50 flex justify-center px-6">
            <motion.nav
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="elevated-glass rounded-[1rem] px-8 py-4 flex items-center justify-between w-full max-w-6xl"
            >
                <Link href="/" className="flex items-center gap-3 group">
                    <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-slate-900 group-hover:rotate-12 transition-transform shadow-[0_0_15px_rgba(6,182,212,0.4)]">
                        <Command className="w-5 h-5" strokeWidth={3} />
                    </div>
                    <span className="text-xl font-black tracking-tightest text-white uppercase italic">PayFlow</span>
                </Link>

                <div className="flex items-center gap-6">
                    {isAuthenticated ? (
                        <>
                            <div className="relative">
                                <button
                                    className="p-2 text-white/40 hover:text-white transition-colors relative"
                                    onClick={() => setShowNotifications(!showNotifications)}
                                >
                                    <Bell className="w-5 h-5" />
                                    {unreadCount > 0 && (
                                        <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full shadow-[0_0_10px_rgba(6,182,212,0.8)]" />
                                    )}
                                </button>

                                <AnimatePresence>
                                    {showNotifications && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                            className="absolute right-0 mt-6 w-80 elevated-glass rounded-[1rem] overflow-hidden z-50 p-2"
                                        >
                                            <div className="p-4 border-b border-white/5 flex justify-between items-center">
                                                <h3 className="text-[10px] font-black uppercase tracking-widest text-white/40">Notices</h3>
                                                <span className="numerical-data text-[10px] text-primary">{unreadCount}</span>
                                            </div>
                                            <div className="max-h-80 overflow-y-auto">
                                                {notifications.length === 0 ? (
                                                    <div className="p-8 text-center text-white/10 text-[10px] uppercase font-black tracking-widest">Queue Clear</div>
                                                ) : (
                                                    notifications.map(n => (
                                                        <div key={n.id} className="p-4 hover:bg-white/5 rounded-lg transition-colors cursor-pointer">
                                                            <p className="text-xs text-white/80 leading-relaxed">{n.message}</p>
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            <div className="h-4 w-px bg-white/10" />

                            <Link href="/dashboard">
                                <Button
                                    variant={pathname === '/dashboard' ? 'primary' : 'ghost'}
                                    size="sm"
                                    className={cn(
                                        "hidden md:flex gap-2 transition-all duration-500",
                                        pathname !== '/dashboard' && "text-white/40 hover:text-white"
                                    )}
                                >
                                    <LayoutDashboard className="w-3 h-3" /> Dashboard
                                </Button>
                            </Link>

                            <Link href="/settings">
                                <Button
                                    variant={pathname === '/settings' ? 'primary' : 'ghost'}
                                    size="icon"
                                    className={cn(
                                        "transition-all duration-500",
                                        pathname !== '/settings' && "text-white/40 hover:text-white"
                                    )}
                                >
                                    <Settings className="w-4 h-4" />
                                </Button>
                            </Link>

                            <Button variant="secondary" size="icon" onClick={logout} className="hover:bg-red-500/10 hover:text-red-400 border-none group">
                                <LogOut className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </Button>
                        </>
                    ) : (
                        <div className="flex items-center gap-4">
                            {pathname === '/' ? (
                                <>
                                    <Link href="/login" className="text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-white transition-colors">SignIn</Link>
                                    <Link href="/register">
                                        <Button size="sm">Get Started</Button>
                                    </Link>
                                </>
                            ) : (
                                <Link href="/">
                                    <Button variant="ghost" size="sm" className="text-white/40 hover:text-white">Home</Button>
                                </Link>
                            )}
                        </div>
                    )}
                </div>
            </motion.nav>
        </header>
    );
}
