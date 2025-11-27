
"use client";

import * as React from "react";
import Link from "next/link";
import { Briefcase, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useRouter } from "next/navigation";

const navLinks = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "#pricing", label: "Pricing" },
  { href: "#testimonials", label: "Testimonials" },
];

export function Header({ role = "agency" }: { role?: string }) {
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const router = useRouter();

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const getLoginPath = () => {
    return role === 'agency' ? '/agency/login' : '/login';
  };
  
  const getLoginText = () => {
    switch (role) {
      case "worker":
        return "Worker Login";
      case "client":
        return "Client Login";
      default:
        return "Agency Login";
    }
  };

  const showSignup = role === 'agency';

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        isScrolled
          ? "bg-background/80 backdrop-blur-sm border-b"
          : "bg-transparent"
      }`}
    >
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2">
              <Briefcase className="h-7 w-7 text-primary" />
              <span className="text-xl font-bold tracking-tight text-foreground">
                Active Shifts
              </span>
            </Link>
          </div>
          <nav className="hidden md:flex md:items-center md:space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="hidden md:flex items-center space-x-4">
            <Button variant="ghost" onClick={() => router.push(getLoginPath())}>
              {getLoginText()}
            </Button>
            {showSignup ? (
              <Button variant="accent" onClick={() => router.push("/signup")}>
                Agency Signup
              </Button>
            ) : (
                 <div className="text-sm text-muted-foreground">
                  (By invitation only)
                </div>
            )}
          </div>
          <div className="flex items-center md:hidden">
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-full bg-background">
                <div className="flex h-full flex-col">
                  <div className="flex items-center justify-between border-b pb-4">
                    <Link href="/" className="flex items-center gap-2">
                      <Briefcase className="h-7 w-7 text-primary" />
                      <span className="text-xl font-bold">Active Shifts</span>
                    </Link>
                    <SheetTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <X className="h-6 w-6" />
                        <span className="sr-only">Close menu</span>
                      </Button>
                    </SheetTrigger>
                  </div>
                  <nav className="mt-8 flex flex-col space-y-4">
                    {navLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="text-lg font-medium text-muted-foreground"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {link.label}
                      </Link>
                    ))}
                  </nav>
                  <div className="mt-auto space-y-4 border-t pt-4">
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => {
                        router.push(getLoginPath());
                        setIsMobileMenuOpen(false);
                      }}
                    >
                      {getLoginText()}
                    </Button>
                    {showSignup ? (
                        <Button
                          variant="accent"
                          className="w-full"
                          onClick={() => {
                            router.push("/signup");
                            setIsMobileMenuOpen(false);
                          }}
                        >
                          Agency Signup
                        </Button>
                    ) : (
                        <p className="text-sm text-center text-muted-foreground">
                            Worker and Client access is by invitation only.
                        </p>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
