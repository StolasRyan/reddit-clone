import { Bell, Search } from "lucide-react";
import Link from "next/link";
import { Input } from "../ui/input";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "../ui/button";
import { SignedIn, SignedOut, UserButton } from "@neondatabase/auth/react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-300 items-center gap-4 px-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-semibold tracking-tight text-foreground"
        >
          <span
            className="flex size-8 items-center justify-center rounded-full bg-orange-600 text-primary-foreground"
            area-hidden='true'
          >
            T
          </span>
          <span className="text-lg">Threadly</span>
        </Link>
        <div className="relative mx-auto hidden max-w-xl flex-1 md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"/>
            <Input
            readOnly
            placeholder="Search posts..."
            className="h-10 w-full border-border bg-card pl-10 pr-16 text-sm"
            area-label="Search posts"
            />
        </div>
        <SignedIn>
            <Link
            href="/submit"
            className={cn(buttonVariants({variant: "outline", size: "sm"}), "hidden sm:inline-flex")}
            >
                Create
            </Link>

            <Button
            variant="ghost"
            size="icon"
            className={"text-muted-foreground"}
            area-label="Notifications"
            >
                <Bell className="size-5"/>
                
            </Button>
            <UserButton className="bg-orange-600"/>
        </SignedIn>
        <SignedOut>
        <div className="ml-auto flex items-center gap-2">
            <Link 
            href="/auth/sign-in"
            className={cn(buttonVariants({variant: "ghost"}))}
            >
                Log In
            </Link>
            <Link
            href="/auth/sign-up"
            className={cn(buttonVariants(), "bg-orange-600 ")}
            >
                Sign Up
            </Link>
        </div>
        </SignedOut>
      </div>
    </header>
  );
}
