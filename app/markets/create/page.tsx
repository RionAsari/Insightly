/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useEffect } from "react";
import { useAccount, useWriteContract, useWaitForTransactionReceipt, usePublicClient } from 'wagmi';
import { useRouter } from 'next/navigation';
import { Lock, ArrowLeft, ArrowRight, CheckCircle, AlertTriangle, MapPin, Calendar, Shield, Rocket, ExternalLink, Clock } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import MarketFactoryABI from '@/app/abi/MarketFactory.json';
import { MARKET_FACTORY_ADDRESS } from '@/lib/contracts';
import { ButtonPrimary, ButtonSecondary } from '@/app/components/Button';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

type Step = 'question' | 'deadlines' | 'confirm' | 'deploying' | 'done';

interface StakeTypeOption {
    id: 'principal-protected' | 'full-risk';
    label: string;
    description: string;
    icon: string;
}

const fadeInUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const } }
};

const staggerContainerInit = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
            delayChildren: 0.2
        }
    }
};

const STEPS = [
    { id: 'question', label: 'Define Question', icon: MapPin },
    { id: 'deadlines', label: 'Set Schedule', icon: Calendar },
    { id: 'confirm', label: 'Deploy', icon: Rocket },
] as const;

function defaultMarketOpen() {
    return new Date(Date.now() - 1 * 60 * 1000); // 1 minute ago (market open now)
}

function defaultMarketClose() {
    return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days from now
}

