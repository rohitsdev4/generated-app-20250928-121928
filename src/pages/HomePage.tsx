import { useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { StatCard } from "@/components/dashboard/StatCard";
import { OverviewChart } from "@/components/dashboard/OverviewChart";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { PageHeader } from "@/components/shared/PageHeader";
import { DollarSign, Users, Building2, Wrench } from "lucide-react";
import { Party, Payment, Site, Labour } from "@shared/types";
import { format, getMonth } from "date-fns";
const queries = [
  { queryKey: ["payments"], queryFn: () => api<{ items: Payment[] }>("/api/payments") },
  { queryKey: ["parties"], queryFn: () => api<{ items: Party[] }>("/api/parties") },
  { queryKey: ["sites"], queryFn: () => api<{ items: Site[] }>("/api/sites") },
  { queryKey: ["labour"], queryFn: () => api<{ items: Labour[] }>("/api/labour") },
];
export function HomePage() {
  const results = useQueries({ queries });
  const isLoading = results.some(result => result.isLoading);
  const [payments, parties, sites, labourers] = useMemo(() => {
    const paymentsData = (results[0].data?.items as Payment[]) ?? [];
    const partiesData = (results[1].data?.items as Party[]) ?? [];
    const sitesData = (results[2].data?.items as Site[]) ?? [];
    const labourersData = (results[3].data?.items as Labour[]) ?? [];
    return [paymentsData, partiesData, sitesData, labourersData];
  }, [results]);
  const totalRevenue = useMemo(() => payments.reduce((acc, p) => acc + p.amount, 0), [payments]);
  const activeClients = useMemo(() => parties.filter(p => p.type === 'Client').length, [parties]);
  const ongoingSites = useMemo(() => sites.filter(s => s.status === 'In Progress').length, [sites]);
  const activeLabour = useMemo(() => labourers.length, [labourers]);
  const monthlyRevenueData = useMemo(() => {
    const monthlyTotals = Array(12).fill(0);
    payments.forEach(payment => {
      const month = getMonth(new Date(payment.date));
      monthlyTotals[month] += payment.amount;
    });
    return monthlyTotals.map((total, index) => ({
      name: format(new Date(2024, index, 1), 'MMM'),
      total,
    }));
  }, [payments]);
  return (
    <div>
      <PageHeader
        title="Dashboard"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Dashboard" }]}
      />
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value={`$${totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          icon={DollarSign}
          isLoading={isLoading}
        />
        <StatCard
          title="Active Clients"
          value={`${activeClients}`}
          icon={Users}
          isLoading={isLoading}
        />
        <StatCard
          title="Ongoing Sites"
          value={`${ongoingSites}`}
          icon={Building2}
          isLoading={isLoading}
        />
        <StatCard
          title="Active Labour"
          value={`${activeLabour}`}
          icon={Wrench}
          isLoading={isLoading}
        />
      </div>
      <div className="mt-8 grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
        <OverviewChart data={monthlyRevenueData} isLoading={isLoading} />
        <RecentActivity payments={payments} parties={parties} sites={sites} isLoading={isLoading} />
      </div>
    </div>
  );
}