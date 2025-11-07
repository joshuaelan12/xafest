import { UserTable } from "@/components/admin/user-table";
import { PageHeader } from "@/components/shared/page-header";

export default function AdminUsersPage() {
    return (
        <div>
            <PageHeader 
                title="User Management"
                description="View and manage all user accounts."
            />
            <UserTable />
        </div>
    )
}
