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
                        key={notification.id ? `notif-${notification.id}` : `notif-idx-${index}`}
                        title={notification.title}
                        description={notification.description}
                        userName={notification.userName}
                        time={notification.time}
                        type={notification.type}
                        gradientFrom={notification.gradientFrom}
                        gradientTo={notification.gradientTo}
                        onDismiss={showDismiss ? notification.onDismiss : null}
                    />
                ))}
            </div>

            {notifications.length > maxItems && (
                <div className="text-center pt-4">
                    <button className="text-sm text-blue-400 hover:text-blue-300 transition-colors">
                        View all ({notifications.length})
                    </button>
                </div>
            )}
        </div>
    );
};

export default NotificationsList;
