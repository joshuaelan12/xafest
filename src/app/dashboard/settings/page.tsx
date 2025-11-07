import { PageHeader } from "@/components/shared/page-header";
import { ProfileSettings } from "@/components/dashboard/profile-settings";
import { PasswordSettings } from "@/components/dashboard/password-settings";
import { Separator } from "@/components/ui/separator";

export default function SettingsPage() {
    return (
        <div>
            <PageHeader 
                title="Settings"
                description="Manage your account settings and preferences."
            />
            <div className="space-y-8">
                <ProfileSettings />
                <Separator />
                <PasswordSettings />
            </div>
        </div>
    )
}
