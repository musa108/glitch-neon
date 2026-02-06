import React, { useState, useEffect } from 'react';
import { useWeb3Modal } from '@web3modal/wagmi/react';
import { useAccount } from 'wagmi';
import { Terminal, Shield, Zap, Globe, Cpu, Lock, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { PersistenceManager } from '../game/Persistence';

const FeatureCard = ({ icon: Icon, title, desc, delay }: any) => (
    <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay, duration: 0.5 }}
        className="glass p-6 group hover:border-cyber-neon/50 transition-all cursor-crosshair relative overflow-hidden"
    >
        <div className="absolute top-0 left-0 w-1 h-full bg-cyber-neon/20 group-hover:bg-cyber-neon transition-colors" />
        <Icon className="w-8 h-8 text-cyber-neon mb-4 group-hover:scale-110 transition-transform origin-left" />
        <h3 className="text-xl font-bold tracking-tighter mb-2 group-hover:neon-shadow transition-all">{title}</h3>
        <p className="text-sm text-cyber-neon/50 leading-relaxed font-light">{desc}</p>
    </motion.div>
);

export const LandingPage = ({ onEnter }: { onEnter: () => void }) => {
    const { open } = useWeb3Modal();
    const { isConnected, address } = useAccount();
    const [terminalLines, setTerminalLines] = useState<string[]>([]);
    const [hasSave, setHasSave] = useState(false);

    useEffect(() => {
        const saved = PersistenceManager.load();
        if (saved) setHasSave(true);

        const lines = [
            "> INITIALIZING NEON_UNDERWORLD_RECOVERY_PROTOCOL...",
            saved ? `> DETECTED_STASHED_DATA: LAYER_0${saved.level}` : "> NO_RESUME_STATE_FOUND",
            "> ENCRYPTED TUNNEL ESTABLISHED: 128-BIT ZKP",
            "> LOCATING CORRUPT DATA FRAGMENTS...",
            "> SYSTEM STATUS: NOMINAL"
        ];

        let mounted = true;
        const runTerminal = async () => {
            for (const line of lines) {
                if (!mounted) break;
                setTerminalLines(prev => {
                    const current = Array.isArray(prev) ? prev : [];
                    return [...current, line];
                });
                await new Promise(r => setTimeout(r, 800));
            }
        };

        runTerminal();
        return () => { mounted = false; };
    }, []);

    return (
        <div className="relative z-10 w-full min-h-screen overflow-x-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 min-h-screen">
                {/* Left Section: Terminal & Branding */}
                <div className="lg:col-span-7 flex flex-col justify-center p-6 sm:p-12 md:p-16 lg:p-24 space-y-8 sm:space-y-12">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-4"
                    >
                        <div className="flex items-center space-x-3 text-cyber-neon/40 text-[10px] sm:text-xs font-mono tracking-[0.2em] sm:tracking-[0.3em]">
                            <Cpu className="w-3 h-3 sm:w-4 sm:h-4 animate-pulse" />
                            <span>QUANTUM_CORE_SYNC // 0.1.4_BETA</span>
                        </div>

                        <h1 className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-black tracking-tighter leading-none break-all">
                            GLI<span className="text-cyber-pink">T</span>CH
                        </h1>

                        <div className="h-1 w-24 sm:w-32 bg-cyber-neon/20 relative">
                            <motion.div
                                className="absolute top-0 left-0 h-full bg-cyber-pink"
                                initial={{ width: 0 }}
                                animate={{ width: '40%' }}
                                transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse' }}
                            />
                        </div>
                    </motion.div>

                    <div className="space-y-4 max-w-lg">
                        <p className="text-base sm:text-lg text-cyber-neon/70 font-light leading-relaxed">
                            Infiltrate the neon underworld. Recover corrupted data.
                            Experience the first high-fidelity stealth roguelite
                            powered by verifiable Web3 scores.
                        </p>

                        <div className="font-mono text-[9px] sm:text-[10px] text-cyber-neon/30 space-y-1 py-4 border-l border-cyber-neon/10 pl-4 max-h-32 overflow-y-auto">
                            {terminalLines?.map((line, i) => (
                                <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{line}</motion.div>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-4 sm:gap-6 pt-4">
                        <button
                            onClick={() => open()}
                            className="group relative px-6 sm:px-10 py-4 sm:py-5 bg-cyber-neon text-black font-black tracking-widest overflow-hidden transition-all hover:scale-105 active:scale-95 w-full sm:w-auto"
                        >
                            <span className="relative z-10 flex items-center justify-center space-x-2">
                                <Lock className="w-4 h-4" />
                                <span>{isConnected ? `SYNCED: ${address?.slice?.(0, 6) || '???'}` : 'CONNECT ACCESS KEY'}</span>
                            </span>
                        </button>

                        {isConnected && (
                            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                                <button
                                    onClick={onEnter}
                                    className="group px-10 py-4 sm:py-5 bg-cyber-pink text-black font-extrabold tracking-widest hover:bg-white transition-all flex items-center justify-center space-x-2 shadow-[0_0_20px_rgba(255,0,128,0.3)] w-full sm:w-auto"
                                >
                                    <Activity className="w-4 h-4" />
                                    <span>{hasSave ? 'RESUME MISSION' : 'EXECUTE MISSION'}</span>
                                </button>

                                {hasSave && (
                                    <button
                                        onClick={() => {
                                            PersistenceManager.clear();
                                            setHasSave(false);
                                        }}
                                        className="px-6 py-4 sm:py-5 border border-white/10 text-white/40 hover:text-white/60 text-xs font-mono uppercase tracking-widest transition-all w-full sm:w-auto"
                                    >
                                        WIPE_LOCAL_STASH
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Section: Feature Interface */}
                <div className="lg:col-span-5 bg-black/40 backdrop-blur-sm border-l border-white/5 p-6 sm:p-12 md:p-16 flex flex-col justify-center space-y-4 sm:space-y-6">
                    <FeatureCard
                        icon={Shield}
                        title="ZKP_VERIFIED"
                        desc="Zero-Knowledge Proof scoring ensures that every mission outcome is authentic and impossible to manipulate."
                        delay={0.2}
                    />
                    <FeatureCard
                        icon={Zap}
                        title="L2_REWARDS"
                        desc="Near-instant transactions and distribution of rewards on Base/Arbitrum scaling solutions."
                        delay={0.4}
                    />
                    <FeatureCard
                        icon={Globe}
                        title="OWNERSHIP"
                        desc="Every piece of gear and data fragment recovered belongs to you on-chain. Permissionless and permanent."
                        delay={0.6}
                    />
                </div>
            </div>

            {/* Ambient Scanline Overlay */}
            <div className="fixed inset-0 pointer-events-none animate-scanline opacity-[0.03]" />
        </div>
    );
};
