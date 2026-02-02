import { BrowserRouter } from "react-router-dom";
import "./App.css";
import RouteSetup from "./Routes/RouteSetup";

function App() {
    return (
        <>
            <BrowserRouter>
                <RouteSetup />
            </BrowserRouter>
        </>
    );
}

export default App;
