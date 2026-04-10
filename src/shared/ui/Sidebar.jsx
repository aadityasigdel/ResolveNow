import { useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { logout } from "../../app/store/AuthSlice";

const Sidebar = ({ menuItems = [], headerText = "Navigation" }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useDispatch();

    const handleLogout = () => {
        dispatch(logout());
        navigate("/login");
    };

    return (
        <aside className="w-full md:w-64 p-4 md:p-6 flex flex-col gap-4 bg-[#1E1B4B] md:min-h-screen">
            <h2 className="text-xl md:text-2xl text-white font-bold mb-4 md:mb-6">
                {headerText}
            </h2>

            <nav className="flex flex-col gap-2">
                {menuItems.map((item) => {
                    const isActive = location.pathname === item.path;

                    return (
                        <button
                            key={item.id}
                            onClick={() => navigate(item.path)}
                            className={`px-4 py-2 rounded-lg transition-all duration-200 flex items-center ${
                                isActive
                                    ? "bg-gradient-to-r from-[#6D28D9] to-[#0EA5E9] shadow-lg"
                                    : "bg-[#334155] hover:bg-[#6D28D9]/20"
                            }`}
                        >
                            <span className="mr-2">
                                <item.icon className="text-xl text-white" />
                            </span>
                            {item.name}
                        </button>
                    );
                })}
            </nav>

            <button
                onClick={handleLogout}
                className="mt-auto px-4 py-2 bg-red-500 rounded-lg font-semibold shadow-lg hover:opacity-90"
            >
                Logout
            </button>
        </aside>
    );
};

export default Sidebar;
