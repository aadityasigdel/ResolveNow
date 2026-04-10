import { FaCheck, FaExclamation } from "react-icons/fa";
import { ImCross } from "react-icons/im";

const NotificationCard = ({
    title,
    description,
    userName,
    time,
    type = "info",
    gradientFrom = "#6D28D9",
    gradientTo = "#0EA5E9",
    onDismiss,
}) => {
    return (
        <div
            className="p-4 rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
            style={{
                background: `linear-gradient(135deg, ${gradientFrom}, ${gradientTo})`,
            }}
        >
            <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                    <span className="text-lg">
                        {type === "error" ? <FaExclamation /> : <FaCheck />}
                    </span>
                    <div>
                        {userName && (
                            <p className="text-[10px] font-bold text-white/60 mb-0.5">
                                FOR: {userName.toUpperCase()}
                            </p>
                        )}
                        <h4 className="font-bold text-sm md:text-base">
                            {title}
                        </h4>
                        <p className="text-[#FFFFFF]/80 text-xs md:text-sm mt-1">
                            {description}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {time && <span className="text-xs opacity-75">{time}</span>}
                    {onDismiss && (
                        <button
                            onClick={onDismiss}
                            className="text-white hover:text-gray-200 text-lg"
                            aria-label="Dismiss notification"
                        >
                            <ImCross />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default NotificationCard;