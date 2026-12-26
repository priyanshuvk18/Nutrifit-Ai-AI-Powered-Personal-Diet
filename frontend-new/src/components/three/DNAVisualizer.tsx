"use client";

import React, { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Float, MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";

function Helix({ count = 20, radius = 2, height = 8 }) {
    const groupRef = useRef<THREE.Group>(null!);

    const spheres = useMemo(() => {
        const items = [];
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 4;
            const y = (i / count) * height - height / 2;

            // Strand 1
            items.push({
                position: [Math.cos(angle) * radius, y, Math.sin(angle) * radius],
                color: "#2dd4bf"
            });

            // Strand 2
            items.push({
                position: [Math.cos(angle + Math.PI) * radius, y, Math.sin(angle + Math.PI) * radius],
                color: "#0ea5e9"
            });
        }
        return items;
    }, [count, radius, height]);

    useFrame((state) => {
        groupRef.current.rotation.y = state.clock.getElapsedTime() * 0.5;
    });

    return (
        <group ref={groupRef}>
            {spheres.map((sphere, i) => (
                <mesh key={i} position={sphere.position as [number, number, number]}>
                    <sphereGeometry args={[0.15, 16, 16]} />
                    <meshStandardMaterial
                        color={sphere.color}
                        emissive={sphere.color}
                        emissiveIntensity={0.8}
                    />
                </mesh>
            ))}
            {/* Connecting bars */}
            {[...Array(count)].map((_, i) => {
                const angle = (i / count) * Math.PI * 4;
                const y = (i / count) * height - height / 2;
                return (
                    <mesh key={`bar-${i}`} position={[0, y, 0]} rotation={[0, -angle, 0]}>
                        <boxGeometry args={[radius * 2, 0.05, 0.05]} />
                        <meshStandardMaterial color="#ffffff" transparent opacity={0.2} />
                    </mesh>
                );
            })}
        </group>
    );
}

export default function DNAVisualizer() {
    return (
        <div className="w-full h-[400px] cursor-grab active:cursor-grabbing">
            <Canvas camera={{ position: [0, 2, 10], fov: 45 }}>
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} intensity={1.5} />
                <spotLight position={[-10, 10, 10]} angle={0.15} penumbra={1} intensity={2} />
                <Helix />
                <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.5} />
            </Canvas>
        </div>
    );
}
