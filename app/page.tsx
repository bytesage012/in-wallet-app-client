import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { Card } from "@/components/ui/Card";

export default function Home() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-8">
            <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700">
                Send money <br /> with confidence.
            </h1>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
                Fast, secure, and seamless money transfers to anyone, anywhere. Experience the future of financial transactions today.
            </p>

            <div className="flex gap-4">
                <Link href="/register">
                    <Button size="lg" className="rounded-full px-8">Create Account</Button>
                </Link>
                <Link href="/login">
                    <Button variant="outline" size="lg" className="rounded-full px-8">Sign In</Button>
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl mt-16 text-left">
                <Card>
                    <h3 className="text-lg font-semibold mb-2">Instant Transfers</h3>
                    <p className="text-slate-500">Move money in seconds, not days. Our optimized network ensures your funds arrive instantly.</p>
                </Card>
                <Card>
                    <h3 className="text-lg font-semibold mb-2">Bank-Grade Security</h3>
                    <p className="text-slate-500">Your data and funds are protected by end-to-end encryption and advanced fraud detection.</p>
                </Card>
                <Card>
                    <h3 className="text-lg font-semibold mb-2">Zero Hidden Fees</h3>
                    <p className="text-slate-500">What you see is what you send. We believe in transparent pricing for everyone.</p>
                </Card>
            </div>
        </div>
    );
}
