import { Route, Routes } from "react-router-dom";
import AdminDashboard from "../pages/admin/AdminDash";
import AdminSettings from "../pages/admin/AdminSettings";
import Analytics from "../pages/admin/Analytics";
import ComplaintDetails from "../pages/admin/ComplaintDetails";
import ComplaintManagement from "../pages/admin/ComplaintManagement";
import EditComplaint from "../pages/admin/EditComplaints";
import EditUserAdmin from "../pages/admin/EditUser";
import UserDetails from "../pages/admin/UserDetails";
import UserManagement from "../pages/admin/UserManagement";
import Chat from "../pages/Individuals/Chat";
import ComplaintSubmit from "../pages/Individuals/ComplaintSubmit";
import EditUser from "../pages/Individuals/EditUser";
import Friends from "../pages/Individuals/Friend";
import HomePage from "../pages/Individuals/HomePage";
import Map from "../pages/Individuals/Map";
import Notification from "../pages/Individuals/Notification";
import Profile from "../pages/Individuals/Profile";
import Trending from "../pages/Individuals/Trending";
import OrganizationDashboard from "../pages/Organization/OrganizationDashboard";
import OrgChat from "../pages/Organization/OrgChat";
import OrgComplaintManagement from "../pages/Organization/OrgComplaintManagement";
import OrgProfile from "../pages/Organization/OrgProfile";
import Forgotpassword from "../pages/Public/ForogotPassword/Forgotpassword";
import LandingPage from "../pages/Public/Landingpage/LandingPage";
import LoginPage from "../pages/Public/Login/Login";
import RegisterPage from "../pages/Public/Register/Register";
import ResetPasswordPage from "../pages/Public/ResetPassword/ResetPasswordPage";
import AdminProtection from "./AdminProtection";
import AuthRoutes from "./AuTHRoutes";
import OrganizationProtection from "./OrganizationProtection";
import Announcement from "../pages/Individuals/Announcement";
import OrgComplaintDetails from "../pages/Organization/OrgComplaintDetails";
import ViewProfile from "../pages/Individuals/ViewProfile";
export default function RouteSetup() {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/" element={<LandingPage />} />
            <Route path="/forgotpassword" element={<Forgotpassword />} />
            <Route path="/resetpassword" element={<ResetPasswordPage />} />

            <Route element={<AuthRoutes />}>
                <Route path="/notification" element={<Notification />} />
                <Route path="/Home" element={<HomePage />} />
                <Route path="/Trending" element={<Trending />} />
                <Route path="/map" element={<Map />} />
                <Route path="/Profile" element={<Profile />} />
                <Route path="/Submit" element={<ComplaintSubmit />} />
                <Route path="/Friend" element={<Friends />} />
                <Route path="/EditUser" element={<EditUser />} />
                <Route path="/chat" element={<Chat />} />
                <Route path="/Announcement" element={<Announcement />} />
                <Route path="/user/:userId" element={<ViewProfile />} />
            </Route>

            <Route element={<AdminProtection />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/setting" element={<AdminSettings />} />
                <Route path="/admin/user" element={<UserManagement />} />
                <Route path="/admin/user/:userId" element={<UserDetails />} />
                <Route path="/admin/analytics" element={<Analytics />} />
                <Route
                    path="/admin/:role/user/edit/:userId"
                    element={<EditUserAdmin />}
                />

                <Route
                    path="/admin/complaint"
                    element={<ComplaintManagement />}
                />
                <Route
                    path="/admin/complaint/:complaintId"
                    element={<ComplaintDetails />}
                />
            </Route>

            <Route
                path="/admin/complaints/edit/:complaintId"
                element={<EditComplaint />}
            />
            <Route element={<OrganizationProtection />}>
                <Route
                    path="/org/dashboard"
                    element={<OrganizationDashboard />}
                />
            </Route>
            <Route element={<OrganizationProtection />}>
                <Route
                    path="/org/complaint"
                    element={<OrgComplaintManagement />}
                />
                <Route
                    path="/org/complaint/:complaintId"
                    element={<OrgComplaintDetails />}
                />
            </Route>

            <Route element={<OrganizationProtection />}>
                <Route path="/org/profile" element={<OrgProfile />} />
            </Route>
            <Route element={<OrganizationProtection />}>
                <Route path="/org/chat/" element={<OrgChat />} />
            </Route>
        </Routes>
    );
}
