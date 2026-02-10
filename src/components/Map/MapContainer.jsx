import { GoogleMap } from "@react-google-maps/api";
import ComplaintMarker from "./ComplaintMarker";
import { useState } from "react";

const containerStyle = {
    width: "100%",
    height: "calc(100vh - 64px)",
};

const center = { lat: 26.7, lng: 87.3 };

export default function MapContainer({ complaints }) {
    const [activeId, setActiveId] = useState(null);

    return (
        <GoogleMap
            mapContainerStyle={containerStyle}
            center={center}
            zoom={12}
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
                    setActiveId={setActiveId}
                />
            ))}
        </GoogleMap>
    );
}
