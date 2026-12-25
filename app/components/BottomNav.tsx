"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Wallet, CreditCard, Users, Settings } from "lucide-react";

const links = [
  { name: "Home", href: "/dashboard", icon: Home },
  { name: "Balance", href: "/wallet", icon: Wallet },
  { name: "Payments", href: "/payments", icon: CreditCard },
  { name: "Customers", href: "/customers", icon: Users },
  { name: "Settings", href: "/settings", icon: Settings },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <div className="bottom-nav">
      {links.map((link) => {
        const Icon = link.icon;
        const active = pathname === link.href;

        return (
          <Link
            key={link.href}
            href={link.href}
            className="bottom-nav-link"
            style={{
              color: active ? "#0f766e" : "#607089",
              background: active ? "#ccfbf1" : "transparent",
              textDecoration: "none",
            }}
          >
            <Icon size={20} />
            <span>{link.name}</span>
          </Link>
        );
      })}
    </div>
  );
}
