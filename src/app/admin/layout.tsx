"use client"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  CircleUser,
  Landmark,
  LogOut,
  ShieldQuestion,
  Users,
  Wallet,
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarFooter,
  SidebarInset,
  SidebarTrigger,
  SidebarGroup,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Logo } from "@/components/logo"
import { useAuth, useUser } from "@/firebase"
import { signOut } from "firebase/auth"
import React, { useEffect, useState } from "react"
import { Skeleton } from "@/components/ui/skeleton"

const navItems = [
  { href: "/admin/users", icon: Users, label: "Users" },
  { href: "/admin/deposits", icon: Wallet, label: "Deposits" },
  { href: "/admin/withdrawals", icon: Landmark, label: "Withdrawals" },
  { href: "/admin/support", icon: ShieldQuestion, label: "Support" },
]

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/');
    }
    if (!isUserLoading && user && user.email !== 'admin@xafest.com') {
      router.push('/dashboard');
    }
  }, [user, isUserLoading, router]);

  const handleLogout = async () => {
    if (auth) {
        await signOut(auth);
        router.push("/");
    }
  }

  const isAuthorizedAdmin = !isUserLoading && user?.email === 'admin@xafest.com';

  if (!isClient || isUserLoading) {
    return (
        <div className="flex h-screen w-full">
            <div className="hidden md:flex flex-col w-64 border-r bg-sidebar">
                <div className="p-4"><Skeleton className="h-8 w-32" /></div>
                <div className="p-4 space-y-4">
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                </div>
            </div>
            <div className="flex-1 flex flex-col">
                <header className="flex h-14 items-center gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6">
                     <Skeleton className="h-8 w-8 md:hidden" />
                    <div className="w-full flex-1"></div>
                     <Skeleton className="h-8 w-8 rounded-full" />
                </header>
                <main className="flex-1 p-6">
                    <div className="flex items-center justify-center h-full">
                         <div className="text-center">
                            <p className="text-lg font-semibold">Loading...</p>
                            <p className="text-muted-foreground">Please wait.</p>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    )
  }
  
  if (!isAuthorizedAdmin) {
    return (
        <div className="flex h-screen w-full">
            <div className="hidden md:flex flex-col w-64 border-r bg-sidebar">
                <div className="p-4"><Skeleton className="h-8 w-32" /></div>
                <div className="p-4 space-y-4">
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                </div>
            </div>
            <div className="flex-1 flex flex-col">
                <header className="flex h-14 items-center gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6">
                     <Skeleton className="h-8 w-8 md:hidden" />
                    <div className="w-full flex-1"></div>
                     <Skeleton className="h-8 w-8 rounded-full" />
                </header>
                <main className="flex-1 p-6">
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center">
                            <p className="text-lg font-semibold">Verifying credentials...</p>
                            <p className="text-muted-foreground">Please wait while we check your access rights.</p>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    )
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2 p-2">
            <Logo className="w-6 h-6 text-primary" />
            <span className="text-lg font-semibold font-headline">XAFest Admin</span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname.startsWith(item.href)}
                    tooltip={item.label}
                  >
                    <Link href={item.href}>
                      <item.icon />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
           <SidebarMenu>
            <SidebarMenuItem>
                <SidebarMenuButton onClick={handleLogout} tooltip="Logout">
                    <LogOut />
                    <span>Logout</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
           </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 items-center gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6 sticky top-0 z-30">
          <SidebarTrigger className="md:hidden" />
          <div className="w-full flex-1">
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="icon" className="rounded-full">
                <CircleUser className="h-5 w-5" />
                <span className="sr-only">Toggle user menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Admin User</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout}>Logout</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
