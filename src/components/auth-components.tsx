"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm() {
  const router = useRouter();

  const handleLogin = (e: React.FormEvent<HTMLFormElement>, role: "user" | "admin") => {
    e.preventDefault();
    if (role === "user") {
      router.push("/dashboard");
    } else {
      router.push("/admin");
    }
  };

  return (
    <form onSubmit={(e) => handleLogin(e, "user")} className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="m@example.com"
          required
          defaultValue="alex.morgan@example.com"
        />
      </div>
      <div className="grid gap-2">
        <div className="flex items-center">
          <Label htmlFor="password">Password</Label>
          <Link
            href="#"
            className="ml-auto inline-block text-sm underline"
          >
            Forgot your password?
          </Link>
        </div>
        <Input id="password" type="password" required defaultValue="password" />
      </div>
      <Button type="submit" className="w-full">
        Login as User
      </Button>
      {/* A bit of a hack to allow admin login from the same form */}
      <Button
        variant="outline"
        className="w-full"
        onClick={(e) => {
          e.preventDefault();
          router.push("/admin");
        }}
      >
        Login as Admin
      </Button>
    </form>
  );
}


export function SignupForm() {
    const router = useRouter();
  
    const handleSignup = (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      // In a real app, you'd handle form submission here.
      // For now, we'll just redirect to the dashboard.
      router.push("/dashboard");
    };
  
    return (
      <form onSubmit={handleSignup} className="grid gap-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="first-name">First name</Label>
            <Input id="first-name" placeholder="Max" required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="last-name">Last name</Label>
            <Input id="last-name" placeholder="Robinson" required />
          </div>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="m@example.com"
            required
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" required />
        </div>
        <Button type="submit" className="w-full">
          Create an account
        </Button>
      </form>
    );
  }
