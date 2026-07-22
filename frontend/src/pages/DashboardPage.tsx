import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getHorseStats } from "../api/horseApi";
import { useAuth } from "../context/AuthContext";

const StatCard = ({ label, value, color }: { label: string; value: number; color: string }) => (
  <div className={`rounded-3xl border p-6 ${color}`}>
    <p className="text-sm font-medium text-current opacity-70">{label}</p>
    <p className="mt-2 text-4xl font-bold">{value}</p>
  </div>
);

const DashboardPage = () => {
  const auth = useAuth();
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    if (!auth.token) return;
    getHorseStats(auth.token)
      .then((res) => setStats(res.data))
      .catch(() => setStats(null));
  }, [auth.token]);

  const isAdmin = auth.user?.role === "FEDERATION_ADMIN";

  return (
    <div className="mx-auto my-16 max-w-5xl space-y-8 px-4">
      {/* Header */}
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-lg">
        <h1 className="text-3xl font-semibold text-slate-900">Dashboard</h1>
        <p className="mt-2 text-slate-500">
          Welcome back{auth.user?.email ? `, ${auth.user.email}` : ""}.
          {isAdmin ? " You are logged in as Federation Administrator." : " You are logged in as a Club Representative."}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/horses/new" className="rounded-2xl bg-[#cc2d3a] px-5 py-3 text-sm font-medium text-white hover:bg-red-700">
            Register a horse
          </Link>
          <Link to="/horses" className="rounded-2xl border border-slate-300 px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-100">
            View registry
          </Link>
          {isAdmin && (
            <Link to="/clubs" className="rounded-2xl border border-slate-300 px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-100">
              Manage clubs
            </Link>
          )}
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
            {isAdmin ? "Federation overview" : "Your club overview"}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard label="Total horses" value={stats.total} color="border-slate-200 bg-white text-slate-900" />
            <StatCard label="Draft" value={stats.draft} color="border-slate-200 bg-slate-50 text-slate-700" />
            <StatCard label="Submitted" value={stats.submitted} color="border-blue-200 bg-blue-50 text-blue-800" />
            <StatCard label="Under review" value={stats.underReview} color="border-amber-200 bg-amber-50 text-amber-800" />
            <StatCard label="Approved" value={stats.approved} color="border-emerald-200 bg-emerald-50 text-emerald-800" />
            <StatCard label="Rejected" value={stats.rejected} color="border-rose-200 bg-rose-50 text-rose-800" />
          </div>
        </div>
      )}

      {/* Quick links */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-base font-semibold text-slate-800">Horse registry</h3>
          <p className="mt-2 text-sm text-slate-500">Register horses, upload documents, and track approval status.</p>
          <Link to="/horses" className="mt-4 inline-block text-sm font-medium text-slate-900 underline">
            Go to registry →
          </Link>
        </div>
        {isAdmin && (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-base font-semibold text-slate-800">Pending approvals</h3>
            <p className="mt-2 text-sm text-slate-500">
              {stats ? `${stats.submitted + stats.underReview} horses awaiting review.` : "Review submitted horse registrations."}
            </p>
            <Link to="/horses" className="mt-4 inline-block text-sm font-medium text-slate-900 underline">
              Review submissions →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
