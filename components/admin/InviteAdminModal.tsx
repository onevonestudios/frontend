import { useState } from "react";
import { Loader2, Mail, User, ShieldCheck } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useInviteAdminMutation } from "@/lib/redux/features/users/usersApiSlice";
import { toast } from "sonner";

interface InviteAdminModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function InviteAdminModal({ open, onOpenChange }: InviteAdminModalProps) {
    const [inviteAdmin, { isLoading }] = useInviteAdminMutation();
    const [formData, setFormData] = useState({
        email: "",
        firstName: "",
        lastName: "",
        role: "ADMIN" as "ADMIN" | "SUPER_ADMIN",
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await inviteAdmin(formData).unwrap();
            toast.success("Invitation Sent", {
                description: `An invitation email has been sent to ${formData.email}.`,
            });
            onOpenChange(false);
            setFormData({ email: "", firstName: "", lastName: "", role: "ADMIN" });
        } catch (error: any) {
            toast.error("Invitation Failed", {
                description: error?.data?.message || "Failed to send invitation.",
            });
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Invite New Admin</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="firstName">First Name</Label>
                            <div className="relative">
                                <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    id="firstName"
                                    placeholder="John"
                                    className="pl-9"
                                    value={formData.firstName}
                                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                    required
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="lastName">Last Name</Label>
                            <Input
                                id="lastName"
                                placeholder="Doe"
                                value={formData.lastName}
                                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                required
                            />
                        </div>
                    </div>
                    
                    <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                id="email"
                                type="email"
                                placeholder="admin@example.com"
                                className="pl-9"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="role">Role</Label>
                        <Select
                            value={formData.role}
                            onValueChange={(value: "ADMIN" | "SUPER_ADMIN") => setFormData({ ...formData, role: value })}
                        >
                            <SelectTrigger className="pl-9 relative">
                                <ShieldCheck className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                <SelectValue placeholder="Select role" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ADMIN">Admin</SelectItem>
                                <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
                            </SelectContent>
                        </Select>
                        <p className="text-[10px] text-muted-foreground">
                            {formData.role === "SUPER_ADMIN" 
                                ? "Super Admins have full access to all system settings and user management."
                                : "Admins can manage users, leagues, and content but cannot invite Super Admins."}
                        </p>
                    </div>

                    <DialogFooter className="pt-4">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Send Invitation
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
