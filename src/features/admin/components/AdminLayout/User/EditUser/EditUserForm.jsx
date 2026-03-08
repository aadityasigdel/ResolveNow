import EditUserField from "./EditUserField";

export default function EditUserForm({
    role,
    form,
    onChange,
    onSubmit,
    saving,
    error,
    onCancel,
}) {
    return (
        <form onSubmit={onSubmit} className="space-y-6">
            <div className="bg-[#1B1C4A]/80 backdrop-blur-sm border border-white/10 rounded-xl p-6 shadow-lg shadow-[#1B1C4A]/20">
                
                <h2 className="text-xl font-semibold text-white mb-6 pb-2 border-b border-white/10">
                    Edit Profile
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                    {/* Common fields */}
                    <EditUserField
                        label="Full Name"
                        name="name"
                        value={form.name}
                        onChange={onChange}
                    />

                    <EditUserField
                        label="Contact Number"
                        name="contact_number"
                        value={form.contact_number}
                        onChange={onChange}
                    />

                    <EditUserField
                        label="Address"
                        name="address"
                        value={form.address}
                        onChange={onChange}
                        className="col-span-2"
                    />

                    <EditUserField
                        label="Avatar URL"
                        name="avatar"
                        value={form.avatar}
                        onChange={onChange}
                        className="col-span-2"
                    />

                    {/* USER ONLY */}
                    {role === "user" && (
                        <EditUserField
                            label="Bio"
                            name="bio"
                            value={form.bio}
                            onChange={onChange}
                            textarea
                            className="col-span-2"
                            rows="3"
                        />
                    )}

                    {/* ORGANIZATION ONLY */}
                    {role === "organization" && (
                        <>
                            <EditUserField
                                label="Organization Type"
                                name="org_type"
                                value={form.org_type}
                                onChange={onChange}
                            />

                            <EditUserField
                                label="Organization Description"
                                name="org_description"
                                value={form.org_description}
                                onChange={onChange}
                                textarea
                                className="col-span-2"
                                rows="4"
                            />
                        </>
                    )}
                </div>

                {error && (
                    <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                        <p className="text-red-400 text-sm">{error}</p>
                    </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3 pt-6 mt-4 border-t border-white/10">
                    <button
                        type="submit"
                        disabled={saving}
                        className="px-6 py-2.5 bg-[#1B1C4A] hover:bg-[#25267a] text-white rounded-lg disabled:opacity-50"
                    >
                        {saving ? "Saving..." : "Update User"}
                    </button>

                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-6 py-2.5 bg-[#1B1C4A]/50 hover:bg-[#1B1C4A]/70 text-white rounded-lg"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </form>
    );
}
