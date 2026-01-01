'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import api from '@/lib/api';

export default function Settings() {
    const { user, refreshUser } = useAuth();
    const [profileData, setProfileData] = useState({ name: user?.name || '', email: user?.email || '' });
    const [securityData, setSecurityData] = useState({ password: '', pin: '' });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });
        try {
            await api.put('/user/profile', profileData);
            await refreshUser();
            setMessage({ type: 'success', text: 'Profile updated successfully' });
        } catch (err: any) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Update failed' });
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
            setSecurityData({ password: '', pin: '' });
            setMessage({ type: 'success', text: 'Security settings updated' });
        } catch (err: any) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Update failed' });
        } finally {
            setLoading(false);
        }
    };

    if (!user) return null;

    return (
        <div className="max-w-4xl mx-auto space-y-8 p-4">
            <h1 className="text-3xl font-bold">Settings</h1>

            {message.text && (
                <div className={`p-4 rounded-lg text-sm font-medium ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                    {message.text}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Profile Form */}
                <Card className="p-6">
                    <h2 className="text-xl font-semibold mb-6">Profile Information</h2>
                    <form onSubmit={handleUpdateProfile} className="space-y-4">
                        <Input
                            label="Name"
                            value={profileData.name}
                            onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                            required
                        />
                        <Input
                            label="Email"
                            type="email"
                            value={profileData.email}
                            onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                            required
                        />
                        <Button type="submit" disabled={loading} className="w-full">
                            {loading ? 'Saving...' : 'Update Profile'}
                        </Button>
                    </form>
                </Card>

                {/* Security Form */}
                <Card className="p-6">
                    <h2 className="text-xl font-semibold mb-6">Security Settings</h2>
                    <form onSubmit={handleUpdateSecurity} className="space-y-4">
                        <Input
                            label="New Password"
                            type="password"
                            placeholder="Leave blank to keep current"
                            value={securityData.password}
                            onChange={(e) => setSecurityData({ ...securityData, password: e.target.value })}
                        />
                        <Input
                            label="Transaction PIN (4 digits)"
                            type="password"
                            maxLength={4}
                            placeholder="Set or change PIN"
                            value={securityData.pin}
                            onChange={(e) => {
                                const val = e.target.value;
                                if (/^\d*$/.test(val)) setSecurityData({ ...securityData, pin: val });
                            }}
                        />
                        <p className="text-xs text-slate-500">The PIN is used to authorize transfers and withdrawals.</p>
                        <Button type="submit" disabled={loading} className="w-full">
                            {loading ? 'Saving...' : 'Update Security'}
                        </Button>
                    </form>
                </Card>
            </div>
        </div>
    );
}
