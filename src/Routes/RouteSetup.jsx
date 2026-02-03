import { Route, Routes } from "react-router-dom";
import HomePage from "../pages/Individuals/HomePage";
import LandingPage from "../pages/Public/Ladingpage/LandingPage";
import LoginPage from "../pages/Public/Login/Login";
import RegisterPage from "../pages/Public/Register/Register";
import AuthRoutes from "./AuTHRoutes";

export default function RouteSetup() {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/" element={<LandingPage />} />

            <Route element={<AuthRoutes />}>
                <Route path="/home" element={<HomePage />} />
            </Route>
        </Routes>
    );
}
