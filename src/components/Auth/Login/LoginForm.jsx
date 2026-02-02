import { FaEnvelope, FaLock } from "react-icons/fa";
import Button from "../../UI/Button";
import Checkbox from "../../UI/Checkbox";
import Divider from "../../UI/Divider";
import InputField from "../../UI/InputField";
import AuthHeader from "./AuthHeader";
import SocialLogin from "./SocialLogin";


const LoginForm = () => {
    const handleSubmit = (e) => {
        e.preventDefault();
    };

    return (
        <div className="w-full max-w-md ">
            <AuthHeader
                title="Welcome Back"
                subtitle="Enter Your Correct credentials to access"
            />

            <form onSubmit={handleSubmit}>
                <InputField
                    label="Email"
                    type="email"
                    placeholder="Enter your email"
                    icon={<FaEnvelope />}
                    required
                />

                <InputField
                    label="Password"
                    type="password"
                    placeholder="Enter your password"
                    icon={<FaLock />}
                    required
                />

                <div className="flex items-center justify-between mb-6">
                    <Checkbox label="Remember" />
                    <a
                        href="#"
                        className="text-sm text-blue-400 hover:text-blue-300"
                    >
                        Forgot Password?
                    </a>
                </div>

                <Button type="submit" variant="primary" fullWidth>
                    Sign In
                </Button>

                <Divider />

                <SocialLogin />

                <div className="mt-6 text-center">
                    <p className="text-gray-400">
                        Don't have an account?{" "}
                        <a
                            href="/signup"
                            className="text-blue-400 hover:text-blue-300 font-medium"
                        >
                            SignUp
                        </a>
                    </p>
                </div>
            </form>
        </div>
    );
};

export default LoginForm;
