import { Route, Routes } from "react-router-dom";
import LandingPage from "../pages/Public/Ladingpage/LandingPage";
import LoginPage from "../pages/Public/Login/Login";
import RegisterPage from "../pages/Public/Register/Register";
import AuthRoutes from "./AuTHRoutes";
import HomePage from "../pages/HomePage";

export default function RouteSetup() {
    return (
        <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route element={<AuthRoutes />}>
                <Route path="/home" element={<HomePage />} />
            </Route>
        </Routes>
    );
}
