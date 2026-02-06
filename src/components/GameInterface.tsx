import React, { useRef, useState, useEffect, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { PerspectiveCamera, OrbitControls, Float, MeshDistortMaterial } from '@react-three/drei';
import { EffectComposer, Bloom, Noise, Vignette, ChromaticAberration } from '@react-three/postprocessing';
import { GameLogic, GameState } from '../game/GameLogic';
import { PersistenceManager } from '../game/Persistence';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Zap, Target, AlertTriangle, Cpu, Map as MapIcon, Trophy, List, X } from 'lucide-react';

const PlayerMesh = ({ logic }: { logic: GameLogic }) => {
    const mesh = useRef<THREE.Mesh>(null);
    useFrame(() => {
        if (mesh.current && logic.state.playerPos) {
            mesh.current.position.copy(logic.state.playerPos);
            // Visual Cloak Effect
            mesh.current.scale.setScalar(logic.state.isCloaked ? 0.7 : 1);
        }
    });
    return (
        <mesh ref={mesh}>
            <boxGeometry args={[0.6, 0.6, 0.6]} />
            <meshStandardMaterial
                color={logic.state.isCloaked ? "#444" : "#0ff"}
                emissive={logic.state.isCloaked ? "#000" : "#0ff"}
                emissiveIntensity={2}
                transparent
                opacity={logic.state.isCloaked ? 0.3 : 1}
            />
            {!logic.state.isCloaked && (
                <mesh scale={0.5}>
                    <sphereGeometry />
                    <meshBasicMaterial color="white" />
                </mesh>
            )}
        </mesh>
    );
};

const FragmentMesh = ({ position }: { position: THREE.Vector3 }) => {
    const mesh = useRef<THREE.Mesh>(null);
    const wire = useRef<THREE.Mesh>(null);
    useFrame((state) => {
        if (mesh.current && wire.current) {
            mesh.current.rotation.y += 0.05;
            wire.current.rotation.y -= 0.02;
            wire.current.rotation.x += 0.01;
            const floatY = position.y + Math.sin(state.clock.getElapsedTime() * 2) * 0.1;
            mesh.current.position.y = floatY;
            wire.current.position.y = floatY;
        }
    });
    return (
        <group position={position}>
            <mesh ref={mesh}>
                <octahedronGeometry args={[0.3, 0]} />
                <meshStandardMaterial color="#f0f" emissive="#f0f" emissiveIntensity={5} />
            </mesh>
            <mesh ref={wire}>
                <icosahedronGeometry args={[0.5, 1]} />
                <meshBasicMaterial color="#f0f" wireframe transparent opacity={0.2} />
            </mesh>
            <pointLight color="#f0f" intensity={0.5} distance={3} />
        </group>
    );
};

const GuardMesh = ({ position }: { position: THREE.Vector3 }) => {
    const ring = useRef<THREE.Mesh>(null);
    useFrame((state) => {
        if (ring.current) {
            ring.current.rotation.z += 0.05;
        }
    });
    return (
        <group position={position}>
            {/* Sentinel Body */}
            <mesh position={[0, 0.5, 0]}>
                <cylinderGeometry args={[0.3, 0.4, 1, 6]} />
                <meshStandardMaterial color="#111" metalness={1} roughness={0.1} />
            </mesh>
            {/* Scanner Head */}
            <mesh position={[0, 1.1, 0]}>
                <boxGeometry args={[0.4, 0.2, 0.4]} />
                <meshStandardMaterial color="red" emissive="red" emissiveIntensity={4} />
            </mesh>
            {/* Rotating Tech Ring */}
            <mesh ref={ring} position={[0, 0.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.6, 0.02, 8, 16]} />
                <meshBasicMaterial color="red" transparent opacity={0.3} />
            </mesh>
            {/* Detection Field Viz */}
            <mesh position={[0, -0.4, 1.5]} rotation={[Math.PI / 2, 0, 0]}>
                <coneGeometry args={[1.5, 3, 32]} />
                <meshBasicMaterial color="red" transparent opacity={0.05} />
            </mesh>
        </group>
    );
};

