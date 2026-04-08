import { FaTachometerAlt, FaFileAlt, FaCog } from "react-icons/fa";
import { FaComments } from "react-icons/fa";

const SIDEBAR_MENU = [
    { id: 1, path: "/org/dashboard", icon: FaTachometerAlt, name: "Dashboard" },
    { id: 2, path: "/org/complaint", icon: FaFileAlt, name: "Complaints" },
    { id: 3, path: "/org/profile", icon: FaCog, name: "Settings" },
    { id: 4, path: "/org/chat", icon: FaComments, name: "Chat" },
];

export default SIDEBAR_MENU;