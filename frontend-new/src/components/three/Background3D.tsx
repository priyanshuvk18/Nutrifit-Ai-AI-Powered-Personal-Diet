"use client";

import React, { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Stars, Points, PointMaterial } from "@react-three/drei";
import * as THREE from "three";
import SceneController from "./SceneController";

// Deterministic pseudo-random generator so renders stay pure and stable
function seededRandom(seed: number): number {
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
}

function FloatingParticles({ count = 200 }) {
    const pointsRef = useRef<THREE.Points>(null!);

    const positions = useMemo(() => {
        const pos = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            pos[i * 3] = (seededRandom(i * 3 + 1) - 0.5) * 10;
            pos[i * 3 + 1] = (seededRandom(i * 3 + 2) - 0.5) * 10;
            pos[i * 3 + 2] = (seededRandom(i * 3 + 3) - 0.5) * 10;
        }
        return pos;
    }, [count]);

    useFrame((state) => {
        const time = state.clock.getElapsedTime();
        pointsRef.current.rotation.y = time * 0.05;
        pointsRef.current.rotation.x = time * 0.02;
    });

    return (
        <Points ref={pointsRef} positions={positions} stride={3}>
            <PointMaterial
                transparent
                color="#2dd4bf"
                size={0.03}
                sizeAttenuation={true}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
            />
        </Points>
    );
}

const CELL_CONFIGS = Array.from({ length: 12 }, (_, i) => ({
    position: [
        (seededRandom(i * 7 + 101) - 0.5) * 15,
        (seededRandom(i * 7 + 102) - 0.5) * 10,
        (seededRandom(i * 7 + 103) - 0.5) * 10,
    ] as [number, number, number],
    radius: seededRandom(i * 7 + 104) * 0.2 + 0.1,
    color: i % 2 === 0 ? "#2dd4bf" : "#0ea5e9",
}));

function FloatingCells() {
    return (
        <group>
            {CELL_CONFIGS.map((cell, i) => (
                <Float
                    key={i}
                    speed={1.5}
                    rotationIntensity={2}
                    floatIntensity={2}
                    position={cell.position}
                >
                    <mesh>
                        <sphereGeometry args={[cell.radius, 16, 16]} />
                        <meshStandardMaterial
                            color={cell.color}
                            emissive={cell.color}
                            emissiveIntensity={0.5}
                            transparent
                            opacity={0.4}
                        />
                    </mesh>
                </Float>
            ))}
        </group>
    );
}

export default function Background3D() {
    return (
        <div className="fixed inset-0 -z-10 pointer-events-none opacity-40">
            <Canvas>
                <SceneController />
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} intensity={1} />
                <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
                <FloatingParticles />
                <FloatingCells />
            </Canvas>
        </div>
    );
}
