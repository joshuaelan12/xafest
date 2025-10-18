import Link from "next/link";
import { SignupForm } from "@/components/auth-components";
import { Logo } from "@/components/logo";

export default function SignupPage() {
  return (
    <div className="flex items-center justify-center min-h-screen py-12 px-4">
      <div className="mx-auto grid w-[400px] gap-6">
        <div className="grid gap-2 text-center">
        <div className="flex justify-center items-center gap-2 mb-4">
            <Logo className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold font-headline">XAFest</h1>
          </div>
          <p className="text-balance text-muted-foreground">
            Create your account to start your investment journey
          </p>
        </div>
        <SignupForm />
        <div className="mt-4 text-center text-sm">
          Already have an account?{" "}
          <Link href="/" className="underline font-medium text-primary">
            Log in
          </Link>
        </div>
      </div>
    </div>
  );
}
