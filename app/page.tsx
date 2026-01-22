'use client';

import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/context/AuthContext";
import { ChevronRight } from "lucide-react";

export default function Home() {
    const { isAuthenticated } = useAuth();

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-12">
            <div className="space-y-4">
                <h1 className="text-6xl font-black tracking-tightest sm:text-8xl text-white leading-[0.9]">
                    Institutional <br /> <span className="text-primary">Liquidity</span> Index.
                </h1>
                <p className="text-xl text-white/40 max-w-2xl mx-auto font-medium tracking-tight">
                    Premium capital management for modern entities. Seamless. Secure. Sovereign.
                </p>
            </div>

            <div className="flex gap-6">
                {isAuthenticated ? (
                    <Link href="/dashboard">
                        <Button size="lg" className="rounded-full px-12 h-16 text-lg group">
                            Continue to Dashboard <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </Button>
                    </Link>
                ) : (
                    <>
                        <Link href="/register">
                            <Button size="lg" className="rounded-full px-12 h-16 text-lg">Initialize Account</Button>
                        </Link>
                        <Link href="/login">
                            <Button variant="outline" size="lg" className="rounded-full px-12 h-16 text-lg">Authenticate</Button>
                        </Link>
                    </>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl mt-24 text-left">
                {[
                    { title: "Real-time Settlement", desc: "Execute capital flows with immediate finality across global terminal networks." },
                    { title: "Institutional Shield", desc: "Hardened by AES-256 encryption and multi-layered authorization protocols." },
                    { title: "Zero Data Latency", desc: "Proprietary ledger indexing ensures zero-lag insights into your total liquidity." }
                ].map((feature, i) => (
                    <Card key={i} className="group hover:border-primary/30 transition-all p-10">
                        <h3 className="text-xl font-black mb-4 text-white uppercase tracking-tighter">{feature.title}</h3>
                        <p className="text-white/30 text-sm font-medium leading-relaxed">{feature.desc}</p>
                    </Card>
                ))}
            </div>
        </div>
    );
}
