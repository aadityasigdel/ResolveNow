import { GoogleMap, useJsApiLoader } from "@react-google-maps/api";
import ComplaintMarker from "./ComplaintMarker";
import { useState, useEffect, useCallback, useRef } from "react";

const containerStyle = {
    width: "100%",
    height: "calc(100vh - 64px)",
};

const center = { lat: 26.7, lng: 87.3 };

export default function MapContainer({
    complaints,
    focusId,
    onMapReady,
    onComplaintClick,
}) {
    const [activeId, setActiveId] = useState(null);
    const [map, setMap] = useState(null);
    const markersRef = useRef({});
    const [mapError, setMapError] = useState(null);

    // Get API key from environment variables (Vite uses import.meta.env)
    const googleMapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 
                             import.meta.env.VITE_GOOGLE_MAPS_KEY;

    // Load Google Maps API
    const { isLoaded, loadError } = useJsApiLoader({
        id: "google-map-script",
        googleMapsApiKey: googleMapsApiKey,
    });

    const onLoad = useCallback(
        (map) => {
            console.log("Map loaded successfully");
            setMap(map);
            if (onMapReady) onMapReady();
        },
        [onMapReady],
    );

    const onUnmount = useCallback(() => {
        console.log("Map unmounted");
        setMap(null);
    }, []);

    // Handle focus changes
    useEffect(() => {
        if (focusId && map) {
            console.log(
                "MapContainer: Attempting to focus on complaint:",
                focusId,
            );

            // Find the complaint to focus on
            const complaintToFocus = complaints.find((c) => c.id === focusId);

            if (complaintToFocus) {
                // Pan to the complaint location
                const position = {
                    lat: complaintToFocus.lat,
                    lng: complaintToFocus.lng,
                };

                map.panTo(position);
                map.setZoom(15);

                setActiveId(focusId);

                console.log("MapContainer: Panned to position:", position);
            }
        } else if (!focusId && map) {
            // Reset view when focus is cleared
            map.setZoom(12);
            map.panTo(center);
        }
    }, [focusId, map, complaints]);

    // Update activeId
    useEffect(() => {
        setActiveId(focusId || null);
    }, [focusId]);

    const handleMarkerClick = (useCallback)((complaintId) => {
        setActiveId(complaintId);
        if (onComplaintClick) {
            onComplaintClick(complaintId);
        }
    }, [onComplaintClick]);

    // Handle loading errors
    if (loadError) {
        return (
            <div
                style={containerStyle}
                className="flex items-center justify-center bg-[#0B1026]"
            >
                <div className="text-red-400 text-center bg-red-400/10 p-6 rounded-lg">
                    <p className="text-lg mb-2">Error loading Google Maps</p>
                    <p className="text-sm">Please check your API key configuration</p>
                </div>
            </div>
        );
    }

    if (!isLoaded) {
        return (
            <div
                style={containerStyle}
                className="flex items-center justify-center bg-[#0B1026]"
            >
                <div className="text-white text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
                    <p>Loading Google Maps...</p>
                </div>
            </div>
        );
    }

    return (
        <GoogleMap
            mapContainerStyle={containerStyle}
            center={center}
            zoom={12}
            onLoad={onLoad}
            onUnmount={onUnmount}
            options={{
                disableDefaultUI: true,
                zoomControl: true,
                styles: [
                    {
                        elementType: "geometry",
                        stylers: [{ color: "#1d2c4d" }],
                    },
                    {
                        elementType: "labels.text.fill",
                        stylers: [{ color: "#8ec3b9" }],
                    },
                    {
                        elementType: "labels.text.stroke",
                        stylers: [{ color: "#1a3646" }],
                    },
                ],
            }}
        >
            {complaints.map((c) => (
                <ComplaintMarker
                    key={c.id}
                    complaint={c}
                    activeId={activeId}
                    setActiveId={handleMarkerClick}
                />
            ))}
        </GoogleMap>
    );
}