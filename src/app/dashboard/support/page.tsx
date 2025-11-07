import { PageHeader } from "@/components/shared/page-header";
import { SupportForm } from "@/components/dashboard/support-form";

export default function SupportPage() {
    return (
        <div>
            <PageHeader 
                title="Support"
                description="Have a question or need help? Contact our support team."
            />
            <SupportForm />
        </div>
    )
}
