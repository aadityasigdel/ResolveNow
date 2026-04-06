import { GoogleLogin } from "@react-oauth/google";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { loginSuccess } from "../../../../Store/AuthSlice";
import usePostData from "../../../../hooks/PostData.js";

const SocialLogin = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { postData, result, responseError } = usePostData();

    const handleSuccess = async (credentialResponse) => {
        const { credential } = credentialResponse;
        
        // Send the ID token to our backend
        await postData(
            import.meta.env.VITE_API_BASE_URL + "/auth/google",
            { token: credential }
        );
    };

    useEffect(() => {
        if (result?.success) {
            const { token, user } = result;
            dispatch(loginSuccess({ token, user }));
            
            // Redirect based on role
            if (user.role === "admin") {
                navigate("/admin/dashboard");
            } else {
                navigate("/HomePage");
            }
        } else if (responseError) {
            console.error("Google Login Backend Error:", responseError);
        }
    }, [result, responseError, dispatch, navigate]);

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
