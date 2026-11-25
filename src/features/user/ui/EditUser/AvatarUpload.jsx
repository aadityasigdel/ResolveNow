import { Camera, X } from "lucide-react";

export default function AvatarUpload({ avatarPreview, onFileChange, onClearAvatar }) {
    return (
        <div className="flex items-center gap-6 mb-8 pb-8 divider-b">
            <div className="relative group">
                <div className="w-24 h-24 rounded-full bg-accent p-1">
                    <div className="w-full h-full rounded-full bg-raised overflow-hidden">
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
                    <label className="p-2 bg-action hover:bg-action-hover text-paper rounded-full cursor-pointer shadow-lg">
                        <Camera className="h-4 w-4" />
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
                            className="p-2 bg-danger hover:bg-danger-hover text-paper rounded-full shadow-lg cursor-pointer"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
