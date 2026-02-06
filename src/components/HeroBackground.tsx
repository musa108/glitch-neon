import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars, PerspectiveCamera, MeshDistortMaterial, Float, MeshWobbleMaterial } from '@react-three/drei';
import { EffectComposer, Bloom, ChromaticAberration, Noise, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';

const DataCore = () => {
    const mainMesh = useRef<THREE.Mesh>(null);
    const ringMesh = useRef<THREE.Mesh>(null);

    useFrame((state) => {
        const t = state.clock.getElapsedTime();
        if (mainMesh.current) {
            mainMesh.current.rotation.x = t * 0.2;
            mainMesh.current.rotation.y = t * 0.3;
        }
        if (ringMesh.current) {
            ringMesh.current.rotation.z = -t * 0.5;
            ringMesh.current.rotation.x = t * 0.2;
        }
    });

    return (
        <group>
            {/* Central Core */}
            <Float speed={2} rotationIntensity={2} floatIntensity={1}>
                <mesh ref={mainMesh}>
                    <octahedronGeometry args={[1.5, 0]} />
                    <MeshDistortMaterial
                        color="#0ff"
                        speed={2}
                        distort={0.4}
                        wireframe
                        emissive="#0ff"
                        emissiveIntensity={2}
                    />
                </mesh>
            </Float>

            {/* Orbiting Ring */}
            <mesh ref={ringMesh} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[2.5, 0.02, 16, 100]} />
                <meshStandardMaterial color="#f0f" emissive="#f0f" emissiveIntensity={5} />
            </mesh>

            {/* Pulse Glow */}
            <pointLight position={[0, 0, 0]} color="#0ff" intensity={2} distance={10} />
        </group>
    );
};

export const HeroBackground = () => {
    return (
        <div className="fixed inset-0 z-0 bg-[#020202]">
            {/* Subtle Grid Overlay */}
            <div className="absolute inset-0 opacity-10 pointer-events-none"
                style={{
                    backgroundImage: 'linear-gradient(hsla(180, 100%, 50%, 0.1) 1px, transparent 1px), linear-gradient(90deg, hsla(180, 100%, 50%, 0.1) 1px, transparent 1px)',
                    backgroundSize: '40px 40px'
                }} />

            <Canvas dpr={1} style={{ height: '100vh', width: '100vw' }}>
                <PerspectiveCamera makeDefault position={[0, 0, 8]} />
                <color attach="background" args={['#020202']} />

                <ambientLight intensity={0.2} />
                <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} color="#f0f" />
                <pointLight position={[-10, -10, -10]} intensity={1} color="#0ff" />

                <Stars radius={100} depth={50} count={7000} factor={4} saturation={0} fade speed={0.5} />

                <DataCore />
            </Canvas>
        </div>
    );
};
