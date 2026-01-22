'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Download, LayoutDashboard, ArrowUpRight, ArrowDownLeft, Plus, Wallet, Send, History, Briefcase, Activity, ShieldCheck, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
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
    const [transferData, setTransferData] = useState({ recipientEmail: '', amount: '', remark: '' });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [transactionPin, setTransactionPin] = useState('');

    // Transaction History State
    const [transactions, setTransactions] = useState<any[]>([]);
    const [historyLoading, setHistoryLoading] = useState(true);

    // Modal States
    const [isDepositOpen, setIsDepositOpen] = useState(false);
    const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
    const [amountInput, setAmountInput] = useState('');
    const [actionLoading, setActionLoading] = useState(false);

    // Withdraw State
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

    useEffect(() => {
        if (isWithdrawOpen && banks.length === 0) {
            api.get('/paystack/banks').then(res => setBanks(res.data)).catch(() => { });
        }
    }, [isWithdrawOpen, banks]);

    useEffect(() => {
        if (withdrawAccountNumber.length === 10 && selectedBank) {
            setIsResolving(true);
            api.post('/paystack/resolve', { accountNumber: withdrawAccountNumber, bankCode: selectedBank })
                .then(res => setResolvedAccountName(res.data.account_name))
                .catch(() => setResolvedAccountName('Resolution error'))
                .finally(() => setIsResolving(false));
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
        setLoading(true);
        setMessage('');
        try {
            await api.post('/transfer', {
                recipientEmail: transferData.recipientEmail,
                amount: parseFloat(transferData.amount),
                pin: transactionPin,
                remark: transferData.remark
            });
            setMessage('Success: Flow synchronized.');
            setTransferData({ recipientEmail: '', amount: '', remark: '' });
            setTransactionPin('');
            refreshUser();
            fetchTransactions();
        } catch (err: any) {
            setMessage(err.response?.data?.message || 'Handshake failed');
        } finally {
            setLoading(false);
        }
    };

    const handleWithdraw = async () => {
        setActionLoading(true);
        try {
            await api.post('/withdraw-to-bank', {
                amount: parseFloat(amountInput),
                accountNumber: withdrawAccountNumber,
                bankCode: selectedBank,
                accountName: resolvedAccountName,
                pin: transactionPin,
                remark: transferData.remark
            });
            await refreshUser();
            await fetchTransactions();
            setIsWithdrawOpen(false);
            setAmountInput('');
            setWithdrawAccountNumber('');
            setSelectedBank('');
            setResolvedAccountName('');
        } catch (err: any) {
            alert(err.response?.data?.message || 'Withdrawal error');
        } finally {
            setActionLoading(false);
        }
    };

    const generateReceipt = (tx: any) => {
        const doc = new jsPDF();
        doc.setFontSize(18);
        doc.text('PayFlow Transaction Record', 105, 20, { align: 'center' });
        autoTable(doc, {
            startY: 30,
            head: [['Field', 'Data Point']],
            body: [
                ['Reference', tx.reference],
                ['Volume', `$${tx.amount}`],
                ['Type', tx.senderId === parseInt(user?.id || '0') ? 'Debit' : 'Credit'],
                ['Timestamp', new Date(tx.createdAt).toISOString()],
            ],
            theme: 'grid',
            styles: { font: 'courier' }
        });
        doc.save(`ledger-${tx.reference}.pdf`);
    };

    if (isLoading || !user) return null;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="px-6 lg:px-12 py-10 max-w-[1600px] mx-auto space-y-12"
        >
            {/* Header: Institutional Context */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="status-badge bg-primary/10 border-primary/20 text-primary">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                            Live Terminal
                        </div>
                        <div className="status-badge bg-white/5 border-white/10 text-white/40">
                            v2.6.0
                        </div>
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black tracking-tightest text-white leading-none">
                        Capital Insights<span className="text-primary">.</span>
                    </h1>
                </div>
                <div className="flex items-center gap-6 text-white/30 text-xs font-black uppercase tracking-[0.2em]">
                    <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-emerald-500" /> Secure Protocol
                    </div>
                    <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-amber-500" /> Real-time Node
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                {/* Left: Financial Core */}
                <div className="lg:col-span-8 space-y-8">

                    {/* Main Liquidity Display */}
                    <Card className="group py-16 px-12 md:px-16 flex flex-col justify-between overflow-hidden">
                        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/5 to-transparent -z-10 group-hover:from-primary/10 transition-all duration-700" />
                        <div className="absolute top-12 right-12 opacity-5">
                            <Activity className="w-32 h-32 text-primary" />
                        </div>

                        <div>
                            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary/60 mb-8">Aggregated Liquidity Index</p>
                            <div className="flex items-baseline gap-4">
                                <span className="text-3xl font-black text-white/20 tracking-tighter">$</span>
                                <h2 className="text-7xl md:text-9xl font-black text-white tracking-tightest leading-none font-mono">
                                    {Number(user.balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </h2>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-4 mt-16">
                            <Button onClick={() => { setAmountInput(''); setIsDepositOpen(true); }} className="h-16 px-12 rounded-2xl group/btn">
                                <Plus className="w-4 h-4 mr-3 group-hover/btn:rotate-90 transition-transform" />
                                Top Up Flow
                            </Button>
                            <Button variant="secondary" onClick={() => { setAmountInput(''); setIsWithdrawOpen(true); }} className="h-16 px-12 rounded-2xl">
                                Withdraw Capital
                            </Button>
                        </div>
                    </Card>

                    {/* Operational Ledger */}
                    <Card className="p-0 border-white/[0.05]">
                        <div className="p-10 border-b border-white/[0.05] flex items-center justify-between bg-white/[0.01]">
                            <h3 className="text-xl font-black tracking-tighter text-white flex items-center gap-3">
                                <History className="w-5 h-5 text-secondary" /> Transaction Ledger
                            </h3>
                            <button className="text-[10px] uppercase font-black tracking-widest text-primary hover:text-white transition-colors">Export .CSV</button>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-white/[0.05]">
                                        <th className="px-10 py-6 text-left text-[10px] font-black uppercase tracking-widest text-white/20">Entity</th>
                                        <th className="px-10 py-6 text-left text-[10px] font-black uppercase tracking-widest text-white/20">Type</th>
                                        <th className="px-10 py-6 text-right text-[10px] font-black uppercase tracking-widest text-white/20">Volume</th>
                                        <th className="px-10 py-6 text-right text-[10px] font-black uppercase tracking-widest text-white/20">Status</th>
                                        <th className="px-10 py-6 text-right text-[10px] font-black uppercase tracking-widest text-white/20"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/[0.02]">
                                    {transactions.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="px-10 py-20 text-center text-white/10 text-xs italic font-mono uppercase tracking-widest">Awaiting terminal activity...</td>
                                        </tr>
                                    ) : (
                                        transactions.map((tx) => {
                                            const isOutgoing = tx.senderId === parseInt(user.id);
                                            return (
                                                <tr
                                                    key={tx.id}
                                                    className="group hover:bg-white/[0.02] transition-all cursor-pointer"
                                                    onClick={() => router.push(`/transactions/${tx.id}`)}
                                                >
                                                    <td className="px-10 py-8">
                                                        <div className="flex items-center gap-4">
                                                            <div className={cn(
                                                                "w-10 h-10 rounded-xl flex items-center justify-center border",
                                                                isOutgoing ? 'bg-red-500/5 border-red-500/20 text-red-400' : 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400'
                                                            )}>
                                                                {isOutgoing ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-bold text-white group-hover:text-primary transition-colors">
                                                                    {isOutgoing ? (tx.receiver?.name || 'External Flow') : (tx.sender?.name || 'Injection')}
                                                                </p>
                                                                <p className="text-[10px] font-mono text-white/20 tracking-tighter mt-1">{tx.reference}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-10 py-8">
                                                        <span className="text-[10px] font-black uppercase tracking-widest text-white/30">{isOutgoing ? 'Debit' : 'Credit'}</span>
                                                    </td>
                                                    <td className="px-10 py-8 text-right font-mono text-lg font-black text-white">
                                                        {isOutgoing ? '-' : '+'}${Number(tx.amount).toFixed(2)}
                                                    </td>
                                                    <td className="px-10 py-8 text-right">
                                                        <div className="inline-flex items-center gap-2 px-2 py-1 rounded bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase tracking-widest">
                                                            <span className="w-1 h-1 rounded-full bg-emerald-400" /> Settled
                                                        </div>
                                                    </td>
                                                    <td className="px-10 py-8 text-right">
                                                        <button
                                                            onClick={() => generateReceipt(tx)}
                                                            className="p-2 opacity-0 group-hover:opacity-100 bg-white/5 hover:bg-white/10 rounded-lg transition-all"
                                                        >
                                                            <Download className="w-4 h-4 text-white/40" />
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </div>

                {/* Right: Operational Actions & Marketplace Preview */}
                <div className="lg:col-span-4 space-y-8">

                    {/* Express Transfer Module */}
                    <Card variant="glass" className="p-10 border-primary/10">
                        <div className="flex items-center gap-4 mb-10">
                            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20">
                                <Send className="w-5 h-5 text-primary" />
                            </div>
                            <h3 className="text-2xl font-black text-white tracking-tight">Rapid Flow</h3>
                        </div>
                        <form onSubmit={handleTransfer} className="space-y-6">
                            <Input label="Recipient Intelligence" placeholder="unique_id@payflow.io" value={transferData.recipientEmail} onChange={(e) => setTransferData({ ...transferData, recipientEmail: e.target.value })} required />
                            <Input label="Volume Units ($)" type="number" monospace placeholder="0.00" value={transferData.amount} onChange={(e) => setTransferData({ ...transferData, amount: e.target.value })} required />
                            <div className="space-y-2">
                                <label className="text-[10px] uppercase font-black tracking-widest text-foreground/40">Remark</label>
                                <textarea
                                    className="flex w-full rounded-[1rem] border border-white/[0.05] bg-white/[0.02] px-4 py-3 text-sm ring-offset-background placeholder:text-foreground/20 focus-visible:outline-none focus-visible:border-primary/50 focus-visible:ring-1 focus-visible:ring-primary/10 transition-all duration-300 backdrop-blur-sm min-h-[100px] resize-none"
                                    placeholder="Purpose of transaction..."
                                    value={transferData.remark}
                                    onChange={(e) => setTransferData({ ...transferData, remark: e.target.value })}
                                />
                            </div>
                            {user.hasPin && <Input label="Security Key" type="password" maxLength={4} placeholder="••••" value={transactionPin} onChange={(e) => setTransactionPin(e.target.value)} required />}
                            <AnimatePresence>
                                {message && (
                                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className={cn("p-4 rounded-xl text-[10px] font-black uppercase tracking-widest text-center", message.includes('Success') ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400")}>
                                        {message}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                            <Button type="submit" className="w-full h-16 rounded-[1rem]" disabled={loading}>{loading ? 'Synchronizing...' : 'Authorize Transaction'}</Button>
                        </form>
                    </Card>

                    {/* Marketplace Teaser: Assets */}
                    <div className="space-y-4">
                        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20 px-2">Marketplace Operations</p>
                        <Card className="group p-8 cursor-pointer hover:border-primary/30 transition-all">
                            <div className="flex justify-between items-start mb-6">
                                <div className="p-3 bg-secondary/10 rounded-xl border border-secondary/20">
                                    <Briefcase className="w-6 h-6 text-secondary" />
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-black text-secondary uppercase tracking-[0.2em] mb-1">Asset Grade</p>
                                    <p className="text-sm font-bold text-white">Institutional AA</p>
                                </div>
                            </div>
                            <h4 className="text-lg font-black text-white mb-2 tracking-tight">Digital Bond Index II</h4>
                            <p className="text-xs text-white/40 mb-6 font-medium">Yield-bearing liquidity pool with automated rebalancing.</p>
                            <div className="flex items-center justify-between pt-6 border-t border-white/5">
                                <span className="font-mono text-sm text-primary font-bold">5.2% APY</span>
                                <Button variant="ghost" className="h-10 px-6 opacity-0 group-hover:opacity-100 transition-all font-black">Trade</Button>
                            </div>
                        </Card>
                    </div>

                </div>
            </div>

            {/* Modals: Elevated Experience */}
            <Modal isOpen={isDepositOpen} onClose={() => setIsDepositOpen(false)} title="Liquidity Handshake">
                <div className="space-y-8 p-2">
                    <Input label="Volume (USDT Equivalent)" type="number" monospace placeholder="0.00" value={amountInput} onChange={(e) => setAmountInput(e.target.value)} className="text-2xl h-20" />
                    <Button onClick={() => {
                        if (!amountInput) return;
                        setActionLoading(true);
                        api.post('/paystack/initialize', { amount: parseFloat(amountInput), email: user.email }).then(res => window.location.href = res.data.authorization_url).catch(() => setActionLoading(false));
                    }} className="w-full h-20 rounded-2xl text-lg" disabled={actionLoading}>{actionLoading ? 'Connecting...' : 'Proceed to Authorization'}</Button>
                </div>
            </Modal>

            <Modal isOpen={isWithdrawOpen} onClose={() => setIsWithdrawOpen(false)} title="Capital Exit Protocol">
                <div className="space-y-6 p-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Settlement Hub</label>
                            <select value={selectedBank} onChange={(e) => setSelectedBank(e.target.value)} className="w-full h-14 rounded-2xl bg-white/5 border border-white/10 px-4 text-sm text-white focus:outline-none focus:border-primary/50 transition-all">
                                <option value="" className="bg-slate-900">Select Node</option>
                                {banks.map((bank: any) => <option key={bank.id} value={bank.code} className="bg-slate-900">{bank.name}</option>)}
                            </select>
                        </div>
                        <Input label="Volume Units" type="number" monospace value={amountInput} onChange={(e) => setAmountInput(e.target.value)} className="h-14" />
                    </div>
                    <Input label="Routing Identifier" type="text" maxLength={10} value={withdrawAccountNumber} onChange={(e) => setWithdrawAccountNumber(e.target.value)} className="h-14" />
                    <div className="space-y-2">
                        <label className="text-[10px] uppercase font-black tracking-widest text-white/40">Withdrawal Remark</label>
                        <textarea
                            className="flex w-full rounded-[1rem] border border-white/[0.05] bg-white/[0.02] px-4 py-3 text-sm ring-offset-background placeholder:text-foreground/20 focus-visible:outline-none focus-visible:border-primary/50 focus-visible:ring-1 focus-visible:ring-primary/10 transition-all duration-300 backdrop-blur-sm min-h-[80px] resize-none"
                            placeholder="Reason for withdrawal..."
                            value={transferData.remark} // Using the same remark field for simplicity or add state
                            onChange={(e) => setTransferData({ ...transferData, remark: e.target.value })}
                        />
                    </div>
                    {isResolving && <p className="text-[10px] font-black text-primary animate-pulse uppercase tracking-[0.2em]">Resolving Entity...</p>}
                    {resolvedAccountName && <div className="p-4 rounded-xl bg-white/5 text-[10px] font-black uppercase tracking-widest text-emerald-400 border border-emerald-500/20">{resolvedAccountName}</div>}
                    {user.hasPin && <Input label="Security Key" type="password" maxLength={4} value={transactionPin} onChange={(e) => setTransactionPin(e.target.value)} className="h-14" />}
                    <Button onClick={handleWithdraw} className="w-full h-20 rounded-2xl text-lg" disabled={actionLoading || !resolvedAccountName}>{actionLoading ? 'Executing...' : 'Confirm Exit'}</Button>
                </div>
            </Modal>

        </motion.div>
    );
}
