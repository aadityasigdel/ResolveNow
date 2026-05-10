import { createSlice } from "@reduxjs/toolkit";

const readStoredAuth = () => {
    const localToken = localStorage.getItem("token");
    const sessionToken = sessionStorage.getItem("token");
    const token = localToken || sessionToken;

    const rawUser = localStorage.getItem("user") || sessionStorage.getItem("user");
    let user = null;

    try {
        if (rawUser && rawUser !== "undefined") {
            user = JSON.parse(rawUser);
        }
    } catch (err) {
        user = null;
    }

    return { token, user };
};

const clearStoredAuth = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
};

const { token: tokenFromStorage, user: userFromStorage } = readStoredAuth();

const initialState = {
    token: tokenFromStorage || null,
    user: userFromStorage || null,
    isAuthenticated: !!tokenFromStorage && !!userFromStorage,
    loading: false,
    error: null,
    rememberMe: !!localStorage.getItem("token"),
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        loginStart: (state) => {
            state.loading = true;
            state.error = null;
        },
        loginSuccess: (state, action) => {
            state.loading = false;
            state.token = action.payload.token;
            state.user = action.payload.user;
            state.isAuthenticated = !!action.payload.token && !!action.payload.user;
            state.error = null;

            const shouldRemember = action.payload.rememberMe !== false;
            state.rememberMe = shouldRemember;

            clearStoredAuth();

            if (shouldRemember) {
                localStorage.setItem("token", action.payload.token);
                localStorage.setItem("user", JSON.stringify(action.payload.user));
            } else {
                sessionStorage.setItem("token", action.payload.token);
                sessionStorage.setItem("user", JSON.stringify(action.payload.user));
            }
        },
        loginFailure: (state, action) => {
            state.loading = false;
            state.error = action.payload;
            state.token = null;
            state.user = null;
            state.isAuthenticated = false;
            clearStoredAuth();
        },
        logout: (state) => {
            state.token = null;
            state.user = null;
            state.isAuthenticated = false;
            state.loading = false;
            state.error = null;
            clearStoredAuth();
        },
    },
});

export const { loginStart, loginSuccess, loginFailure, logout } = authSlice.actions;

export default authSlice.reducer;
