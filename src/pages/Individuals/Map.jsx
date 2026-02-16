import { useEffect } from "react";
import { useSelector } from "react-redux";
import Navbar from "../../components/Layout/Navbar";
import MapContainer from "../../components/Map/MapContainer";
import useFetchData from "../../hooks/FetchData.js";

export default function MapPage() {
    const token = useSelector((state) => state.auth.token);

    const { fetchData, result, loading, responseError } = useFetchData();

    useEffect(() => {
        if (token) {
            fetchData("http://localhost:3000/api/complaint/all", token);
        }
    }, [token]);

    const complaints =
        result?.data?.rows
            ?.filter((c) => c.latitude && c.longitude)
            ?.map((c) => ({
                id: c.complaint_id,
                lat: Number(c.latitude),
                lng: Number(c.longitude),
                title: c.title,
                description: c.description,
                category: c.category || "",
                imageUrl: c.img_proof || null,
            })) || [];

    return (
        <div className="min-h-screen bg-[#0B1026]">
            <div className="sticky top-0 z-50">
                <Navbar />
            </div>

            {loading && (
                <p className="text-white text-center mt-4">
                    Loading complaints on map...
                </p>
            )}

            {responseError && (
                <p className="text-red-400 text-center mt-4">{responseError}</p>
            )}

            {!loading && <MapContainer complaints={complaints} />}
        </div>
    );
}
