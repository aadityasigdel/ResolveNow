import { Toaster } from "react-hot-toast";
import { BrowserRouter } from "react-router-dom";
import "./App.css";
import RouteSetup from "./app/router/RouteSetup";

function App() {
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
