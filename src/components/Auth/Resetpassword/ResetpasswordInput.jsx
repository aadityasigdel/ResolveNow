import { FaEye, FaEyeSlash } from "react-icons/fa";

const ResetPasswordInput = ({ label, name, value, show, toggle, onChange }) => (
    <div>
        <label className="text-white text-sm font-medium mb-2 block">
            {label}
        </label>
        <div className="relative">
            <input
                type={show ? "text" : "password"}
                name={name}
                value={value}
                onChange={onChange}
                required
                className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
                placeholder={`Enter ${label.toLowerCase()}`}
            />
            <button
                type="button"
                onClick={toggle}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
            >
                {show ? <FaEyeSlash /> : <FaEye />}
            </button>
        </div>
    </div>
);

export default ResetPasswordInput;
