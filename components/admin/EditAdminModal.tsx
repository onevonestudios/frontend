import { useState, useEffect } from "react";
import { Loader2, User, ShieldCheck, Phone, Calendar, Users } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useUpdateUserMutation, useUpdateProfileMutation, useGetMeQuery, AdminUserListItem, Gender } from "@/lib/redux/features/users/usersApiSlice";
import { toast } from "sonner";
import { format } from "date-fns";

interface EditAdminModalProps {
    user: AdminUserListItem | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function EditAdminModal({ user, open, onOpenChange }: EditAdminModalProps) {
    const { data: currentUser } = useGetMeQuery();
    const [updateUser, { isLoading: isUpdatingUser }] = useUpdateUserMutation();
    const [updateProfile, { isLoading: isUpdatingProfile }] = useUpdateProfileMutation();
    
    const isCurrentUser = currentUser?.id === user?.id;
    const isLoading = isUpdatingUser || isUpdatingProfile;

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        role: "ADMIN" as "USER" | "ADMIN" | "SUPER_ADMIN",
        phone: "",
        dob: "",
        gender: undefined as Gender | undefined,
    });

    useEffect(() => {
        if (user) {
            setFormData({
                firstName: user.firstName || "",
                lastName: user.lastName || "",
                role: (user.role as "USER" | "ADMIN" | "SUPER_ADMIN") || "ADMIN",
                phone: user.phone || "",
                dob: user.dob ? format(new Date(user.dob), "yyyy-MM-dd") : "",
                gender: user.gender as Gender | undefined,
            });
        }
    }, [user]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;

        try {
            if (isCurrentUser) {
                // Update profile info
                await updateProfile({
                    firstName: formData.firstName,
                    lastName: formData.lastName,
                    phone: formData.phone || undefined,
                    dob: formData.dob ? new Date(formData.dob).toISOString() : undefined,
                    gender: formData.gender,
                }).unwrap();
                
                // Note: Role cannot be updated via updateProfile, and users shouldn't update their own role here.
                toast.success("Profile Updated", {
                    description: "Your details have been updated successfully.",
                });
            } else {
                // Update other user (admin action)
                await updateUser({
                    userId: user.id,
                    data: {
                        firstName: formData.firstName,
                        lastName: formData.lastName,
                        role: formData.role,
                    },
                }).unwrap();
                
                toast.success("Admin Updated", {
                    description: "User details have been updated successfully.",
                });
            }
            onOpenChange(false);
        } catch (error: any) {
            toast.error("Update Failed", {
                description: error?.data?.message || "Failed to update user.",
            });
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>{isCurrentUser ? "Edit My Profile" : "Edit Admin Details"}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-6 py-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="edit-firstName">First Name</Label>
                            <div className="relative">
                                <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    id="edit-firstName"
                                    placeholder="John"
                                    className="pl-9"
                                    value={formData.firstName}
                                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                    required
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-lastName">Last Name</Label>
                            <Input
                                id="edit-lastName"
                                placeholder="Doe"
                                value={formData.lastName}
                                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="edit-phone">Phone Number</Label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    id="edit-phone"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    className={`pl-9 ${!isCurrentUser ? "bg-muted/50" : ""}`}
                                    disabled={!isCurrentUser}
                                    readOnly={!isCurrentUser}
                                    placeholder={isCurrentUser ? "+1234567890" : "N/A"}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-dob">Date of Birth</Label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground pointer-events-none" />
                                <Input
                                    id="edit-dob"
                                    type={isCurrentUser ? "date" : "text"}
                                    value={!isCurrentUser && user?.dob ? format(new Date(user.dob), "PPP") : formData.dob}
                                    onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                                    className={`pl-9 ${!isCurrentUser ? "bg-muted/50" : ""}`}
                                    disabled={!isCurrentUser}
                                    readOnly={!isCurrentUser}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="edit-gender">Gender</Label>
                            <div className="relative">
                                <Users className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground pointer-events-none z-10" />
                                {isCurrentUser ? (
                                    <Select
                                        value={formData.gender}
                                        onValueChange={(value: Gender) => setFormData({ ...formData, gender: value })}
                                    >
                                        <SelectTrigger className="pl-9 relative">
                                            <SelectValue placeholder="Select gender" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="MALE">Male</SelectItem>
                                            <SelectItem value="FEMALE">Female</SelectItem>
                                            <SelectItem value="OTHER">Other</SelectItem>
                                            <SelectItem value="PREFER_NOT_TO_SAY">Prefer not to say</SelectItem>
                                        </SelectContent>
                                    </Select>
                                ) : (
                                    <Input
                                        value={user?.gender ? user.gender.charAt(0) + user.gender.slice(1).toLowerCase() : "N/A"}
                                        className="pl-9 bg-muted/50"
                                        disabled
                                        readOnly
                                    />
                                )}
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-role">Role</Label>
                            {isCurrentUser ? (
                                <div className="relative">
                                    <ShieldCheck className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        value={formData.role.replace("_", " ")}
                                        className="pl-9 bg-muted/50"
                                        disabled
                                        readOnly
                                    />
                                    <p className="text-[10px] text-muted-foreground mt-1">
                                        You cannot change your own role.
                                    </p>
                                </div>
                            ) : (
                                <>
                                    <Select
                                        value={formData.role}
                                        onValueChange={(value: "USER" | "ADMIN" | "SUPER_ADMIN") => setFormData({ ...formData, role: value })}
                                    >
                                        <SelectTrigger className="pl-9 relative">
                                            <ShieldCheck className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                            <SelectValue placeholder="Select role" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="USER">User (Demote)</SelectItem>
                                            <SelectItem value="ADMIN">Admin</SelectItem>
                                            <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <p className="text-[10px] text-muted-foreground">
                                        Changing the role will update the user's permissions immediately.
                                    </p>
                                </>
                            )}
                        </div>
                    </div>

                    <DialogFooter className="pt-2">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Save Changes
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
