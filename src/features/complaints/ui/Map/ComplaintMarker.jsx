import { InfoWindow, Marker } from "@react-google-maps/api";
import { memo, useCallback } from "react";

function ComplaintMarkerComponent({
    complaint,
    activeId,
    setActiveId,
    onMarkerClick,
}) {
    const isOpen = activeId === complaint.id;

    const handleMarkerClick = useCallback(() => {
        setActiveId(complaint.id);
        onMarkerClick?.(complaint);
    }, [complaint, setActiveId, onMarkerClick]);

    const handleCloseClick = useCallback(() => {
        setActiveId(null);
    }, [setActiveId]);

    if (!complaint?.lat || !complaint?.lng) {
        console.warn(`Complaint ${complaint?.id} has invalid coordinates`);
        return null;
    }

    const position = {
        lat: Number(complaint.lat),
        lng: Number(complaint.lng),
    };

    const formattedDate = complaint.createdAt
        ? new Date(complaint.createdAt).toLocaleDateString()
        : null;

    return (
        <>
            <Marker
                position={position}
                onClick={handleMarkerClick}
                title={complaint.title}
                label={{
                    text: complaint.id.toString().slice(-3),
                    color: "#FFFFFF",
                    fontWeight: "bold",
                }}
                animation={
                    isOpen ? window.google.maps.Animation.BOUNCE : undefined
                }
                zIndex={isOpen ? 1000 : 1}
            />

            {isOpen && (
                <InfoWindow
                    position={position}
                    onCloseClick={handleCloseClick}
                    options={{
                        disableAutoPan: false,
                        maxWidth: 300,
                        pixelOffset: new window.google.maps.Size(0, -40),
                    }}
                >
                    <div className="p-2 max-w-xs">
                        <div className="space-y-2">
                            <div className="flex items-start justify-between">
                                <h3 className="font-bold text-base text-gray-900 pr-2">
                                    {complaint.title}
                                </h3>
                                {complaint.status && (
                                    <span
                                        className={`px-2 py-1 text-xs rounded-full ${
                                            complaint.status === "resolved"
                                                ? "bg-green-100 text-green-800"
                                                : complaint.status ===
                                                    "in_progress"
                                                  ? "bg-blue-100 text-blue-800"
                                                  : "bg-yellow-100 text-yellow-800"
                                        }`}
                                    >
                                        {complaint.status}
                                    </span>
                                )}
                            </div>

                            <div className="text-sm text-gray-600">
                                {complaint.category && (
                                    <p className="mb-1">
                                        <span className="font-medium">
                                            Category:
                                        </span>{" "}
                                        {complaint.category}
                                    </p>
                                )}
                                {formattedDate && (
                                    <p className="mb-2">
                                        <span className="font-medium">
                                            Date:
                                        </span>{" "}
                                        {formattedDate}
                                    </p>
                                )}
                            </div>

                            {complaint.description && (
                                <div className="border-t pt-2">
                                    <p className="text-sm text-gray-700 leading-relaxed">
                                        {complaint.description}
                                    </p>
                                </div>
                            )}

                            {complaint.imageUrl && (
                                <div className="mt-2">
                                    <img
                                        src={complaint.imageUrl}
                                        alt={`Evidence for ${complaint.title}`}
                                        className="w-full h-32 object-cover rounded"
                                        loading="lazy"
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                </InfoWindow>
            )}
        </>
    );
}

export default memo(ComplaintMarkerComponent);
