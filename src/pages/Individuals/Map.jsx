import { GoogleMap, LoadScript, Marker } from "@react-google-maps/api";
import Navbar from "../../components/Layout/Navbar";

const containerStyle = {
    width: "100%",
    height: "calc(100vh - 64px)",
};

const center = {
    lat: 26.7,
    lng: 87.3,
};

const complaints = [
    { id: 1, lat: 26.5, lng: 87.3, title: "Water Pipeline Hole" },
    { id: 2, lat: 26.7, lng: 87.4, title: "Road Flooding" },
];

export default function Map() {
    return (
        <div className="min-h-screen bg-[#0B1026]">
            {/* Sticky Navbar */}
            <div className="sticky top-0 z-50">
                <Navbar />
            </div>

            {/* Map */}
            <LoadScript googleMapsApiKey={import.meta.env.VITE_GOOGLE_MAPS_KEY}>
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
                    {/* Markers */}
                    {complaints.map((c) => (
                        <Marker
                            key={c.id}
                            position={{ lat: c.lat, lng: c.lng }}
                            title={c.title}
                        />
                    ))}
                </GoogleMap>
            </LoadScript>
        </div>
    );
}
