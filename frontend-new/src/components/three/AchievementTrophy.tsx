"use client";

import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Icosahedron, MeshDistortMaterial, OrbitControls } from "@react-three/drei";
import * as THREE from "three";

function Trophy({ color = "#facc15" }) {
    const meshRef = useRef<THREE.Mesh>(null!);

    useFrame((state) => {
        meshRef.current.rotation.y += 0.01;
    });

    return (
        <Float speed={4} rotationIntensity={1} floatIntensity={1}>
            <mesh ref={meshRef}>
                <icosahedronGeometry args={[1, 1]} />
                <MeshDistortMaterial
                    color={color}
                    speed={2}
                    distort={0.3}
                    radius={1}
                />
            </mesh>
            {/* Base */}
            <mesh position={[0, -1.2, 0]}>
                <cylinderGeometry args={[0.8, 1, 0.4, 32]} />
                <meshStandardMaterial color="#334155" />
            </mesh>
        </Float>
    );
}

export default function AchievementTrophy({ color }: { color?: string }) {
    return (
        <div className="w-full h-[200px]">
            <Canvas>
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} intensity={1} />
                <Trophy color={color} />
                <OrbitControls enableZoom={false} />
            </Canvas>
        </div>
    );
}
