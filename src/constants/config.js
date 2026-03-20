export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL + "/api";
export const AUTH_BASE_URL = import.meta.env.VITE_API_BASE_URL + "/auth";

export const USER_ROLES = {
    INDIVIDUAL: "individual",
    ORGANIZATION: "organization",
    ADMIN: "admin",
};

export const ROUTES = {
    HOME: "/",
    LOGIN: "/Login",
    SIGNUP: "/Signup",
    DASHBOARD: "/IndividualHome",
    CHAT: "/IndividualChat",
    COMPLAINTS: "/ComplaintManagement",
    PROFILE: "/Profile",
};
