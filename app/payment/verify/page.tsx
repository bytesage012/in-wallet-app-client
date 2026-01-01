'use client';

import { useEffect, useState, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

function VerifyContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const reference = searchParams.get('reference');
    const { refreshUser } = useAuth();
    const [status, setStatus] = useState<'verifying' | 'success' | 'dev_success' | 'error'>('verifying');
    const [message, setMessage] = useState('Verifying your payment...');
    const verificationAttempted = useRef(false);

    useEffect(() => {
        if (!reference || verificationAttempted.current) return;
        verificationAttempted.current = true; // Prevent double firing in strict mode

        const verify = async () => {
            try {
                const res = await api.get(`/paystack/verify/${reference}`);
                setStatus('success');
                setMessage(res.data.message);

                // Refresh user data before redirecting to show updated balance
                await refreshUser();

                setTimeout(() => router.push('/dashboard'), 3000); // Redirect after 3s
            } catch (err: any) {
                setStatus('error');
                setMessage(err.response?.data?.message || 'Verification failed');
            }
        };

        verify();
    }, [reference, router, refreshUser]);

    return (
        <Card className="w-full max-w-md p-8 text-center">
            <h1 className="text-2xl font-bold mb-4">Payment Verification</h1>
            <p className={`text-lg mb-6 ${status === 'error' ? 'text-red-500' : 'text-slate-600'}`}>
                {message}
            </p>

            {status === 'verifying' && (
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
            )}

            {status === 'success' && (
                <div className="flex flex-col gap-4">
                    <div className="text-green-500 text-5xl">✓</div>
                    <p className="text-sm text-slate-500">Redirecting to dashboard...</p>
                    <Button onClick={() => router.push('/dashboard')}>Go to Dashboard</Button>
                </div>
            )}

            {status === 'error' && (
                <Button onClick={() => router.push('/dashboard')} variant="secondary">Return to Dashboard</Button>
            )}
        </Card>
    );
}

export default function VerifyPayment() {
    return (
        <div className="flex items-center justify-center min-h-[80vh]">
            <Suspense fallback={<div>Loading...</div>}>
                <VerifyContent />
            </Suspense>
        </div>
    );
}
