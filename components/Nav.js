"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Bot, Building2, Package } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/ai-consultant", label: "AI Consultant", icon: Bot },
  { href: "/directory", label: "Directory", icon: Building2 },
  { href: "/inventory", label: "Inventory", icon: Package },
];

export default function Nav() {
  const pathname = usePathname();

  return (
    <>
      <div className="sticky top-0 z-40 bg-blueprint border-b border-[#1A3A5C]">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="font-semibold text-white tracking-tight">
            Construction<span className="text-rebar">OS</span>
          </Link>
          <div className="hidden md:flex gap-1 bg-white/10 rounded-lg p-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 rounded-md text-sm font-medium flex items-center gap-1.5 ${
                  pathname === item.href ? "bg-white text-blueprint" : "text-white"
                }`}
              >
                <item.icon size={14} />
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-border flex md:hidden z-40">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex-1 py-3 flex flex-col items-center gap-1 ${
              pathname === item.href ? "text-rebar" : "text-steel"
            }`}
          >
            <item.icon size={18} />
            <span className="text-[10px]">{item.label}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
