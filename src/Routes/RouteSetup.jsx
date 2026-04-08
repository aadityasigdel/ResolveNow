import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";

import AdminProtection from "./AdminProtection";
import AuthRoutes from "./AuthRoutes";
import OrganizationProtection from "./OrganizationProtection";

const AdminDashboard = lazy(() => import("../pages/admin/AdminDash"));
const AdminSettings = lazy(() => import("../pages/admin/AdminSettings"));
const Analytics = lazy(() => import("../pages/admin/Analytics"));
const ComplaintDetails = lazy(() => import("../pages/admin/ComplaintDetails"));
const ComplaintManagement = lazy(
    () => import("../pages/admin/ComplaintManagement"),
);
const EditComplaint = lazy(() => import("../pages/admin/EditComplaints"));
const EditUserAdmin = lazy(() => import("../pages/admin/EditUser"));
const UserDetails = lazy(() => import("../pages/admin/UserDetails"));
const UserManagement = lazy(() => import("../pages/admin/UserManagement"));
const AdminLogs = lazy(() => import("../pages/admin/AdminLogs"));

const Chat = lazy(() => import("../pages/Individuals/Chat"));
const ComplaintSubmit = lazy(
    () => import("../pages/Individuals/ComplaintSubmit"),
);
const EditUser = lazy(() => import("../pages/Individuals/EditUser"));
const Friends = lazy(() => import("../pages/Individuals/Friend"));
const HomePage = lazy(() => import("../pages/Individuals/HomePage"));
const Map = lazy(() => import("../pages/Individuals/Map"));
const Notification = lazy(() => import("../pages/Individuals/Notification"));
const Profile = lazy(() => import("../pages/Individuals/Profile"));
const Trending = lazy(() => import("../pages/Individuals/Trending"));
const Announcement = lazy(() => import("../pages/Individuals/Announcement"));
const ViewProfile = lazy(() => import("../pages/Individuals/ViewProfile"));
const Support = lazy(() => import("../pages/Individuals/Support"));

const OrganizationDashboard = lazy(
    () => import("../pages/Organization/OrganizationDashboard"),
);
const OrgChat = lazy(() => import("../pages/Organization/OrgChat"));
const OrgComplaintManagement = lazy(
    () => import("../pages/Organization/OrgComplaintManagement"),
);
const OrgProfile = lazy(() => import("../pages/Organization/OrgProfile"));
const OrgComplaintDetails = lazy(
    () => import("../pages/Organization/OrgComplaintDetails"),
);

const Forgotpassword = lazy(
    () => import("../pages/Public/ForogotPassword/Forgotpassword"),
);
const LandingPage = lazy(
    () => import("../pages/Public/Landingpage/LandingPage"),
);
const LoginPage = lazy(() => import("../pages/Public/Login/Login"));
const RegisterPage = lazy(() => import("../pages/Public/Register/Register"));
const ResetPasswordPage = lazy(
    () => import("../pages/Public/ResetPassword/ResetPasswordPage"),
);
const TermsOfService = lazy(
    () => import("../pages/Public/TermsOfService/TermsOfService"),
);
const PrivacyPolicy = lazy(
    () => import("../pages/Public/PrivacyPolicy/PrivacyPolicy"),
);
const NotFound = lazy(() => import("../pages/Public/NotFound"));

// Loading Fallback Component
const PageSuspenseFallback = () => (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
);

export default function RouteSetup() {
    return (
        <Suspense fallback={<PageSuspenseFallback />}>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/" element={<LandingPage />} />
                <Route path="/forgotpassword" element={<Forgotpassword />} />
                <Route path="/resetpassword" element={<ResetPasswordPage />} />
                <Route path="/termsservice" element={<TermsOfService />} />
                <Route path="/privacypolicy" element={<PrivacyPolicy />} />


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
                    <Route path="/support" element={<Support />} />
                    <Route path="/user/:userId" element={<ViewProfile />} />
                </Route>


                <Route element={<AdminProtection />}>
                    <Route
                        path="/admin/dashboard"
                        element={<AdminDashboard />}
                    />
                    <Route path="/admin/setting" element={<AdminSettings />} />
                    <Route path="/admin/user" element={<UserManagement />} />
                    <Route
                        path="/admin/user/:userId"
                        element={<UserDetails />}
                    />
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
                    <Route path="/admin/logs" element={<AdminLogs />} />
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
                    <Route
                        path="/org/complaint"
                        element={<OrgComplaintManagement />}
                    />
                    <Route
                        path="/org/complaint/:complaintId"
                        element={<OrgComplaintDetails />}
                    />
                    <Route path="/org/profile" element={<OrgProfile />} />
                    <Route path="/org/chat/" element={<OrgChat />} />
                </Route>

          
                <Route path="*" element={<NotFound />} />
            </Routes>
        </Suspense>
    );
}
