// src/redux/slices/authSlice.js
import { createSlice } from "@reduxjs/toolkit";

// Initial state
const tokenFromStorage = localStorage.getItem("token");

const initialState = {
    token: tokenFromStorage || null,
    isAuthenticated: !!tokenFromStorage,
    loading: false,
    error: null,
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
            state.token = action.payload;
            state.isAuthenticated = true;
            state.error = null;
            localStorage.setItem("token", action.payload); // persist token
        },
        loginFailure: (state, action) => {
            state.loading = false;
            state.error = action.payload;
            state.token = null;
            state.isAuthenticated = false;
        },
        logout: (state) => {
            state.token = null;
            state.isAuthenticated = false;
            state.loading = false;
            state.error = null;
            localStorage.removeItem("token");
        },
    },
});

export const { loginStart, loginSuccess, loginFailure, logout } = authSlice.actions;

export default authSlice.reducer;
