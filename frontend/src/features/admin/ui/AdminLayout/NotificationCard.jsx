import { FaCheck, FaExclamation } from "react-icons/fa";
import { ImCross } from "react-icons/im";

const STATUS_STYLES = {
    error: "bg-status-danger text-status-danger-text border border-status-danger-border",
    info: "bg-status-info text-status-info-text border border-status-info-border",
};

const NotificationCard = ({
    title,
    description,
    userName,
    time,
    type = "info",
    gradientFrom,
    gradientTo,
    onDismiss,
}) => {
    const hasCustomGradient = Boolean(gradientFrom && gradientTo);
    const statusClass = STATUS_STYLES[type] || STATUS_STYLES.info;

    return (
        <div
            className={`font-ui p-4 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 ${
                hasCustomGradient ? "" : statusClass
            }`}
            style={
                hasCustomGradient
                    ? {
                          background: `linear-gradient(135deg, ${gradientFrom}, ${gradientTo})`,
                      }
                    : undefined
            }
        >
            <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                    <span className="text-lg">
                        {type === "error" ? <FaExclamation /> : <FaCheck />}
                    </span>
                    <div>
                        {userName && (
                            <p className="text-[10px] font-bold opacity-60 mb-0.5">
                                FOR: {userName.toUpperCase()}
                            </p>
                        )}
                        <h4 className="font-bold text-sm md:text-base">
                            {title}
                        </h4>
                        <p className="opacity-80 text-xs md:text-sm mt-1">
                            {description}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {time && <span className="text-xs opacity-75">{time}</span>}
                    {onDismiss && (
                        <button
                            onClick={onDismiss}
                            className="hover:opacity-70 text-lg"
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
