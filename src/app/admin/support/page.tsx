import { PageHeader } from "@/components/shared/page-header";
import { SupportTickets } from "@/components/admin/support-tickets";

export default function AdminSupportPage() {
    return (
        <div>
            <PageHeader 
                title="Support Tickets"
                description="Review and respond to user support requests."
            />
            <SupportTickets />
        </div>
    )
}

    