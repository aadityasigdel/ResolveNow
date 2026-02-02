import React from "react";
import { FcGoogle } from "react-icons/fc";

const SocialLogin = () => {
    return (
        <button className="w-full py-3 px-6 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-gray-300 font-medium flex items-center justify-center gap-3 transition-all duration-300">
            <FcGoogle className="text-xl" />
            <span>Google</span>
        </button>
    );
};

export default SocialLogin;
