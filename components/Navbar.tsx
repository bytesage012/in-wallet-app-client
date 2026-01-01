'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell, Settings, LogOut, LayoutDashboard } from 'lucide-react';
import { Button } from './ui/Button';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { cn } from '@/lib/utils';

export function Navbar() {
    const { isAuthenticated, logout, user } = useAuth();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [notifications, setNotifications] = useState<any[]>([]);
    const [showNotifications, setShowNotifications] = useState(false);

    useEffect(() => {
        if (isAuthenticated) {
            fetchNotifications();
            const interval = setInterval(fetchNotifications, 30000); // Poll every 30s
            return () => clearInterval(interval);
        }
    }, [isAuthenticated]);

    const fetchNotifications = async () => {
        try {
            const res = await api.get('/notifications');
            setNotifications(res.data);
        } catch (error) {
            console.error('Failed to fetch notifications');
        }
    };

    const markAsRead = async (id: number) => {
        try {
            await api.put(`/notifications/${id}/read`);
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
        } catch (error) {
            console.error('Failed to mark as read');
        }
    };

    const unreadCount = notifications.filter(n => !n.isRead).length;

    return (
        <nav className="flex items-center justify-between py-4 mb-8 border-b border-slate-100 dark:border-slate-800 sticky top-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md z-50 px-4">
            <Link href="/" className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
                PayFlow
            </Link>

            <div className="flex items-center gap-2 md:gap-4">
                {isAuthenticated ? (
                    <>
                        <div className="relative">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="relative h-10 w-10 rounded-full"
                                onClick={() => setShowNotifications(!showNotifications)}
                            >
                                <Bell className="h-5 w-5 text-slate-600 dark:text-slate-400" />
                                {unreadCount > 0 && (
                                    <span className="absolute top-2 right-2 h-2.5 w-2.5 bg-red-500 rounded-full border-2 border-white dark:border-slate-950" />
                                )}
                            </Button>

                            {showNotifications && (
                                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden z-50">
                                    <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                                        <h3 className="font-semibold">Notifications</h3>
                                        <span className="text-xs text-slate-500">{unreadCount} new</span>
                                    </div>
                                    <div className="max-h-96 overflow-y-auto">
                                        {notifications.length === 0 ? (
                                            <div className="p-8 text-center text-slate-400 text-sm">No notifications yet</div>
                                        ) : (
                                            notifications.map(n => (
                                                <div
                                                    key={n.id}
                                                    className={cn(
                                                        "p-4 border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer",
                                                        !n.isRead && "bg-blue-50/30 dark:bg-blue-900/10"
                                                    )}
                                                    onClick={() => markAsRead(n.id)}
                                                >
                                                    <p className="text-sm text-slate-800 dark:text-slate-200">{n.message}</p>
                                                    <p className="text-[10px] text-slate-400 mt-1">
                                                        {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </p>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        <Link href="/dashboard">
                            <Button variant="ghost" size="sm" className="hidden md:flex gap-2">
                                <LayoutDashboard className="h-4 w-4" />
                                Dashboard
                            </Button>
                        </Link>

                        <Link href="/settings">
                            <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full">
                                <Settings className="h-5 w-5 text-slate-600 dark:text-slate-400" />
                            </Button>
                        </Link>

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={logout}
                            className="hidden md:flex gap-2 border-slate-200 dark:border-slate-800 hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition-all"
                        >
                            <LogOut className="h-4 w-4" />
                            Logout
                        </Button>
                    </>
                ) : (
                    <>
                        <Link href="/login">
                            <Button variant="ghost" size="sm">Login</Button>
                        </Link>
                        <Link href="/register">
                            <Button size="sm" className="bg-slate-900 hover:bg-slate-800 text-white">Get Started</Button>
                        </Link>
                    </>
                )}
            </div>
        </nav>
    );
}
