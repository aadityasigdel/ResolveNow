import { FaEye, FaEyeSlash } from "react-icons/fa";

const ResetPasswordInput = ({ label, name, value, show, toggle, onChange }) => (
    <div>
        <label className="font-ui text-ink text-sm font-medium mb-2 block">
            {label}
        </label>
        <div className="relative">
            <input
                type={show ? "text" : "password"}
                name={name}
                value={value}
                onChange={onChange}
                required
                className="w-full min-h-11 py-2 px-4 font-ui bg-surface text-ink border border-line rounded-xl placeholder:text-ink-soft/70 hover:border-rust focus:outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-1 focus-visible:ring-offset-paper focus:border-action transition-colors"
                placeholder={`Enter ${label.toLowerCase()}`}
            />
            <button
                type="button"
                onClick={toggle}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-soft hover:text-rust transition-colors"
            >
                {show ? <FaEyeSlash /> : <FaEye />}
            </button>
        </div>
    </div>
);

export default ResetPasswordInput;
