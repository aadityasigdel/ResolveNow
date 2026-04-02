import { Save } from "lucide-react";
import InputField from "../../../../components/ui/InputField";
import Button from "../../../../components/ui/Button";

export default function GeneralInfoForm({ 
    formData, 
    handleChange, 
    handleSubmit, 
    loading, 
    userRole 
}) {
    return (
        <form onSubmit={handleSubmit} className="p-8">
            {/* Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputField
                    label="Full Name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                />

                <InputField
                    label="Contact Number"
                    name="contactNumber"
                    value={formData.contactNumber}
                    onChange={handleChange}
                />

                <InputField
                    label="Address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                />
            </div>

            {userRole === "user" && (
                <div className="mt-6">
                    <label className="block text-gray-300 text-sm mb-2">
                        Bio
                    </label>
                    <textarea
                        name="bio"
                        value={formData.bio}
                        onChange={handleChange}
                        rows={4}
                        className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white"
                    />
                </div>
            )}

            {userRole === "organization" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                    <InputField
                        label="Organization Type"
                        name="orgType"
                        value={formData.orgType}
                        onChange={handleChange}
                    />
                    <div className="md:col-span-2">
                        <label className="block text-gray-300 text-sm mb-2">
                            Organization Description
                        </label>
                        <textarea
                            name="orgDescription"
                            value={formData.orgDescription}
                            onChange={handleChange}
                            rows={4}
                            className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white"
                        />
                    </div>
                </div>
            )}

            <div className="pt-8 mt-8 border-t border-white/10">
                <Button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2"
                >
                    {loading ? (
                        "Updating..."
                    ) : (
                        <>
                            <Save className="h-4 w-4" />
                            Update Profile
                        </>
                    )}
                </Button>
            </div>
        </form>
    );
}
