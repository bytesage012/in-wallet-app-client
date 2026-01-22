'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Download, ShieldCheck, Calendar, Hash, User, Mail, FileText, CheckCircle2 } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

export default function TransactionDetails() {
    const { id } = useParams();
    const router = useRouter();
    const { user } = useAuth();
    const [transaction, setTransaction] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            api.get(`/transactions/${id}`)
                .then(res => setTransaction(res.data))
                .catch(() => router.push('/dashboard'))
                .finally(() => setLoading(false));
        }
    }, [id, router]);

    const generateDesignedReceipt = (tx: any) => {
        const doc = new jsPDF();
        const primary = [6, 182, 212];    // Cyan
        const secondary = [139, 92, 246];  // Violet
        const obsidian = [2, 6, 23];      // Deep Slate

        // --- 1. MESH GRADIENT HEADER ---
        // Simulated mesh with overlapping shapes
        doc.setFillColor(obsidian[0], obsidian[1], obsidian[2]);
        doc.rect(0, 0, 210, 60, 'F');

        // Ambient Cyan Glow
        doc.setFillColor(primary[0], primary[1], primary[2]);
        doc.setGState(new (doc as any).GState({ opacity: 0.15 }));
        doc.circle(210, 0, 100, 'F');

        // Ambient Violet Glow
        doc.setFillColor(secondary[0], secondary[1], secondary[2]);
        doc.setGState(new (doc as any).GState({ opacity: 0.1 }));
        doc.circle(0, 60, 80, 'F');

        // Reset Alpha
        doc.setGState(new (doc as any).GState({ opacity: 1 }));

        // Brand Identity
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(28);
        doc.setFont('helvetica', 'bold');
        doc.text('PAYFLOW', 20, 35);

        doc.setFontSize(8);
        doc.setTextColor(primary[0], primary[1], primary[2]);
        doc.setFont('helvetica', 'normal');
        doc.text('SOVEREIGN LIQUIDITY TERMINAL • v2.6.0', 20, 42);

        // --- 2. THE SEAL ---
        const sealX = 175;
        const sealY = 32;
        doc.setDrawColor(primary[0], primary[1], primary[2]);
        doc.setLineWidth(0.5);
        doc.circle(sealX, sealY, 12, 'D');
        doc.setTextColor(primary[0], primary[1], primary[2]);
        doc.setFontSize(6);
        doc.text('VERIFIED', sealX, sealY - 2, { align: 'center' });
        doc.text('FLOW', sealX, sealY + 2, { align: 'center' });

        // --- 3. CORE SUMMARY ---
        doc.setTextColor(obsidian[0], obsidian[1], obsidian[2]);
        doc.setFontSize(32);
        doc.setFont('courier', 'bold');
        const amount = `$${Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
        doc.text(amount, 105, 85, { align: 'center' });

        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(148, 163, 184);
        doc.text('TOTAL RECONCILED VOLUME', 105, 92, { align: 'center' });

        // --- 4. DATA GRID ---
        autoTable(doc, {
            startY: 105,
            head: [['PROTOCOL PARAMETER', 'VERIFIED DATA']],
            body: [
                ['REFERENCE', tx.reference],
                ['EVENT TYPE', tx.senderId === tx.receiverId ? 'CAPITAL EXIT' : 'PEER EXCHANGE'],
                ['TIMESTAMP', new Date(tx.createdAt).toISOString()],
                ['ORIGIN', tx.sender?.name?.toUpperCase() || 'EXTERNAL NODE'],
                ['DESTINATION', tx.receiver?.name?.toUpperCase()],
                ['REMARK', tx.remark || 'NULL_SIGNAL'],
            ],
            theme: 'plain',
            headStyles: {
                textColor: [2, 6, 23],
                fontStyle: 'bold',
                fontSize: 8,
                cellPadding: { top: 10, bottom: 5, left: 2, right: 2 }
            },
            bodyStyles: {
                font: 'courier',
                fontSize: 10,
                textColor: [51, 65, 85],
                cellPadding: 8
            },
            columnStyles: {
                0: { font: 'helvetica', fontSize: 7, textColor: [148, 163, 184] }
            },
            didDrawCell: (data) => {
                if (data.section === 'body') {
                    doc.setDrawColor(241, 245, 249);
                    doc.line(data.cell.x, data.cell.y + data.cell.height, data.cell.x + data.cell.width, data.cell.y + data.cell.height);
                }
            }
        });

        // --- 5. COMPLIANCE FOOTER ---
        const finalY = (doc as any).lastAutoTable.finalY + 30;
        doc.setFontSize(7);
        doc.setTextColor(148, 163, 184);
        const disclaimer = "This document confirms the finality of capital settlement within the PayFlow institutional ledger. The underlying assets have been processed via decentralized nodes and verified for protocol adherence.";
        const lines = doc.splitTextToSize(disclaimer, 170);
        doc.text(lines, 20, finalY);

        doc.setDrawColor(primary[0], primary[1], primary[2]);
        doc.setLineWidth(1);
        doc.line(20, finalY + 15, 40, finalY + 15);
        doc.text('AUTHORIZED BY SYSTEM_CORE', 20, finalY + 22);

        doc.save(`PAYFLOW_RECEIPT_${tx.reference}.pdf`);
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        </div>
    );

    if (!transaction) return null;

    const isOutgoing = transaction.senderId === parseInt(user?.id || '0');

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-4xl mx-auto px-6 py-12 space-y-8"
        >
            <button
                onClick={() => router.back()}
                className="flex items-center gap-2 text-white/40 hover:text-white transition-colors group"
            >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                <span className="text-[10px] font-black uppercase tracking-widest">Return to Ledger</span>
            </button>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="status-badge bg-emerald-500/10 border-emerald-500/20 text-emerald-400">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            Settled
                        </div>
                        <div className="status-badge bg-white/5 border-white/10 text-white/40 uppercase tracking-widest text-[9px]">
                            {transaction.reference}
                        </div>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tightest text-white leading-none">
                        Transaction Insight<span className="text-primary">.</span>
                    </h1>
                </div>
                <Button onClick={() => generateDesignedReceipt(transaction)} className="h-14 px-8 gap-3">
                    <Download className="w-4 h-4" /> Export Receipt
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Flow Overview */}
                <Card className="md:col-span-2 p-10 flex flex-col justify-between">
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20 mb-8">Liquidity Event</p>
                        <div className="flex items-baseline gap-4">
                            <span className="text-2xl font-black text-white/20 tracking-tighter">$</span>
                            <h2 className={cn(
                                "text-6xl md:text-8xl font-black tracking-tightest leading-none font-mono",
                                isOutgoing ? "text-white" : "text-emerald-400"
                            )}>
                                {isOutgoing ? '-' : '+'}{Number(transaction.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </h2>
                        </div>
                        {transaction.remark && (
                            <div className="mt-8 p-6 rounded-2xl bg-white/[0.02] border border-white/5">
                                <p className="text-[10px] font-black uppercase tracking-widest text-white/20 mb-2">Remark / Purpose</p>
                                <p className="text-white/60 font-medium leading-relaxed italic">"{transaction.remark}"</p>
                            </div>
                        )}
                    </div>

                    <div className="mt-12 pt-12 border-t border-white/5 grid grid-cols-2 gap-8">
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-white/20 mb-2">Timestamp</p>
                            <div className="flex items-center gap-2 text-white">
                                <Calendar className="w-4 h-4 text-primary" />
                                <span className="font-mono text-xs">{new Date(transaction.createdAt).toLocaleString()}</span>
                            </div>
                        </div>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-white/20 mb-2">Integrity</p>
                            <div className="flex items-center gap-2 text-emerald-400">
                                <ShieldCheck className="w-4 h-4" />
                                <span className="text-[10px] font-black uppercase tracking-widest">Sovereign Proof</span>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Counterparty Info */}
                <div className="space-y-8">
                    <Card className="p-8">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20 mb-6">Origin Entity</p>
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                                <User className="w-5 h-5 text-white/40" />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-white">{transaction.sender?.name || 'External Injection'}</p>
                                <p className="text-[10px] font-mono text-white/20 truncate max-w-[150px]">{transaction.sender?.email || 'System'}</p>
                            </div>
                        </div>
                    </Card>

                    <Card className="p-8">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20 mb-6">Destination Entity</p>
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                                <User className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-white">{transaction.receiver?.name}</p>
                                <p className="text-[10px] font-mono text-white/20 truncate max-w-[150px]">{transaction.receiver?.email}</p>
                            </div>
                        </div>
                    </Card>

                    <Card className="p-8 bg-primary/5 border-primary/10">
                        <div className="flex items-center gap-3 mb-4">
                            <CheckCircle2 className="w-4 h-4 text-primary" />
                            <p className="text-[10px] font-black uppercase tracking-widest text-primary">Settlement Confirmed</p>
                        </div>
                        <p className="text-xs text-white/40 font-medium">This transaction has been permanently etched into the PayFlow ledger.</p>
                    </Card>
                </div>
            </div>
        </motion.div>
    );
}