const Leaderboard = ({ onClose }: { onClose: () => void }) => {
    const mockData = [
        { id: '0x3A...2F', score: 15400, level: 12 },
        { id: '0xBD...9E', score: 12800, level: 10 },
        { id: '0x77...1C', score: 9200, level: 7 },
        { id: '0xEA...0B', score: 8500, level: 6 },
        { id: '0x22...DF', score: 4300, level: 4 }
    ];

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-[70] flex items-center justify-center p-8 bg-black/80 backdrop-blur-md pointer-events-auto"
        >
            <div className="max-w-md w-full glass border-2 border-cyber-neon/30 p-8 relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors">
                    <X className="w-6 h-6" />
                </button>
                <div className="flex items-center space-x-3 mb-8">
                    <Trophy className="text-cyber-neon w-8 h-8" />
                    <h2 className="text-2xl font-black font-heading tracking-tighter uppercase">Breach_Registry</h2>
                </div>

                <div className="space-y-4">
                    {mockData.map((entry, i) => (
                        <div key={i} className="flex justify-between items-center p-3 border-b border-white/5 font-mono text-xs">
                            <div className="flex items-center space-x-4">
                                <span className="opacity-20">{i + 1}</span>
                                <span className="text-cyber-neon">{entry.id}</span>
                            </div>
                            <div className="text-right">
                                <div className="font-bold text-white">{entry.score} PTS</div>
                                <div className="text-[8px] opacity-40">LAYER_0{entry.level}</div>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="mt-8 text-[8px] font-mono text-center text-cyber-neon/30 uppercase tracking-[0.5em]">
                    Syncing_With_OnChain_Registry...
                </div>
            </div>
        </motion.div>
    );
};

const Joystick = ({ onMove }: { onMove: (pos: { x: number, y: number } | null) => void }) => {
    const [startPos, setStartPos] = useState<{ x: number, y: number } | null>(null);
    const [currentPos, setCurrentPos] = useState<{ x: number, y: number } | null>(null);

    const handleStart = (e: React.TouchEvent | React.MouseEvent) => {
        const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
        setStartPos({ x: clientX, y: clientY });
        setCurrentPos({ x: clientX, y: clientY });
    };

    const handleMove = (e: React.TouchEvent | React.MouseEvent) => {
        if (!startPos) return;
        const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

        const dx = clientX - startPos.x;
        const dy = clientY - startPos.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const maxDist = 50;

        const moveX = dist > maxDist ? (dx / dist) * maxDist : dx;
        const moveY = dist > maxDist ? (dy / dist) * maxDist : dy;

        setCurrentPos({ x: startPos.x + moveX, y: startPos.y + moveY });
        onMove({ x: moveX / maxDist, y: moveY / maxDist });
    };

    const handleEnd = () => {
        setStartPos(null);
        setCurrentPos(null);
        onMove(null);
    };

    return (
        <div
            className="w-32 h-32 bg-white/5 rounded-full border border-white/10 relative touch-none pointer-events-auto"
            onTouchStart={handleStart}
            onTouchMove={handleMove}
            onTouchEnd={handleEnd}
            onMouseDown={handleStart}
            onMouseMove={handleMove}
            onMouseUp={handleEnd}
            onMouseLeave={handleEnd}
        >
            {startPos && currentPos && (
                <motion.div
                    className="absolute w-12 h-12 bg-cyber-neon/30 border border-cyber-neon rounded-full"
                    style={{
                        left: currentPos.x - startPos.x + 40,
                        top: currentPos.y - startPos.y + 40
                    }}
                />
            )}
            <div className="absolute inset-0 flex items-center justify-center opacity-20">
                <Target className="w-8 h-8 text-white" />
            </div>
        </div>
    );
};

const HUD = ({ state, onShowLeaderboard }: { state: GameState, onShowLeaderboard: () => void }) => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 1024;

    return (
        <div className="fixed inset-0 pointer-events-none z-50 flex flex-col justify-between p-4 sm:p-8">
            {/* Top Bar */}
            <div className="flex justify-between items-start">
                <div className="flex space-x-2 sm:space-x-4">
                    <div className="glass p-2 sm:p-4 border-l-4 border-cyber-neon flex items-center space-x-2 sm:space-x-4">
                        <div className="w-8 h-8 sm:w-12 sm:h-12 bg-cyber-neon/10 flex items-center justify-center rounded-full">
                            <Cpu className="text-cyber-neon w-4 h-4 sm:w-6 sm:h-6 animate-pulse" />
                        </div>
                        <div>
                            <div className="text-[8px] sm:text-[10px] text-cyber-neon/50 font-mono tracking-tighter uppercase hidden sm:block">Protocol_Sync_Active</div>
                            <div className="flex items-baseline space-x-2">
                                <div className="text-lg sm:text-2xl font-black font-heading text-cyber-neon">
                                    {(state?.score || 0).toString().padStart(6, '0')}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="glass p-2 sm:p-4 border-l-4 border-white/20">
                        <div className="text-[8px] sm:text-[10px] text-white/40 font-mono uppercase">Layer</div>
                        <div className="text-base sm:text-xl font-black text-white">0{state?.level || 1}</div>
                    </div>

                    <button
                        onClick={onShowLeaderboard}
                        className="glass px-3 sm:px-6 pointer-events-auto border-t-2 border-cyber-neon/30 hover:bg-cyber-neon/10 transition-colors flex items-center space-x-1 sm:space-x-2"
                    >
                        <List className="w-3 h-3 sm:w-4 sm:h-4 text-cyber-neon" />
                        <span className="font-mono text-[7px] sm:text-[9px] text-cyber-neon uppercase font-bold">Registry</span>
                    </button>
                </div>

                <div className={`glass p-2 sm:p-4 border-r-4 ${state?.isGameOver && !state?.isWin ? 'border-cyber-pink animate-pulse' : 'border-white/20'} transition-colors text-right`}>
                    <div className="flex flex-col items-end">
                        <div className="flex items-center space-x-2 sm:space-x-3">
                            <Shield className={`w-4 h-4 sm:w-5 sm:h-5 ${state?.isGameOver && !state?.isWin ? 'text-cyber-pink' : 'text-white/40'}`} />
                            <span className={`text-[8px] sm:text-xs font-mono font-bold tracking-widest ${state?.isGameOver && !state?.isWin ? 'text-cyber-pink' : 'text-white/40'}`}>
                                {state?.isGameOver && !state?.isWin ? 'EXPOSED' : 'STEALTH'}
                            </span>
                        </div>
                        <div className="text-[6px] sm:text-[8px] font-mono text-white/20 mt-1 uppercase hidden sm:block">
                            LOC: {state?.playerPos ? `${state.playerPos.x.toFixed(1)}_${state.playerPos.y.toFixed(1)}_${state.playerPos.z.toFixed(1)}` : 'XYZ_NULL'}
                        </div>
                    </div>
                </div>
            </div>

            {/* Center Proximity Alert - Smaller on mobile */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                <div className="text-[8px] sm:text-[10px] font-mono text-cyber-neon/20 mb-1 sm:mb-2 font-bold tracking-[0.3em] sm:tracking-[0.5em] uppercase">Fragment_Dist</div>
                <div className={`text-2xl sm:text-4xl font-black ${(state?.proximityToFragment || 0) < 5 ? 'text-cyber-neon' : 'text-cyber-neon/10'} transition-all tabular-nums font-heading animate-pulse`}>
                    {(state?.proximityToFragment || 10).toFixed(1)}M
                </div>
            </div>

            {/* Ability Metrics & Heat Bar */}
            <div className="flex flex-col items-center space-y-4 mb-32 sm:mb-20">
                <div className="flex space-x-8">
                    {!isMobile && (
                        <>
                            <div className={`flex flex-col items-center group ${state?.isCloaked ? 'opacity-100' : 'opacity-40'}`}>
                                <Shield className={`w-6 h-6 ${state?.isCloaked ? 'text-cyber-neon' : 'text-white'}`} />
                                <span className="text-[8px] font-mono mt-1">[E]_CLOAK</span>
                            </div>
                            <div className={`flex flex-col items-center ${state?.signalHeat > 0 ? 'opacity-100' : 'opacity-40'}`}>
                                <Zap className={`w-6 h-6 ${state?.signalHeat > 0 ? 'text-cyber-pink' : 'text-white'}`} />
                                <span className="text-[8px] font-mono mt-1">[SHIFT]_SPEED</span>
                            </div>
                        </>
                    )}
                </div>

                <div className="w-48 sm:w-64 h-1 bg-white/10 rounded-full overflow-hidden relative">
                    <div
                        className={`h-full transition-all duration-100 ${state?.signalHeat > 80 ? 'bg-cyber-pink' : 'bg-cyber-neon'}`}
                        style={{ width: `${state?.signalHeat}%` }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-[5px] sm:text-[6px] font-mono text-white/50 tracking-[0.5em] sm:tracking-[1em] ml-[0.5em] sm:ml-[1em]">SIGNAL_HEAT</span>
                    </div>
                </div>
            </div>

            {/* Curved Overlay Filter - Hidden on small mobile */}
            {!isMobile && <div className="absolute inset-0 border-[40px] border-black/20 pointer-events-none rounded-[100px] shadow-[inset_0_0_100px_rgba(0,0,0,0.8)]" />}
        </div>
    );
};

export const GameScene = ({ logicInstance, onGameOver, onStateUpdate }: {
    logicInstance: GameLogic,
    onGameOver: (score: number) => void,
    onStateUpdate: (state: GameState) => void
}) => {
    const [logic] = useState(logicInstance);
    const [state, setState] = useState<GameState>(logic.state);
    const keys = useRef<Record<string, boolean>>({});

    useEffect(() => {
        const handleDown = (e: KeyboardEvent) => {
            const key = e.key.toLowerCase();
            const code = e.code.toLowerCase();
            keys.current[key] = true;
            keys.current[code] = true;
        };
        const handleUp = (e: KeyboardEvent) => {
            const key = e.key.toLowerCase();
            const code = e.code.toLowerCase();
            keys.current[key] = false;
            keys.current[code] = false;
        };

        const handleMobileInput = (e: any) => {
            const input = e.detail;
            if (input.type === 'move') {
                if (input.pos) {
                    keys.current['w'] = input.pos.y < -0.2;
                    keys.current['s'] = input.pos.y > 0.2;
                    keys.current['a'] = input.pos.x < -0.2;
                    keys.current['d'] = input.pos.x > 0.2;
                } else {
                    keys.current['w'] = false; keys.current['s'] = false;
                    keys.current['a'] = false; keys.current['d'] = false;
                }
            } else if (input.type === 'ability') {
                keys.current[input.key] = input.active;
            }
        };

        window.addEventListener('keydown', handleDown);
        window.addEventListener('keyup', handleUp);
        window.addEventListener('glitch-mobile-input', handleMobileInput);
        return () => {
            window.removeEventListener('keydown', handleDown);
            window.removeEventListener('keyup', handleUp);
            window.removeEventListener('glitch-mobile-input', handleMobileInput);
        };
    }, []);

    const lastSaveLevel = useRef(logic.state.level);

    useFrame((_state: any, delta: number) => {
        if (!logic || !logic.state || logic.state.isGameOver) return;

        const safeDelta = Math.min(delta, 0.1);
        logic.update(safeDelta, keys.current || {});

        // Auto-save on level clear
        if (logic.state.level !== lastSaveLevel.current) {
            lastSaveLevel.current = logic.state.level;
            PersistenceManager.save(logic.state);
        }

        // Push full state to the HUD for real-time coordinate and proximity tracking
        onStateUpdate({ ...logic.state });

        if (logic.state.isGameOver && onGameOver) {
            onGameOver(logic.state.score);
        }
    });

    return (
        <>
            <PerspectiveCamera makeDefault position={[0, 15, 10]} rotation={[-Math.PI / 3, 0, 0]} />
            <ambientLight intensity={0.4} />
            <pointLight position={[0, 10, 0]} intensity={2} color="#0ff" />
            <spotLight position={[10, 20, 10]} intensity={2} color="#f0f" angle={0.5} penumbra={1} castShadow />

            {/* Premium Floor */}
            <gridHelper args={[40, 40, '#222', '#111']} position={[0, -0.5, 0]} />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, 0]} receiveShadow>
                <planeGeometry args={[100, 100]} />
                <meshStandardMaterial color="#050505" roughness={0.1} metalness={0.9} />
            </mesh>

            {state?.playerPos && <PlayerMesh logic={logic} />}
            {state?.dataFragments?.map((pos, i) => pos && <FragmentMesh key={i} position={pos} />)}
            {state?.guards?.map((g, i) => g?.pos && <GuardMesh key={i} position={g.pos} />)}
        </>
    );
};

export const GameInterface = ({ onExit }: { onExit: () => void }) => {
    const [gameState, setGameState] = useState<GameState | null>(null);
    const [isDone, setIsDone] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [showBriefing, setShowBriefing] = useState(true);
    const [showRegistry, setShowRegistry] = useState(false);
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 1024;

    const dispatchInput = (detail: any) => {
        window.dispatchEvent(new CustomEvent('glitch-mobile-input', { detail }));
    };

    // Initial logic setup with potential saved state
    const [logic] = useState(() => {
        const saved = PersistenceManager.load();
        return new GameLogic(saved ? { level: saved.level, score: saved.score } : undefined);
    });

    return (
        <div className="fixed inset-0 z-50 bg-[#020202] cursor-crosshair overflow-hidden touch-none">
            {gameState && <HUD state={gameState} onShowLeaderboard={() => setShowRegistry(true)} />}

            {/* Mobile Controls Overlay */}
            {!showBriefing && !isDone && isMobile && (
                <div className="absolute inset-0 z-[60] pointer-events-none flex items-end justify-between p-8">
                    <Joystick onMove={(pos) => dispatchInput({ type: 'move', pos })} />

                    <div className="flex flex-col space-y-4 pointer-events-auto">
                        <button
                            onTouchStart={() => dispatchInput({ type: 'ability', key: 'e', active: true })}
                            onTouchEnd={() => dispatchInput({ type: 'ability', key: 'e', active: false })}
                            className="w-16 h-16 bg-cyber-neon/10 border-2 border-cyber-neon rounded-full flex items-center justify-center text-cyber-neon active:bg-cyber-neon active:text-black transition-colors"
                        >
                            <Shield className="w-8 h-8" />
                        </button>
                        <button
                            onTouchStart={() => dispatchInput({ type: 'ability', key: 'shift', active: true })}
                            onTouchEnd={() => dispatchInput({ type: 'ability', key: 'shift', active: false })}
                            className="w-16 h-16 bg-cyber-pink/10 border-2 border-cyber-pink rounded-full flex items-center justify-center text-cyber-pink active:bg-cyber-pink active:text-black transition-colors"
                        >
                            <Zap className="w-8 h-8" />
                        </button>
                    </div>
                </div>
            )}

            <AnimatePresence>
                {showRegistry && <Leaderboard onClose={() => setShowRegistry(false)} />}
            </AnimatePresence>

            <AnimatePresence>
                {showBriefing && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, scale: 1.1 }}
                        className="absolute inset-0 z-[60] flex items-center justify-center p-8 bg-black/90 backdrop-blur-sm"
                    >
                        <div className="max-w-xl w-full glass border-2 border-cyber-neon p-12 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 font-mono text-[8px] opacity-20">SYSTEM_OVERRIDE_V4.0</div>
                            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-cyber-neon/5 rounded-full blur-3xl" />

                            <h2 className="text-4xl font-black font-heading mb-6 tracking-tighter uppercase">Operation:_Silent_Strike</h2>

                            <div className="space-y-6 font-mono text-xs text-white/70">
                                <p className="border-l-2 border-cyber-neon pl-4">Your objective is to infiltrate the system core and recover encrypted data fragments while remaining undetected by rotating patrols.</p>

                                <div className="grid grid-cols-2 gap-8 pt-4">
                                    <div className="space-y-2">
                                        <div className="text-cyber-neon font-bold uppercase">Navigation</div>
                                        <div className="text-[10px]">{isMobile ? 'JOYSTICK (LEFT)' : '[WASD] / ARROWS'}</div>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="text-cyber-neon font-bold uppercase">Cloaking</div>
                                        <div className="text-[10px]">{isMobile ? 'BLUE BUTTON' : 'HOLD [E] TO HIDE'}</div>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="text-cyber-pink font-bold uppercase">Overclock</div>
                                        <div className="text-[10px]">{isMobile ? 'PINK BUTTON' : 'HOLD [SHIFT] SPEED'}</div>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="text-white/40 font-bold uppercase">Risk</div>
                                        <div className="text-[10px]">ABILITIES_HEAT_UP</div>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => setShowBriefing(false)}
                                className="mt-12 w-full py-4 bg-cyber-neon text-black font-black hover:bg-white transition-all tracking-[0.2em] transform hover:-translate-y-1 active:translate-y-0"
                            >
                                BEGIN_INFILTRATION
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <Canvas shadows dpr={1} style={{ height: '100vh', width: '100vw' }}>
                {!showBriefing && (
                    <GameScene
                        logicInstance={logic}
                        onGameOver={(finalScore: number) => {
                            setIsDone(true);
                        }}
                        onStateUpdate={setGameState}
                    />
                )}
            </Canvas>

            <AnimatePresence>
                {isDone && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-[100] flex flex-col items-center justify-center glass backdrop-blur-xl"
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="bg-black/80 p-12 border-2 border-cyber-neon relative overflow-hidden max-w-2xl w-full text-center"
                        >
                            <div className="absolute top-0 left-0 w-full h-1 bg-cyber-neon animate-pulse" />
                            <h2 className="text-5xl sm:text-7xl font-black font-heading tracking-tighter mb-2">MISSION_COMPLETE</h2>
                            <p className="text-cyber-neon/40 font-mono text-xs mb-8">SECURE_SCORE_HASH: 0x{(gameState?.score || 0).toString(16).toUpperCase()}...EF</p>

                            <div className="text-3xl sm:text-5xl font-black text-white mb-12 tabular-nums">
                                SCORE: {gameState?.score ?? 0}
                            </div>

                            {!isUploading && !isSuccess && (
                                <button
                                    onClick={() => {
                                        setIsUploading(true);
                                        setTimeout(() => {
                                            setIsUploading(false);
                                            setIsSuccess(true);
                                        }, 3000);
                                    }}
                                    className="w-full py-5 bg-cyber-neon text-black font-black tracking-[0.3em] hover:bg-white transition-all transform hover:-translate-y-1 active:translate-y-0"
                                >
                                    UPLOAD TO BLOCKCHAIN
                                </button>
                            )}

                            {isUploading && (
                                <div className="space-y-4">
                                    <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: '100%' }}
                                            transition={{ duration: 3 }}
                                            className="h-full bg-cyber-pink"
                                        />
                                    </div>
                                    <p className="text-cyber-pink font-mono text-[10px] animate-pulse">TRANSACTION_PENDING_IN_MEMPOOL...</p>
                                </div>
                            )}

                            {isSuccess && (
                                <div className="space-y-6">
                                    <div className="p-4 border border-cyber-neon bg-cyber-neon/5 text-cyber-neon font-mono text-xs">
                                        BLOCK_CONFIRMED: 0x{Math.random().toString(16).slice(2, 10).toUpperCase()}...
                                    </div>
                                    <button
                                        onClick={() => {
                                            PersistenceManager.clear();
                                            onExit();
                                        }}
                                        className="w-full py-5 border-2 border-white text-white font-black tracking-[0.3em] hover:bg-white hover:text-black transition-all"
                                    >
                                        RETURN TO HUB
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Scanner Animation Layer */}
            <div className="fixed inset-0 pointer-events-none border-x border-cyber-neon/5" />
            <div className="fixed inset-0 pointer-events-none animate-scanline opacity-[0.02]" />
        </div>
    );
};
