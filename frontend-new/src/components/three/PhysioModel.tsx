"use client";

import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Float, Capsule } from "@react-three/drei";
import * as THREE from "three";

function BodyModel({ bmi }: { bmi?: number }) {
    const groupRef = useRef<THREE.Group>(null!);

    // Simple dynamic scaling based on BMI
    const scaleX = bmi ? Math.max(0.8, Math.min(1.5, bmi / 22)) : 1;

    useFrame((state) => {
        groupRef.current.rotation.y = Math.sin(state.clock.getElapsedTime() * 0.5) * 0.2;
    });

    return (
        <group ref={groupRef}>
            {/* Head */}
            <mesh position={[0, 1.8, 0]}>
                <sphereGeometry args={[0.2, 32, 32]} />
                <meshStandardMaterial color="#2dd4bf" emissive="#2dd4bf" emissiveIntensity={0.2} />
            </mesh>

            {/* Torso */}
            <mesh position={[0, 1, 0]} scale={[scaleX, 1, 1]}>
                <capsuleGeometry args={[0.3, 0.8, 4, 16]} />
                <meshStandardMaterial color="#0ea5e9" transparent opacity={0.6} />
            </mesh>

            {/* Arms */}
            <mesh position={[-0.5 * scaleX - 0.1, 1.2, 0]} rotation={[0, 0, 0.2]}>
                <capsuleGeometry args={[0.08, 0.6, 4, 8]} />
                <meshStandardMaterial color="#2dd4bf" />
            </mesh>
            <mesh position={[0.5 * scaleX + 0.1, 1.2, 0]} rotation={[0, 0, -0.2]}>
                <capsuleGeometry args={[0.08, 0.6, 4, 8]} />
                <meshStandardMaterial color="#2dd4bf" />
            </mesh>

            {/* Legs */}
            <mesh position={[-0.2, 0.3, 0]}>
                <capsuleGeometry args={[0.1, 0.8, 4, 8]} />
                <meshStandardMaterial color="#0ea5e9" />
            </mesh>
            <mesh position={[0.2, 0.3, 0]}>
                <capsuleGeometry args={[0.1, 0.8, 4, 8]} />
                <meshStandardMaterial color="#0ea5e9" />
            </mesh>
        </group>
    );
}

export default function PhysioModel({ bmi }: { bmi?: number }) {
    return (
        <div className="w-full h-full min-h-[400px]">
            <Canvas camera={{ position: [0, 1, 5], fov: 45 }}>
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} intensity={1} />
                <spotLight position={[-10, 10, 10]} angle={0.15} penumbra={1} intensity={1} />
                <BodyModel bmi={bmi} />
                <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.5} />
            </Canvas>
        </div>
    );
}
