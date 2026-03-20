/**
 * A tiny utility function to convert rigid timestamps into dynamic "Time Ago" format.
 * Avoids the massive bundle size of Moment.js or date-fns.
 * 
 * @param {string | Date} date - The ISO string or Date object to parse
 * @returns {string} The relative time string (e.g. "5 minutes ago")
 */
export function timeAgo(date) {
    if (!date) return "Unknown time";

    const seconds = Math.floor((new Date() - new Date(date)) / 1000);

    // If it's literally within the last minute just say Just now
    if (seconds < 60) {
        return "Just now";
    }

    let interval = seconds / 31536000;
    if (interval > 1) {
        return Math.floor(interval) + (Math.floor(interval) === 1 ? " year ago" : " years ago");
    }
    
    interval = seconds / 2592000;
    if (interval > 1) {
        return Math.floor(interval) + (Math.floor(interval) === 1 ? " month ago" : " months ago");
    }
    
    interval = seconds / 86400;
    if (interval > 1) {
        return Math.floor(interval) + (Math.floor(interval) === 1 ? " day ago" : " days ago");
    }
    
    interval = seconds / 3600;
    if (interval > 1) {
        return Math.floor(interval) + (Math.floor(interval) === 1 ? " hour ago" : " hours ago");
    }
    
    interval = seconds / 60;
    if (interval >= 1) {
        return Math.floor(interval) + (Math.floor(interval) === 1 ? " minute ago" : " minutes ago");
    }

    return "Just now";
}
