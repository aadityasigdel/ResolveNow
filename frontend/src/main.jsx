import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { Provider } from "react-redux";
import { LoadScript } from "@react-google-maps/api";
import { GoogleOAuthProvider } from "@react-oauth/google";
import App from "./App";
import { store } from "./app/store/Store";

const isBrowserTestMode =
    import.meta.env.VITE_BVI_TEST_MODE === "true";

const application = (
    <Provider store={store}>
        {isBrowserTestMode ? (
            <App />
        ) : (
            <LoadScript googleMapsApiKey={import.meta.env.VITE_GOOGLE_MAPS_KEY}>
                <App />
            </LoadScript>
        )}
    </Provider>
);

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
            {application}
        </GoogleOAuthProvider>
    </StrictMode>
);