export default function CreateMarketPage() {
    const { address, isConnected } = useAccount();
    const publicClient = usePublicClient();
    const router = useRouter();
    const [mounted, setMounted] = useState(false);

    const [step, setStep] = useState<Step>('question');
    const [question, setQuestion] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('');
    const [stakeType, setStakeType] = useState<'principal-protected' | 'full-risk'>('full-risk');
    const [marketOpenDate, setMarketOpenDate] = useState(defaultMarketOpen());
    const [marketOpenTime, setMarketOpenTime] = useState('06:30'); // HH:MM format
    const [marketCloseDate, setMarketCloseDate] = useState(defaultMarketClose());
    const [marketCloseTime, setMarketCloseTime] = useState('06:30'); // HH:MM format

    const [txHash, setTxHash] = useState('');
    const [newMarketId, setNewMarketId] = useState<number | null>(null);
    const [error, setError] = useState('');
    const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));

    const { writeContractAsync, isPending } = useWriteContract();
    const { status: receiptStatus } = useWaitForTransactionReceipt({ hash: txHash as `0x${string}` });

    useEffect(() => {
        const interval = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (receiptStatus === 'success' && txHash && publicClient && !newMarketId) {
            (async () => {
                try {
                    const marketCount = await publicClient.readContract({
                        address: MARKET_FACTORY_ADDRESS as `0x${string}`,
                        abi: MarketFactoryABI,
                        functionName: 'getMarketCount',
                    }) as bigint;
                    
                    const newIndex = Number(marketCount) - 1;
                    
                    // Store stake type for this market
                    const marketStakes = JSON.parse(localStorage.getItem('marketStakes') || '{}');
                    marketStakes[newIndex.toString()] = stakeType;
                    localStorage.setItem('marketStakes', JSON.stringify(marketStakes));
                    
                    setNewMarketId(newIndex);
                    setStep('done');
                } catch (e) {
                    console.error('Error fetching market index:', e);
                    setStep('done');
                }
            })();
        }
    }, [receiptStatus, txHash, publicClient, newMarketId, stakeType]);

    if (!mounted) return null;

    if (!isConnected) {
        return (
            <div className="min-h-screen bg-[#f3f4f6] flex items-center justify-center p-6">
                <div className="bg-white p-10 rounded-[32px] max-w-md w-full text-center shadow-xl border border-gray-200">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Lock size={28} className="text-black" />
                    </div>
                    <h2 className="text-2xl font-bold text-black mb-3">Connect Your Wallet</h2>
                    <p className="text-gray-500 font-medium mb-8">Connect your wallet to create a new prediction market.</p>
                    <Link href="/markets" className="block w-full">
                        <ButtonSecondary className="w-full">Return to Markets</ButtonSecondary>
                    </Link>
                </div>
            </div>
        );
    }

    const questionValid = question.trim().length >= 10;
    const now_ms = Date.now();
    const minDurationMs = 3600 * 1000; // 1 hour in milliseconds
    
    // Combine date + time into full Date objects
    const [openHours, openMins] = marketOpenTime.split(':').map(Number);
    const openDateTime = new Date(marketOpenDate);
    openDateTime.setHours(openHours, openMins, 0, 0);
    
    const [closeHours, closeMins] = marketCloseTime.split(':').map(Number);
    const closeDateTime = new Date(marketCloseDate);
    closeDateTime.setHours(closeHours, closeMins, 0, 0);
    
    const scheduleValid = openDateTime.getTime() > now_ms && closeDateTime.getTime() > openDateTime.getTime() && (closeDateTime.getTime() - openDateTime.getTime()) >= minDurationMs;

    async function handleDeploy() {
        if (!address) return;
        setError('');
        setStep('deploying');

        try {
            // Combine date + time and convert to Unix timestamps (seconds)
            const [openHrs, openMns] = marketOpenTime.split(':').map(Number);
            const openDt = new Date(marketOpenDate);
            openDt.setHours(openHrs, openMns, 0, 0);
            const openTimeUnix = Math.floor(openDt.getTime() / 1000);
            
            const [closeHrs, closeMns] = marketCloseTime.split(':').map(Number);
            const closeDt = new Date(marketCloseDate);
            closeDt.setHours(closeHrs, closeMns, 0, 0);
            const closeTimeUnix = Math.floor(closeDt.getTime() / 1000);
            
            const hash = await writeContractAsync({
                address: MARKET_FACTORY_ADDRESS as `0x${string}`,
                abi: MarketFactoryABI,
                functionName: 'createMarket',
                args: [question.trim(), BigInt(openTimeUnix), BigInt(closeTimeUnix)],
            });

            setTxHash(hash);
        } catch (err: unknown) {
            const errorMessage = (err as Error)?.message || 'Transaction failed';
            // Simplify rejection messages
            const isRejection = errorMessage.toLowerCase().includes('reject') || 
                              errorMessage.toLowerCase().includes('denied') ||
                              errorMessage.toLowerCase().includes('user');
            const simplifiedError = isRejection ? 'Transaction rejected. Please try again.' : errorMessage;
            setError(simplifiedError);
            setStep('confirm');
        }
    }

    const stepIndex = ['question', 'deadlines', 'confirm'].indexOf(step as string);

    return (
        <div className="min-h-screen bg-[#f3f4f6] pb-24 pt-28">
            <motion.div
                className="max-w-2xl mx-auto px-4 sm:px-6"
                variants={staggerContainerInit}
                initial="hidden"
                animate="visible"
            >
                {/* Back */}
                <motion.div variants={fadeInUp}>
                    <Link
                        href="/markets"
                        className="inline-flex items-center text-sm font-bold uppercase tracking-wider text-gray-400 hover:text-black transition-colors mb-10"
                    >
                        <ArrowLeft size={16} className="mr-2" /> Back to Markets
                    </Link>
                </motion.div>

                {/* Page Header */}
                <motion.div variants={fadeInUp} className="mb-10">
                    <h1 className="text-4xl md:text-5xl font-bold text-black mb-3 leading-tight">
                        Create a <span className="text-black bg-[#CFFF04] px-2 rounded-md">Market</span>
                    </h1>
                    <p className="text-gray-500 font-medium">
                        Deploy a new prediction market with custom open and close times. You'll be set as the market admin by default.
                    </p>
                </motion.div>

                {/* Progress Bar */}
                {step !== 'deploying' && step !== 'done' && (
                    <motion.div variants={fadeInUp} className="flex items-center gap-0 mb-10">
                        {STEPS.map((s, i) => {
                            const Icon = s.icon;
                            const isActive = s.id === step;
                            const isDone = i < stepIndex;
                            return (
                                <div key={s.id} className="flex items-center flex-1">
                                    <div className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${isActive
                                        ? 'bg-black text-[#CFFF04]'
                                        : isDone
                                            ? 'bg-[#CFFF04] text-black'
                                            : 'bg-white border border-gray-200 text-gray-400'
                                        }`}>
                                        <Icon size={14} />
                                        <span className="hidden sm:inline">{s.label}</span>
                                        <span className="sm:hidden">{i + 1}</span>
                                    </div>
                                    {i < STEPS.length - 1 && (
                                        <div className={`flex-1 h-px mx-1 ${i < stepIndex ? 'bg-[#CFFF04]' : 'bg-gray-200'}`} />
                                    )}
                                </div>
                            );
                        })}
                    </motion.div>
                )}

                {/* Card */}
                <motion.div variants={fadeInUp} className="bg-white rounded-[32px] border border-gray-200 shadow-xl p-8 md:p-10">

                    {/* ── Step: Question ───────────────────────────────────── */}
                    {step === 'question' && (
                        <div className="animate-in fade-in duration-300">
                            <h2 className="text-2xl font-bold text-black mb-2">What is the question?</h2>
                            <p className="text-sm text-gray-500 font-medium mb-6">
                                Write a clear YES/NO question.
                            </p>
                            <div className="relative mb-4">
                                <textarea
                                    value={question}
                                    onChange={e => setQuestion(e.target.value)}
                                    rows={3}
                                    maxLength={280}
                                    placeholder={`e.g. "Will ETH exceed $10,000 before July 1st 2026?"`}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-5 py-4 text-black font-medium focus:outline-none focus:border-black transition-colors resize-none text-lg leading-relaxed"
                                />
                                <div className="absolute bottom-3 right-4 text-xs text-gray-400 font-mono">{question.length}/280</div>
                            </div>
                            {question.trim().length > 0 && question.trim().length < 10 && (
                                <p className="text-xs text-red-500 font-medium mb-4">Question must be at least 10 characters.</p>
                            )}

                            {/* Category picker */}
                            <div className="mb-6">
                                <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">Market Category <span className="text-gray-300 normal-case font-normal tracking-normal">(optional)</span></label>
                                <div className="flex flex-wrap gap-2">
                                    {['Crypto', 'Finance', 'Sports', 'Politics', 'AI / Tech', 'Science', 'Culture', 'Other'].map(cat => (
                                        <button
                                            key={cat}
                                            type="button"
                                            onClick={() => setCategory(c => c === cat ? '' : cat)}
                                            className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all ${category === cat
                                                ? 'bg-black text-[#CFFF04] border-black'
                                                : 'bg-white text-gray-500 border-gray-200 hover:border-black hover:text-black'
                                                }`}
                                        >
                                            {cat}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Stake Type Selection */}
                            <div className="mb-8">
                                <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Stake Type</label>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Principal Protected */}
                                    <button
                                        type="button"
                                        onClick={() => setStakeType('principal-protected')}
                                        className={`p-5 rounded-2xl border-2 transition-all text-left ${
                                            stakeType === 'principal-protected'
                                                ? 'border-black bg-blue-50'
                                                : 'border-gray-200 bg-white hover:border-blue-300'
                                        }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className={`text-2xl mt-1 ${stakeType === 'principal-protected' ? '' : 'opacity-60'}`}>🛡️</div>
                                            <div className="flex-1">
                                                <h3 className="font-bold text-black mb-1">Principal Protected</h3>
                                                <p className="text-sm text-gray-600">Your principal is always returned. Only the yield is at risk. Win or lose, you get back your original stake plus/minus profits.</p>
                                            </div>
                                        </div>
                                    </button>

                                    {/* Full Capital at Risk */}
                                    <button
                                        type="button"
                                        onClick={() => setStakeType('full-risk')}
                                        className={`p-5 rounded-2xl border-2 transition-all text-left ${
                                            stakeType === 'full-risk'
                                                ? 'border-black bg-orange-50'
                                                : 'border-gray-200 bg-white hover:border-orange-300'
                                        }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className={`text-2xl mt-1 ${stakeType === 'full-risk' ? '' : 'opacity-60'}`}>⚡</div>
                                            <div className="flex-1">
                                                <h3 className="font-bold text-black mb-1">Full Capital at Risk</h3>
                                                <p className="text-sm text-gray-600">Your entire stake is at risk. Lose if wrong, win from the losing pool if right. Higher risk, higher reward.</p>
                                            </div>
                                        </div>
                                    </button>
                                </div>
                            </div>

                            <div className="mb-8">
                                <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Description <span className="text-gray-300 normal-case font-normal tracking-normal">(optional)</span></label>
                                <textarea
                                    value={description}
                                    onChange={e => setDescription(e.target.value)}
                                    rows={4}
                                    maxLength={1000}
                                    placeholder="Describe the resolution conditions in detail."
                                    className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-5 py-4 text-black font-medium focus:outline-none focus:border-black transition-colors resize-none text-sm leading-relaxed"
                                />
                                <div className="flex justify-between mt-1">
                                    <p className="text-xs text-gray-400 font-medium">Stored locally in your browser.</p>
                                    <span className="text-xs text-gray-400 font-mono">{description.length}/1000</span>
                                </div>
                            </div>

                            <ButtonPrimary
                                className="w-full !py-4 flex items-center justify-center gap-2 text-base font-bold tracking-widest"
                                onClick={() => setStep('deadlines')}
                                disabled={!questionValid}
                            >
                                Next <ArrowRight size={18} />
                            </ButtonPrimary>
                        </div>
                    )}

                    {/* ── Step: Deadlines ──────────────────────────────────── */}
                    {step === 'deadlines' && (
                        <div className="animate-in fade-in duration-300">
                            <h2 className="text-2xl font-bold text-black mb-2">Set Market Schedule</h2>
                            <p className="text-sm text-gray-500 font-medium mb-8">
                                The <strong>Market Open Time</strong> is when betting starts. The <strong>Market Close Time</strong> is when betting ends. Users cannot place bets after the market closes.
                            </p>

                            <div className="space-y-6 mb-8" style={{ position: 'relative', zIndex: 999998, overflow: 'visible' }}>
                                <div style={{ position: 'relative', zIndex: 999999, overflow: 'visible' }}>
                                    <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Market Opens</label>
                                    <div className="space-y-3" style={{ position: 'relative', zIndex: 999999, overflow: 'visible' }}>
                                        <div style={{ position: 'relative', zIndex: 999999, overflow: 'visible' }}>
                                            <DatePicker
                                                selected={marketOpenDate}
                                                onChange={(date: Date | null) => date && setMarketOpenDate(date)}
                                                dateFormat="MMMM d, yyyy"
                                                minDate={new Date()}
                                                className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-5 py-4 text-black font-medium focus:outline-none focus:border-black transition-colors"
                                                placeholderText="Select opening date"
                                                wrapperClassName="w-full"
                                            />
                                            <Calendar size={18} className="absolute right-4 top-4 text-gray-400 pointer-events-none" />
                                        </div>
                                        <div>
                                            <input
                                                type="time"
                                                value={marketOpenTime}
                                                onChange={(e) => setMarketOpenTime(e.target.value)}
                                                className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-5 py-4 text-black font-medium focus:outline-none focus:border-black transition-colors"
                                            />
                                        </div>
                                    </div>
                                    <p className="text-xs text-gray-400 mt-1 font-medium">Must be in the future.</p>
                                </div>
                                <div style={{ position: 'relative', zIndex: 999998, overflow: 'visible' }}>
                                    <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Market Closes</label>
                                    <div className="space-y-3" style={{ position: 'relative', zIndex: 999997, overflow: 'visible' }}>
                                        <div style={{ position: 'relative', zIndex: 999997, overflow: 'visible' }}>
                                            <DatePicker
                                                selected={marketCloseDate}
                                                onChange={(date: Date | null) => date && setMarketCloseDate(date)}
                                                dateFormat="MMMM d, yyyy"
                                                minDate={marketOpenDate}
                                                className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-5 py-4 text-black font-medium focus:outline-none focus:border-black transition-colors"
                                                placeholderText="Select closing date"
                                                wrapperClassName="w-full"
                                            />
                                            <Calendar size={18} className="absolute right-4 top-4 text-gray-400 pointer-events-none" />
                                        </div>
                                        <div>
                                            <input
                                                type="time"
                                                value={marketCloseTime}
                                                onChange={(e) => setMarketCloseTime(e.target.value)}
                                                className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-5 py-4 text-black font-medium focus:outline-none focus:border-black transition-colors"
                                            />
                                        </div>
                                    </div>
                                    <p className="text-xs text-gray-400 mt-1 font-medium">Must be at least 1 hour after the market opens.</p>
                                </div>
                            </div>

                            {!scheduleValid && marketOpenDate instanceof Date && !isNaN(marketOpenDate.getTime()) && (
                                <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 flex items-start gap-3">
                                    <AlertTriangle size={18} className="text-red-500 mt-0.5 shrink-0" />
                                    <p className="text-sm font-medium text-red-600">Market close time must be at least 1 hour after the market opens.</p>
                                </div>
                            )}

                            <div className="flex gap-3 relative z-50">
                                <ButtonSecondary className="flex-1" onClick={() => setStep('question')}>Back</ButtonSecondary>
                                <ButtonPrimary
                                    className="flex-[2] flex items-center justify-center gap-2 font-bold tracking-widest pointer-events-auto"
                                    onClick={() => setStep('confirm')}
                                    disabled={!scheduleValid}
                                >
                                    Next <ArrowRight size={18} />
                                </ButtonPrimary>
                            </div>
                        </div>
                    )}

                    {/* ── Step: Confirm ────────────────────────────────────── */}
                    {step === 'confirm' && (
                        <div className="animate-in fade-in duration-300">
                            <h2 className="text-2xl font-bold text-black mb-2">Confirm Deployment</h2>
                            <p className="text-sm text-gray-500 font-medium mb-8">
                                Review your market configuration before deploying. This is permanent.
                            </p>

                            <div className="bg-gray-50 rounded-2xl border border-gray-200 p-6 space-y-5 mb-6">
                                <div>
                                    <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Question</div>
                                    <div className="text-black font-semibold leading-snug">{question}</div>
                                </div>
                                {category && (
                                    <div className="border-t border-gray-100 pt-4">
                                        <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Category</div>
                                        <span className="inline-block text-xs font-bold px-3 py-1 rounded-lg bg-black text-[#CFFF04]">{category}</span>
                                    </div>
                                )}
                                {description.trim() && (
                                    <div className="border-t border-gray-100 pt-4">
                                        <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Description</div>
                                        <div className="text-sm text-gray-600 font-medium leading-relaxed">{description}</div>
                                    </div>
                                )}
                                <div className="border-t border-gray-200 pt-4 grid grid-cols-2 gap-4">
                                    <div>
                                        <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Opens</div>
                                        <div className="text-sm font-bold text-black">{marketOpenTime.toLocaleString()}</div>
                                    </div>
                                    <div>
                                        <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Closes</div>
                                        <div className="text-sm font-bold text-black">{marketCloseTime.toLocaleString()}</div>
                                    </div>
                                </div>
                            </div>

                            {error && (
                                <div className="bg-red-50 border border-red-200 p-4 rounded-xl mb-6 flex items-start gap-3">
                                    <AlertTriangle size={18} className="text-red-500 mt-0.5 shrink-0" />
                                    <p className="text-sm font-medium text-red-600">{error}</p>
                                </div>
                            )}

                            <div className="flex gap-3">
                                <ButtonSecondary className="flex-1" onClick={() => setStep('deadlines')}>Back</ButtonSecondary>
                                <ButtonPrimary
                                    className="flex-[2] !py-4 flex items-center justify-center gap-2 text-base font-bold tracking-widest shadow-lg"
                                    onClick={handleDeploy}
                                    disabled={isPending}
                                >
                                    <Rocket size={18} /> Deploy Market
                                </ButtonPrimary>
                            </div>
                        </div>
                    )}

                    {/* ── Step: Deploying ─────────────────────────────────── */}
                    {step === 'deploying' && (
                        <div className="text-center py-16 animate-in fade-in duration-300">
                            <div className="w-24 h-24 bg-[#CFFF04]/20 rounded-full flex items-center justify-center mx-auto mb-8 relative">
                                <div className="absolute inset-0 border-4 border-[#CFFF04] rounded-full border-t-transparent animate-spin" />
                                <Rocket size={36} className="text-black" />
                            </div>
                            <h2 className="text-2xl font-bold text-black mb-3">Deploying Market...</h2>
                            <div className="text-sm font-medium text-gray-500 space-y-1">
                                <p>Validating configuration</p>
                                <p>Awaiting wallet signature</p>
                                <p>Broadcasting to chain</p>
                            </div>
                        </div>
                    )}

                    {/* ── Step: Done ──────────────────────────────────────── */}
                    {step === 'done' && (
                        <div className="animate-in zoom-in-95 duration-400">
                            <div className="text-center mb-8">
                                <div className="w-20 h-20 bg-black rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl">
                                    <CheckCircle size={36} className="text-[#CFFF04]" />
                                </div>
                                <h2 className="text-2xl font-bold text-black mb-2">Market Deployed!</h2>
                                <p className="text-sm font-medium text-gray-500 max-w-xs mx-auto">
                                    Your new market is live. It will appear on the markets page shortly.
                                </p>
                            </div>

                            <div className="bg-[#CFFF04]/10 border border-[#CFFF04]/40 rounded-xl p-5 mb-6">
                                <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Question</div>
                                <div className="text-black font-semibold leading-snug">{question}</div>
                            </div>

                            <div className="space-y-3">
                                {txHash && (
                                    <button
                                        onClick={() => {
                                            const explorerUrl = `https://explorer.somnia.network/tx/${txHash}`;
                                            window.open(explorerUrl, '_blank');
                                        }}
                                        className="w-full bg-white border border-gray-200 hover:border-black text-black font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 text-sm"
                                    >
                                        <ExternalLink size={16} /> View on Explorer
                                    </button>
                                )}
                                <Link href="/markets" className="block w-full">
                                    <ButtonPrimary className="w-full !py-4 flex items-center justify-center gap-2 font-bold tracking-widest">
                                        <ArrowLeft size={16} /> Back to Markets
                                    </ButtonPrimary>
                                </Link>
                            </div>
                        </div>
                    )}
                </motion.div>
            </motion.div>
        </div>
    );
}
