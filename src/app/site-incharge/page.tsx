import Link from "next/link";
import { format } from "date-fns";
import { GlassCard } from "@/components/shared/glass-card";
import { PageHeader } from "@/components/shared/page-header";
import { getMockSessionUser } from "@/lib/mock/auth";
import { getSiteInchargeDashboardStats } from "@/lib/mock/data";

export default async function SiteInchargeHomePage() {
  const user = await getMockSessionUser();
  const stats = user ? getSiteInchargeDashboardStats(user) : null;

  return (
    <div className="space-y-4">
      <PageHeader title="Site Incharge Home" subtitle={user ? `Welcome back, ${user.name}` : "Mobile-first temporary dashboard"} />
      <Link href="/site-incharge/review" className="block">
        <GlassCard className="space-y-2">
          <p className="text-sm text-slate-600">Pending Reviews</p>
          <p className="text-2xl font-semibold">{stats?.pendingReviews ?? 0}</p>
        </GlassCard>
      </Link>
      <Link href="/site-incharge/foremen" className="block">
        <GlassCard className="space-y-2">
          <p className="text-sm text-slate-600">My Foremens</p>
          <p className="text-2xl font-semibold">{stats?.foremenCount ?? 0}</p>
        </GlassCard>
      </Link>
      <GlassCard className="space-y-2">
        <p className="text-sm text-slate-600">{"Today's status"}</p>
        <p className="text-sm font-medium text-slate-800">{stats?.todayStatus ?? "No data"}</p>
        <div className="space-y-1.5 pt-1">
          {(stats?.recentSubmissions ?? []).length === 0 ? (
            <p className="text-xs text-slate-500">No recent submissions for today.</p>
          ) : (
            stats?.recentSubmissions.map((submission) => (
              <div key={submission.sheet_id} className="flex items-center justify-between rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs">
                <span className="font-medium text-slate-700">{submission.foreman_name}</span>
                <span className="text-slate-500">{format(new Date(submission.submission_time), "hh:mm a")}</span>
              </div>
            ))
          )}
        </div>
      </GlassCard>
      <Link href="/site-incharge/review" className="block rounded-xl bg-slate-800 px-4 py-4 text-center text-sm font-medium text-white">
        Review Attendance
      </Link>
    </div>
  );
}
