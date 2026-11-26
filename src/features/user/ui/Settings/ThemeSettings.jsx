import { Check, Palette, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import {
    applyTheme,
    DEFAULT_CUSTOM_THEME,
    getSavedCustomTheme,
    getSavedTheme,
    THEME_PRESETS,
} from "../../../../utils/theme";

const COLOR_FIELDS = [
    { key: "app", label: "Page Background" },
    { key: "surface", label: "Card Surface" },
    { key: "text", label: "Primary Text" },
    { key: "accent", label: "Accent & Buttons" },
    { key: "border", label: "Borders & Dividers" },
];

export default function ThemeSettings() {
    const [selectedTheme, setSelectedTheme] = useState(() => getSavedTheme());
    const [customColors, setCustomColors] = useState(() =>
        getSavedCustomTheme(),
    );

    useEffect(() => {
        applyTheme(selectedTheme, customColors);
    }, [selectedTheme, customColors]);

    const handleSelectPreset = (themeId) => {
        setSelectedTheme(themeId);
        const preset = THEME_PRESETS.find((t) => t.id === themeId);
        toast.success(`Theme switched to ${preset?.name || themeId}`);
    };

    const handleColorChange = (key, value) => {
        setSelectedTheme("custom");
        setCustomColors((prev) => ({
            ...prev,
            [key]: value,
        }));
    };

    const handleResetCustom = () => {
        setCustomColors(DEFAULT_CUSTOM_THEME);
        setSelectedTheme("custom");
        toast.success("Custom theme reset to defaults");
    };

    return (
        <div className="panel mb-8">
            <div className="px-8 pt-8 pb-6 divider-b flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="title-icon p-2.5 rounded-xl">
                        <Palette className="h-5 w-5" />
                    </div>
                    <div>
                        <h2 className="section-title text-xl mb-0">
                            Appearance & Theme
                        </h2>
                        <p className="text-secondary text-sm mt-1">
                            Choose a preset theme or customize your own palette
                        </p>
                    </div>
                </div>
            </div>

            <div className="p-8 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {THEME_PRESETS.map((preset) => {
                        const isActive = selectedTheme === preset.id;
                        const preview =
                            preset.id === "custom"
                                ? customColors
                                : preset.preview;

                        return (
                            <button
                                key={preset.id}
                                type="button"
                                onClick={() => handleSelectPreset(preset.id)}
                                className={`text-left p-4 rounded-xl border transition-all duration-150 cursor-pointer active:scale-[0.98] ${
                                    isActive
                                        ? "bg-selection border-border-focus"
                                        : "bg-control border-border hover:border-border-hover"
                                }`}
                            >
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-1.5">
                                        <span
                                            className="w-5 h-5 rounded-full border border-border"
                                            style={{ backgroundColor: preview.app }}
                                        />
                                        <span
                                            className="w-5 h-5 rounded-full border border-border"
                                            style={{ backgroundColor: preview.surface }}
                                        />
                                        <span
                                            className="w-5 h-5 rounded-full border border-border"
                                            style={{ backgroundColor: preview.accent }}
                                        />
                                        <span
                                            className="w-5 h-5 rounded-full border border-border"
                                            style={{ backgroundColor: preview.text }}
                                        />
                                    </div>

                                    {isActive && (
                                        <span className="w-5 h-5 rounded-full bg-accent text-paper flex items-center justify-center">
                                            <Check className="h-3 w-3" />
                                        </span>
                                    )}
                                </div>

                                <p className="font-medium text-primary text-sm">
                                    {preset.name}
                                </p>
                                <p className="meta-text mt-0.5">
                                    {preset.description}
                                </p>
                            </button>
                        );
                    })}
                </div>

                {selectedTheme === "custom" && (
                    <div className="inset-box p-6 rounded-xl space-y-5">
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <h3 className="font-display font-semibold text-base text-primary">
                                    Custom Theme Palette
                                </h3>
                                <p className="meta-text mt-0.5">
                                    Changes apply live across all pages
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={handleResetCustom}
                                className="btn btn-secondary py-2 px-3 text-xs"
                            >
                                <RotateCcw className="h-3.5 w-3.5" />
                                Reset
                            </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {COLOR_FIELDS.map(({ key, label }) => (
                                <div key={key} className="space-y-1.5">
                                    <label className="form-label text-xs mb-0">
                                        {label}
                                    </label>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="color"
                                            value={customColors[key]}
                                            onChange={(e) =>
                                                handleColorChange(
                                                    key,
                                                    e.target.value,
                                                )
                                            }
                                            className="w-11 h-11 rounded-lg border border-border bg-control p-1 cursor-pointer shrink-0"
                                            aria-label={`${label} color picker`}
                                        />
                                        <input
                                            type="text"
                                            value={customColors[key]}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                if (/^#[0-9a-fA-F]{0,6}$/.test(val)) {
                                                    handleColorChange(key, val);
                                                }
                                            }}
                                            className="form-control font-mono text-xs py-2"
                                            maxLength={7}
                                            aria-label={`${label} hex value`}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
