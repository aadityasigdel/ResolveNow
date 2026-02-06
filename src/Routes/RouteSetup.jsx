import { Route, Routes } from "react-router-dom";
import HomePage from "../pages/Individuals/HomePage";
import LandingPage from "../pages/Public/Ladingpage/LandingPage";
import LoginPage from "../pages/Public/Login/Login";
import RegisterPage from "../pages/Public/Register/Register";
import AuthRoutes from "./AuTHRoutes";
import Notification from "../pages/Individuals/Notification";
import Trending from "../pages/Individuals/Trending";
import Map from "../pages/Individuals/Map";
import Profile from "../pages/Individuals/Profile";
import ComplaintSubmit from "../pages/Individuals/ComplaintSubmit";
import Friends from "../pages/Individuals/Friend";
import EditUser from "../pages/Individuals/EditUser"

export default function RouteSetup() {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/" element={<LandingPage />} />

            <Route element={<AuthRoutes />}>
                <Route path="/notify" element={<Notification />} />
                <Route path="/home" element={<HomePage />} />
                <Route path="/trending" element={<Trending />} />
                <Route path="/map" element={<Map />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/Submit" element={<ComplaintSubmit />} />
                <Route path="/friend" element={<Friends />} />
                <Route path="/EditUser" element={<EditUser />} />
            </Route>
        </Routes>
    );
}
