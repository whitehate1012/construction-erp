import Link from "next/link";
import { GlassCard } from "@/components/shared/glass-card";
import { PageHeader } from "@/components/shared/page-header";
import { getMockSessionUser } from "@/lib/mock/auth";
import { getAdminDashboardStats } from "@/lib/mock/data";

export default async function AdminHomePage() {
  const user = await getMockSessionUser();
  const stats = getAdminDashboardStats();

  return (
    <div className="space-y-4">
      <PageHeader title="Admin Dashboard" subtitle={user ? `Welcome back, ${user.name}` : "Temporary functional layout"} />
      <div className="grid gap-4 md:grid-cols-3">
        <GlassCard>
          <p className="text-sm text-slate-600">Total Sites</p>
          <p className="mt-1 text-2xl font-semibold">{stats.totalSites}</p>
        </GlassCard>
        <GlassCard>
          <p className="text-sm text-slate-600">Total Workers</p>
          <p className="mt-1 text-2xl font-semibold">{stats.totalWorkers}</p>
        </GlassCard>
        <GlassCard>
          <p className="text-sm text-slate-600">Pending Approvals</p>
          <p className="mt-1 text-2xl font-semibold">{stats.pendingApprovals}</p>
        </GlassCard>
      </div>
      <GlassCard>
        <p className="mb-2 text-sm text-slate-600">Recent 3 submissions</p>
        <div className="space-y-2 text-sm text-slate-700">
          {stats.recentSubmissions.map((sheet) => (
            <div key={sheet.id} className="flex items-center justify-between rounded-xl bg-white/60 px-3 py-2">
              <span>{sheet.date}</span>
              <span>{sheet.status}</span>
            </div>
          ))}
        </div>
      </GlassCard>
      <GlassCard>
        <p className="mb-2 text-sm text-slate-600">Quick Actions</p>
        <div className="flex flex-wrap gap-2 text-sm">
          <Link className="rounded-lg bg-slate-800 px-3 py-2 text-white" href="/admin/approval">
            Open Approvals
          </Link>
          <Link className="rounded-lg bg-slate-700 px-3 py-2 text-white" href="/admin/sites">
            Manage Sites
          </Link>
          <Link className="rounded-lg bg-slate-700 px-3 py-2 text-white" href="/admin/add-user">
            Add User
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}
