import { useEffect } from "react";
import { Toaster } from "react-hot-toast";
import { useDispatch } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import "./App.css";
import RouteSetup from "./app/router/RouteSetup";
import { loginSuccess } from "./app/store/AuthSlice";
import { initTheme } from "./utils/theme";

function App() {
    const dispatch = useDispatch();

    useEffect(() => {
        initTheme();
    }, []);

    useEffect(() => {
        const token =
            localStorage.getItem("token") || sessionStorage.getItem("token");

        const user =
            localStorage.getItem("user") || sessionStorage.getItem("user");

        if (token && user) {
            try {
                dispatch(
                    loginSuccess({
                        token,
                        user: JSON.parse(user),
                        rememberMe: true,
                    }),
                );
            } catch (e) {
                console.error("Failed to restore auth state");
            }
        }
    }, [dispatch]);

    return (
        <>
            <Toaster position="top-center" reverseOrder={false} />
            <BrowserRouter>
                <RouteSetup />
            </BrowserRouter>
        </>
    );
}

export default App;
