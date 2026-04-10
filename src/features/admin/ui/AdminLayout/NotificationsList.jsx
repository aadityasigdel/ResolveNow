import React from "react";
import NotificationCard from "./NotificationCard";

const NotificationsList = ({
    notifications = [],
    title = "Recent Activity",
    emptyMessage = "No notifications available",
    maxItems = 5,
    showDismiss = true,
}) => {
    const visibleNotifications = notifications.slice(0, maxItems);

    if (!notifications.length) {
        return (
            <div className="text-center py-8 text-gray-400">
                <p>{emptyMessage}</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {title && (
                <h3 className="text-lg md:text-xl font-bold mb-4">{title}</h3>
            )}

            <div className="space-y-3">
                {visibleNotifications.map((notification, index) => (
                    <NotificationCard
                        key={
                            notification.id
                                ? `notif-${notification.id}`
                                : `notif-idx-${index}`
                        }
                        title={notification.title}
                        description={notification.description}
                        userName={notification.userName}
                        time={notification.time}
                        type={notification.type || "info"}
                        gradientFrom={notification.gradientFrom || "#6D28D9"}
                        gradientTo={notification.gradientTo || "#0EA5E9"}
                        onDismiss={showDismiss && notification.onDismiss}
                    />
                ))}
            </div>
        </div>
    );
};

export default NotificationsList;
