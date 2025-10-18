import { PageHeader } from "@/components/shared/page-header";
import { RecommendationForm } from "@/components/dashboard/recommendation-form";

export default function RecommendationPage() {
    return (
        <div>
            <PageHeader 
                title="AI Investment Advisor"
                description="Get a personalized investment recommendation from our AI-powered tool. Fill in your goals and investment amount below."
            />
            <RecommendationForm />
        </div>
    );
}
