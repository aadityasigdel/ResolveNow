import { GoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { loginSuccess } from "../../../../Store/AuthSlice"; // Adjusted path to global Store

const SocialLogin = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleSuccess = async (credentialResponse) => {
        try {
            const { credential } = credentialResponse;
            
            // Send the ID token to our backend
            const response = await axios.post(import.meta.env.VITE_API_BASE_URL + "/auth/google", {
                token: credential
            });

            if (response.data.success) {
                const { token, user } = response.data;
                dispatch(loginSuccess({ token, user }));
                
                // Redirect based on role
                if (user.role === "admin") {
                    navigate("/admin/dashboard");
                } else {
                    navigate("/HomePage");
                }
            }
        } catch (err) {
            console.error("Google Login Backend Error:", err.response?.data || err.message);
        }
    };

    return (
        <div className="flex justify-center w-full mt-4">
            <GoogleLogin
                onSuccess={handleSuccess}
                onError={() => console.log("Login Failed")}
                useOneTap
                theme="filled_blue"
                shape="pill"
                width="100%"
            />
        </div>
    );
};

export default SocialLogin;
