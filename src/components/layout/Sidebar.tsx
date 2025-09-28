import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Building2,
  ListTodo,
  UserCheck,
  Repeat,
  Receipt,
  HandCoins,
  Wrench,
  AreaChart,
  Package,
  Settings,
  Bot,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/parties", icon: Users, label: "Parties" },
  { to: "/sites", icon: Building2, label: "Sites" },
  { to: "/business-todos", icon: ListTodo, label: "Business Todos" },
  { to: "/personal-todos", icon: UserCheck, label: "Personal Todos" },
  { to: "/habit-tracker", icon: Repeat, label: "Habit Tracker" },
  { to: "/expenses", icon: Receipt, label: "Expenses" },
  { to: "/payments-received", icon: HandCoins, label: "Payments" },
  { to: "/labour", icon: Wrench, label: "Labour" },
  { to: "/work-progress", icon: AreaChart, label: "Work Progress" },
  { to: "/ai-chat", icon: Bot, label: "AI Chat" },
];
const secondaryNavItems = [
    { to: "/settings", icon: Settings, label: "Settings" },
]
export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-10 hidden w-16 flex-col border-r bg-background sm:flex">
      <nav className="flex flex-col items-center gap-4 px-2 sm:py-5">
        <TooltipProvider>
          <NavLink
            to="/"
            className="group flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:h-8 md:w-8 md:text-base"
          >
            <Package className="h-4 w-4 transition-all group-hover:scale-110" />
            <span className="sr-only">BizFlow</span>
          </NavLink>
          {navItems.map((item) => (
            <Tooltip key={item.to}>
              <TooltipTrigger asChild>
                <NavLink
                  to={item.to}
                  end={item.to === "/"}
                  className={({ isActive }) =>
                    cn(
                      "flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8",
                      isActive && "bg-accent text-accent-foreground"
                    )
                  }
                >
                  <item.icon className="h-5 w-5" />
                  <span className="sr-only">{item.label}</span>
                </NavLink>
              </TooltipTrigger>
              <TooltipContent side="right">{item.label}</TooltipContent>
            </Tooltip>
          ))}
        </TooltipProvider>
      </nav>
      <nav className="mt-auto flex flex-col items-center gap-4 px-2 sm:py-5">
        <TooltipProvider>
        {secondaryNavItems.map((item) => (
            <Tooltip key={item.to}>
              <TooltipTrigger asChild>
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      "flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8",
                      isActive && "bg-accent text-accent-foreground"
                    )
                  }
                >
                  <item.icon className="h-5 w-5" />
                  <span className="sr-only">{item.label}</span>
                </NavLink>
              </TooltipTrigger>
              <TooltipContent side="right">{item.label}</TooltipContent>
            </Tooltip>
          ))}
        </TooltipProvider>
      </nav>
    </aside>
  );
}