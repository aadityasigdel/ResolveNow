import Button from "../../../../../../shared/ui/Button";
import EditUserField from "./EditUserField";

export default function EditUserForm({ role, form, onChange, onSubmit, saving, error, onCancel }) {
    return (
        <form onSubmit={onSubmit} className="space-y-6">
            <div className="panel panel-body">
                <h2 className="section-title pb-2 divider-b">Edit Profile</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <EditUserField label="Full Name" name="name" value={form.name} onChange={onChange} />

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
                        className="md:col-span-2"
                    />

                    {role === "user" && (
                        <EditUserField
                            label="Bio"
                            name="bio"
                            value={form.bio}
                            onChange={onChange}
                            textarea
                            className="md:col-span-2"
                            rows={3}
                        />
                    )}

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
                                className="md:col-span-2"
                                rows={4}
                            />
                        </>
                    )}
                </div>

                {error && (
                    <div className="alert-danger mt-4 p-3 text-sm" role="alert">
                        {error}
                    </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3 pt-6 mt-4 border-t border-border">
                    <Button type="submit" isLoading={saving}>
                        {saving ? "Saving..." : "Update User"}
                    </Button>
                    <Button variant="secondary" onClick={onCancel}>
                        Cancel
                    </Button>
                </div>
            </div>
        </form>
    );
}
