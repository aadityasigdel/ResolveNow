import { Camera, X } from "lucide-react";

export default function AvatarUpload({ avatarPreview, onFileChange, onClearAvatar }) {
    return (
        <div className="flex items-center gap-6 mb-8 pb-8 border-b border-white/10">
            <div className="relative group">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 p-1">
                    <div className="w-full h-full rounded-full bg-[#1B1C4A] overflow-hidden">
                        {avatarPreview ? (
                            <img
                                src={avatarPreview}
                                alt="Avatar Preview"
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <img
                                src="/default-avatar.png"
                                alt="Default Avatar"
                                className="w-full h-full object-cover"
                            />
                        )}
                    </div>
                </div>

                <div className="absolute -bottom-2 -right-2 flex gap-1">
                    <label className="p-2 bg-blue-600 hover:bg-blue-700 rounded-full cursor-pointer shadow-lg">
                        <Camera className="h-4 w-4 text-white" />
                        <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={onFileChange}
                        />
                    </label>

                    {avatarPreview && (
                        <button
                            type="button"
                            onClick={onClearAvatar}
                            className="p-2 bg-red-600 hover:bg-red-700 rounded-full shadow-lg"
                        >
                            <X className="h-4 w-4 text-white" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
