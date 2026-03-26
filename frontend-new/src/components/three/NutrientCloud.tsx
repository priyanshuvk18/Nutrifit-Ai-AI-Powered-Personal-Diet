"use client";

import React, { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Stars, Text } from "@react-three/drei";
import * as THREE from "three";

function NutrientAtom({ position, color, label }: { position: [number, number, number], color: string, label: string }) {
    const meshRef = useRef<THREE.Mesh>(null!);

    useFrame((state) => {
        meshRef.current.rotation.y += 0.01;
        meshRef.current.position.y += Math.sin(state.clock.getElapsedTime() + position[0]) * 0.002;
    });

    return (
        <group position={position}>
            <Float speed={2} rotationIntensity={1} floatIntensity={1}>
                <mesh ref={meshRef}>
                    <sphereGeometry args={[0.3, 32, 32]} />
                    <meshStandardMaterial
                        color={color}
                        emissive={color}
                        emissiveIntensity={0.5}
                        transparent
                        opacity={0.8}
                    />
                </mesh>
                <Text
                    position={[0, 0.5, 0]}
                    fontSize={0.2}
                    color="white"
                    anchorX="center"
                    anchorY="middle"
                >
                    {label}
                </Text>
            </Float>
        </group>
    );
}

export default function NutrientCloud() {
    return (
        <div className="w-full h-full min-h-[300px]">
            <Canvas camera={{ position: [0, 0, 5] }}>
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} intensity={1} />
                <NutrientAtom position={[-1.5, 1, 0]} color="#2dd4bf" label="Prot" />
                <NutrientAtom position={[1.5, 0.5, 0]} color="#0ea5e9" label="Carb" />
                <NutrientAtom position={[0, -1, 0]} color="#f59e0b" label="Fat" />
                <NutrientAtom position={[-0.5, 0.8, -1]} color="#ec4899" label="Vit" />
                <Stars radius={50} depth={50} count={1000} factor={4} saturation={0} fade speed={1} />
            </Canvas>
        </div>
    );
}
