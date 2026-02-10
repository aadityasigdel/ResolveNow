import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { Provider } from "react-redux";
import { LoadScript } from "@react-google-maps/api";
import App from "./App";
import { store } from "./Store/Store";

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <Provider store={store}>
            <LoadScript googleMapsApiKey={import.meta.env.VITE_GOOGLE_MAPS_KEY}>
                <App />
            </LoadScript>
        </Provider>
    </StrictMode>
);
