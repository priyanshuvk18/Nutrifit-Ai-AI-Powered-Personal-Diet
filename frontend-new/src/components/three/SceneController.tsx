"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useThree } from "@react-three/fiber";
import gsap from "gsap";

export default function SceneController() {
    const pathname = usePathname();
    const { camera } = useThree();

    useEffect(() => {
        // Define target rotations for different routes
        let targetRotation = { x: 0, y: 0, z: 0 };
        let targetPosition = { x: 0, y: 0, z: 5 };

        switch (pathname) {
            case "/dashboard":
                targetRotation = { x: 0, y: 0, z: 0 };
                targetPosition = { x: 0, y: 0, z: 5 };
                break;
            case "/chatbot":
                targetRotation = { x: 0, y: -Math.PI / 4, z: 0 };
                targetPosition = { x: -2, y: 0, z: 4 };
                break;
            case "/food-tracker":
                targetRotation = { x: Math.PI / 6, y: 0, z: 0 };
                targetPosition = { x: 0, y: 2, z: 6 };
                break;
            case "/calculators":
                targetRotation = { x: 0, y: Math.PI / 4, z: 0 };
                targetPosition = { x: 2, y: 0, z: 5 };
                break;
            case "/profile":
                targetRotation = { x: -Math.PI / 8, y: 0, z: 0 };
                targetPosition = { x: 0, y: -2, z: 7 };
                break;
            default:
                targetRotation = { x: 0, y: 0, z: 0 };
                targetPosition = { x: 0, y: 0, z: 5 };
        }

        // Animate camera to target
        gsap.to(camera.position, {
            x: targetPosition.x,
            y: targetPosition.y,
            z: targetPosition.z,
            duration: 1.5,
            ease: "power2.inOut"
        });

        gsap.to(camera.rotation, {
            x: targetRotation.x,
            y: targetRotation.y,
            z: targetRotation.z,
            duration: 1.5,
            ease: "power2.inOut"
        });

    }, [pathname, camera]);

    return null;
}
