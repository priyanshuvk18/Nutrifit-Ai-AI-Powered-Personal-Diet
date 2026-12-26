"use client";

import { useSyncExternalStore } from "react";
import { MapContainer, TileLayer, Popup, Circle } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Activity } from "lucide-react";

const emptySubscribe = () => () => {};

interface HeatmapData {
    lat: number;
    lng: number;
    intensity: number;
    disease: string;
}

interface OutbreakMapProps {
    data: HeatmapData[];
}

const HeatmapLayer = ({ data }: { data: HeatmapData[] }) => {
    // In a real production app, we would use leaflet-heat or similar plugin.
    // For this implementation, we will use Circles to simulate a heatmap/intensity map.
    return (
        <>
            {data.map((point, index) => (
                <Circle
                    key={index}
                    center={[point.lat, point.lng]}
                    radius={point.intensity * 500} // Radius based on intensity
                    pathOptions={{
                        fillColor: point.intensity > 3 ? "red" : "orange",
                        fillOpacity: 0.6,
                        color: "red",
                        weight: 1
                    }}
                >
                    <Popup>
                        <div className="text-gray-900">
                            <strong>{point.disease}</strong><br />
                            Intensity: {point.intensity}
                        </div>
                    </Popup>
                </Circle>
            ))}
        </>
    );
};

export default function OutbreakMap({ data }: OutbreakMapProps) {
    const isMounted = useSyncExternalStore(
        emptySubscribe,
        () => true,
        () => false
    );

    if (!isMounted) {
        return <div className="h-[500px] w-full bg-bg-tertiary/60 flex items-center justify-center rounded-xl text-text-secondary">Loading Map...</div>;
    }

    // Default center (e.g., India)
    const center: [number, number] = [20.5937, 78.9629];

    return (
        <div className="h-[600px] w-full rounded-xl overflow-hidden shadow-lg border border-gray-200 z-0 relative">
            <MapContainer
                key={`${center[0]}-${center[1]}`}
                center={center}
                zoom={5}
                scrollWheelZoom={true}
                style={{ height: "100%", width: "100%" }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <HeatmapLayer data={data} />
            </MapContainer>

            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm p-4 rounded-lg shadow-lg z-[1000] border border-gray-200 max-w-xs">
                <h3 className="font-bold text-gray-800 flex items-center gap-2 mb-2">
                    <Activity className="w-4 h-4 text-red-500" />
                    Live Outbreak Heatmap
                </h3>
                <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-red-500 opacity-60"></span>
                        <span className="text-gray-600">Critical/Severe Outbreak</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-orange-500 opacity-60"></span>
                        <span className="text-gray-600">Moderate/Verified Case</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
