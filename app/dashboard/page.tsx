'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Download, LayoutDashboard, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

export default function Dashboard() {
    const router = useRouter();
    const { user, refreshUser, isAuthenticated, isLoading } = useAuth();
    const [transferData, setTransferData] = useState({ recipientEmail: '', amount: '' });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [transactionPin, setTransactionPin] = useState('');

    // Transaction History State
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [transactions, setTransactions] = useState<any[]>([]);
    const [historyLoading, setHistoryLoading] = useState(true);

    // Modal States
    const [isDepositOpen, setIsDepositOpen] = useState(false);
    const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
    const [amountInput, setAmountInput] = useState('');
    const [actionLoading, setActionLoading] = useState(false);

    // Withdraw to Bank State
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [banks, setBanks] = useState<any[]>([]);
    const [selectedBank, setSelectedBank] = useState('');
    const [withdrawAccountNumber, setWithdrawAccountNumber] = useState('');
    const [resolvedAccountName, setResolvedAccountName] = useState('');
    const [isResolving, setIsResolving] = useState(false);

    useEffect(() => {
        if (!isLoading) {
            if (!isAuthenticated) {
                router.push('/login');
            } else {
                fetchTransactions();
            }
        }
    }, [isLoading, isAuthenticated, router]);

    // Fetch Banks when Withdraw Modal Opens
    useEffect(() => {
        if (isWithdrawOpen && banks.length === 0) {
            api.get('/paystack/banks')
                .then(res => setBanks(res.data))
                .catch(err => console.error('Failed to fetch banks', err));
        }
    }, [isWithdrawOpen, banks.length]);

    // Resolve Account Number
    useEffect(() => {
        if (withdrawAccountNumber.length === 10 && selectedBank) {
            setIsResolving(true);
            setResolvedAccountName('');
            api.post('/paystack/resolve', {
                accountNumber: withdrawAccountNumber,
                bankCode: selectedBank
            })
                .then(res => setResolvedAccountName(res.data.account_name))
                .catch(() => setResolvedAccountName('Could not resolve account'))
                .finally(() => setIsResolving(false));
        } else {
            setResolvedAccountName('');
        }
    }, [withdrawAccountNumber, selectedBank]);

    const fetchTransactions = async () => {
        try {
            const res = await api.get('/transactions');
            setTransactions(res.data);
        } catch (error) {
            console.error('Failed to fetch transactions');
        } finally {
            setHistoryLoading(false);
        }
    };

    const handleTransfer = async (e: React.FormEvent) => {
        e.preventDefault();

        if (transferData.recipientEmail === user?.email) {
            setMessage('You cannot send money to yourself');
            return;
        }

        setLoading(true);
        setMessage('');

        try {
            await api.post('/transfer', {
                recipientEmail: transferData.recipientEmail,
                amount: parseFloat(transferData.amount),
                pin: transactionPin
            });
            setMessage('Transfer successful!');
            setTransferData({ recipientEmail: '', amount: '' });
            setTransactionPin('');
            refreshUser();
            fetchTransactions(); // Update history
        } catch (err: any) {
            setMessage(err.response?.data?.message || 'Transfer failed');
        } finally {
            setLoading(false);
        }
    };

    const handleDeposit = () => {
        if (!amountInput || isNaN(parseFloat(amountInput))) return;
        setActionLoading(true);
        api.post('/paystack/initialize', {
            amount: parseFloat(amountInput),
            email: user?.email
        })
            .then(res => {
                window.location.href = res.data.authorization_url;
            })
            .catch(err => {
                alert(err.response?.data?.message || 'Payment initialization failed');
                setActionLoading(false);
            });
    };

    const handleWithdraw = async () => {
        if (!amountInput || isNaN(parseFloat(amountInput)) || !selectedBank || !withdrawAccountNumber || !resolvedAccountName) {
            alert('Please fill all fields and wait for account resolution.');
            return;
        }

        setActionLoading(true);
        try {
            await api.post('/withdraw-to-bank', {
                amount: parseFloat(amountInput),
                accountNumber: withdrawAccountNumber,
                bankCode: selectedBank,
                accountName: resolvedAccountName,
                pin: transactionPin
            });
            await refreshUser();
            await fetchTransactions();
            setIsWithdrawOpen(false);
            setAmountInput('');
            setWithdrawAccountNumber('');
            setSelectedBank('');
            setResolvedAccountName('');
            setTransactionPin('');
            alert('Withdrawal processed successfully');
        } catch (err: any) {
            alert(err.response?.data?.message || 'Withdrawal failed');
        } finally {
            setActionLoading(false);
        }
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const generateReceipt = (tx: any) => {
        const doc = new jsPDF();
        const isOutgoing = tx.senderId === parseInt(user?.id || '0');

        // Header
        doc.setFontSize(22);
        doc.setTextColor(37, 99, 235); // blue-600
        doc.text('PayFlow', 105, 20, { align: 'center' });

        doc.setFontSize(16);
        doc.setTextColor(30, 41, 59); // slate-800
        doc.text('Transaction Receipt', 105, 30, { align: 'center' });

        doc.setDrawColor(226, 232, 240); // slate-200
        doc.line(20, 35, 190, 35);

        // Details
        const details = [
            ['Transaction ID', tx.reference],
            ['Date', new Date(tx.createdAt).toLocaleString()],
            ['Amount', `$${Number(tx.amount).toFixed(2)}`],
            ['Type', isOutgoing ? 'Debit (Sent)' : 'Credit (Received)'],
            ['Status', tx.status.toUpperCase()],
            ['From', tx.sender ? `${tx.sender.name} (${tx.sender.email})` : 'PayFlow External'],
            ['To', tx.receiver ? `${tx.receiver.name} (${tx.receiver.email})` : 'Recipient Account']
        ];

        autoTable(doc, {
            startY: 45,
            head: [['Field', 'Description']],
            body: details,
            theme: 'striped',
            headStyles: { fillColor: [37, 99, 235] },
            styles: { fontSize: 10, cellPadding: 5 }
        });

        // Footer
        doc.setFontSize(10);
        doc.setTextColor(100, 116, 139); // slate-500
        doc.text('Thank you for using PayFlow!', 105, (doc as any).lastAutoTable.finalY + 20, { align: 'center' });

        doc.save(`receipt-${tx.reference}.pdf`);
    };

    if (isLoading || !user) {
        return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
    }

    const balance = user.balance || 0;

    return (
        <div className="space-y-10 max-w-5xl mx-auto px-4 pb-20">
            <div className="flex justify-between items-center pb-6 border-b border-slate-200 dark:border-slate-800">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">Dashboard</h1>
                    <p className="text-slate-500 mt-1 text-lg">Good day, {user.name}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Balance Card */}
                <Card className="bg-gradient-to-br from-indigo-600 to-violet-700 text-white border-none shadow-xl shadow-indigo-500/20 p-8 rounded-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32 blur-3xl"></div>
                    <div className="relative z-10">
                        <h2 className="text-indigo-100 font-medium mb-2 text-lg">Total Balance</h2>
                        <p className="text-5xl font-bold tracking-tight mb-8">${Number(balance).toFixed(2)}</p>
                        <div className="flex gap-4">
                            <Button onClick={() => { setAmountInput(''); setIsDepositOpen(true); }} className="bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm px-6 h-12 text-base">
                                + Add Money
                            </Button>
                            <Button onClick={() => { setAmountInput(''); setIsWithdrawOpen(true); }} className="bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-sm px-6 h-12 text-base">
                                Withdraw
                            </Button>
                        </div>
                    </div>
                </Card>

                {/* Transfer Card */}
                <Card className="p-8 border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl">
                    <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-slate-100 underline decoration-blue-500/30 underline-offset-8">Quick Transfer</h2>
                    <form onSubmit={handleTransfer} className="space-y-5">
                        <Input
                            label="Recipient Email"
                            type="email"
                            placeholder="friend@example.com"
                            value={transferData.recipientEmail}
                            onChange={(e) => setTransferData({ ...transferData, recipientEmail: e.target.value })}
                            required
                            className="h-12"
                        />
                        <Input
                            label="Amount"
                            type="number"
                            min="0.01"
                            step="0.01"
                            placeholder="0.00"
                            value={transferData.amount}
                            onChange={(e) => setTransferData({ ...transferData, amount: e.target.value })}
                            required
                            className="h-12"
                        />
                        {user.hasPin && (
                            <Input
                                label="Transaction PIN"
                                type="password"
                                maxLength={4}
                                placeholder="****"
                                value={transactionPin}
                                onChange={(e) => setTransactionPin(e.target.value)}
                                required
                                className="h-12 border-blue-100 focus:border-blue-500"
                            />
                        )}
                        {message && (
                            <div className={`p-3 rounded-lg text-sm font-medium ${message.includes('success') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                                {message}
                            </div>
                        )}
                        <Button type="submit" className="w-full h-12 text-base bg-slate-900 hover:bg-slate-800 text-white shadow-lg shadow-slate-200" disabled={loading}>
                            {loading ? 'Processing...' : 'Send Money'}
                        </Button>
                    </form>
                </Card>
            </div>

            {/* Recent Activity */}
            <div>
                <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-slate-100">Recent Activity</h2>
                <Card className="min-h-[300px] border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl overflow-hidden">
                    {historyLoading ? (
                        <div className="flex justify-center p-12 text-slate-400">Loading transactions...</div>
                    ) : transactions.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                            <div className="text-4xl mb-4">📝</div>
                            <p className="text-lg">No recent transactions</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                            {transactions.map((tx: any) => {
                                const isOutgoing = tx.senderId === parseInt(user.id);
                                return (
                                    <div key={tx.id} className="flex justify-between items-center p-6 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors group">
                                        <div className="flex items-center gap-4">
                                            <div className={cn(
                                                "w-10 h-10 rounded-full flex items-center justify-center transition-transform group-hover:scale-110",
                                                isOutgoing ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'
                                            )}>
                                                {isOutgoing ? <ArrowUpRight className="h-5 w-5" /> : <ArrowDownLeft className="h-5 w-5" />}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-slate-900 dark:text-slate-100">
                                                    {isOutgoing
                                                        ? (tx.receiver ? `Sent to ${tx.receiver.name || tx.receiver.email}` : 'Withdrawal')
                                                        : (tx.sender ? `Received from ${tx.sender.name || tx.sender.email}` : 'Deposit')}
                                                </p>
                                                <p className="text-xs text-slate-500 mt-1">
                                                    {new Date(tx.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} • {new Date(tx.createdAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-6">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50"
                                                onClick={() => generateReceipt(tx)}
                                            >
                                                <Download className="h-4 w-4" />
                                                Receipt
                                            </Button>
                                            <div className={`text-lg font-bold ${isOutgoing ? 'text-slate-900 dark:text-slate-100' : 'text-green-600'}`}>
                                                {isOutgoing ? '-' : '+'}${Number(tx.amount).toFixed(2)}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </Card>
            </div>

            <Modal isOpen={isDepositOpen} onClose={() => setIsDepositOpen(false)} title="Deposit Funds">
                <div className="space-y-6 py-2">
                    <p className="text-slate-600">Enter the amount you wish to deposit via Paystack.</p>
                    <Input
                        label="Amount (NGN)"
                        type="number"
                        value={amountInput}
                        onChange={(e) => setAmountInput(e.target.value)}
                        placeholder="0.00"
                        className="h-12 text-lg"
                    />
                    <Button onClick={handleDeposit} className="w-full h-12 text-base" disabled={actionLoading}>
                        {actionLoading ? 'Redirecting...' : 'Proceed to Payment'}
                    </Button>
                </div>
            </Modal>

            <Modal isOpen={isWithdrawOpen} onClose={() => setIsWithdrawOpen(false)} title="Withdraw to Bank">
                <div className="space-y-6 py-2">
                    <Input
                        label="Amount"
                        type="number"
                        value={amountInput}
                        onChange={(e) => setAmountInput(e.target.value)}
                        placeholder="0.00"
                        className="h-12 text-lg"
                    />

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Select Bank</label>
                        <select
                            className="w-full h-12 rounded-lg border border-slate-300 px-3 bg-white focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                            value={selectedBank}
                            onChange={(e) => setSelectedBank(e.target.value)}
                        >
                            <option value="">Select a bank</option>
                            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                            {banks.map((bank: any) => (
                                <option key={bank.id} value={bank.code}>{bank.name}</option>
                            ))}
                        </select>
                    </div>

                    <Input
                        label="Account Number"
                        type="text"
                        maxLength={10}
                        value={withdrawAccountNumber}
                        onChange={(e) => {
                            const val = e.target.value;
                            if (/^\d*$/.test(val)) setWithdrawAccountNumber(val);
                        }}
                        placeholder="0123456789"
                        className="h-12 text-lg"
                    />

                    {isResolving && <p className="text-sm text-indigo-600 animate-pulse">Resolving account name...</p>}

                    {resolvedAccountName && (
                        <div className={cn(
                            "p-3 rounded-lg text-sm font-medium",
                            resolvedAccountName.includes('Could not') ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"
                        )}>
                            {resolvedAccountName.includes('Could not') ? '⚠️ ' : '✓ '}{resolvedAccountName}
                        </div>
                    )}

                    {user.hasPin && (
                        <Input
                            label="Transaction PIN"
                            type="password"
                            maxLength={4}
                            value={transactionPin}
                            onChange={(e) => setTransactionPin(e.target.value)}
                            placeholder="****"
                            required
                            className="h-12 text-lg border-blue-100"
                        />
                    )}

                    <Button
                        onClick={handleWithdraw}
                        className="w-full h-12 text-base shadow-lg shadow-blue-100"
                        disabled={actionLoading || !resolvedAccountName || resolvedAccountName.includes('Could not')}
                    >
                        {actionLoading ? 'Processing...' : 'Confirm Withdrawal'}
                    </Button>
                </div>
            </Modal>
        </div>
    );
}
