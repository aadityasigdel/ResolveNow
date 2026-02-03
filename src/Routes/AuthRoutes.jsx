import React from "react";
import { Navigate, Outlet } from "react-router-dom";

export default function AuthRoutes() {
    const token = localStorage.getItem("token");

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}
