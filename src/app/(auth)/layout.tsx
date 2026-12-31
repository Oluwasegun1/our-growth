import Link from "next/link";
import { BrandMark } from "@/components/layout/brand-mark";
import { ThemeToggle } from "@/components/shared/theme-toggle";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-text-primary">
      <header className="mx-auto flex w-full max-w-lg items-center justify-between px-4 py-5">
        <Link
          href="/"
          className="rounded-md focus-visible:outline-2 focus-visible:outline-ring"
        >
          <BrandMark />
        </Link>
        <ThemeToggle />
      </header>

      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-8">
        {children}
      </main>

      <footer className="mx-auto w-full max-w-lg px-4 py-6 text-center text-xs text-text-secondary">
        Our Growth · Private shared notebook for two partners.
      </footer>
    </div>
  );
}
