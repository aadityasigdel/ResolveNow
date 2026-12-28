const colors = [
    "bg-danger",
    "bg-warning",
    "bg-warning",
    "bg-info",
    "bg-moss",
];
const texts = ["Very Weak", "Weak", "Fair", "Good", "Strong"];

const PasswordStrengthMeter = ({ score }) => {
    const getColor = (i) => (i <= score ? colors[score - 1] : "bg-surface-dim");
    const getText = () => (score > 0 ? texts[score - 1] : "");

    return (
        <div className="space-y-1">
            <div className="flex gap-1 mb-1">
                {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className={`h-2 flex-1 rounded-full transition-colors ${getColor(i)}`} />
                ))}
            </div>
            <p className="font-ui text-ink-soft text-sm">{getText()}</p>
        </div>
    );
};

export default PasswordStrengthMeter;
