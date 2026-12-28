export const DEFAULT_AVATAR = "/default-avatar.png";

/**
 * Turns an avatar value from the API (raw base64, data URI or empty)
 * into something usable as an <img src>.
 */
export const resolveAvatar = (avatar) => {
    if (!avatar) return DEFAULT_AVATAR;
    return avatar.startsWith("data:") ? avatar : `data:image/png;base64,${avatar}`;
};
