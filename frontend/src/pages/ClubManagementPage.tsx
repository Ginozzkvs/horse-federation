import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { createClub, getClubs } from "../api/clubApi";

const ClubManagementPage = () => {
  const auth = useAuth();
  const [clubs, setClubs] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({
    name: "",
    code: "",
    address: "",
    contactName: "",
    contactEmail: "",
  });

  const loadClubs = async () => {
    try {
      const data = await getClubs();
      setClubs(data.data || []);
    } catch (err: any) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadClubs();
  }, []);

  const handleChange = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!auth.token) return;
    setError("");
    setSuccess("");

    try {
      await createClub(auth.token, form);
      setSuccess("Club created successfully.");
      setForm({ name: "", code: "", address: "", contactName: "", contactEmail: "" });
      await loadClubs();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="mx-auto my-16 max-w-6xl rounded-3xl border border-slate-200 bg-white p-8 shadow-lg">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Club Management</h1>
          <p className="mt-2 text-slate-500">Manage federation clubs and maintain the organization directory.</p>
        </div>
      </div>

      {error && <p className="mt-6 text-sm text-red-600">{error}</p>}
      {success && <p className="mt-6 text-sm text-emerald-600">{success}</p>}

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
          <h2 className="text-xl font-semibold text-slate-900">Create new club</h2>
          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-medium text-slate-700">Club name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => handleChange("name", e.target.value)}
                required
                className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Club code</label>
              <input
                type="text"
                value={form.code}
                onChange={(e) => handleChange("code", e.target.value)}
                required
                className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Address</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => handleChange("address", e.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Contact name</span>
                <input
                  type="text"
                  value={form.contactName}
                  onChange={(e) => handleChange("contactName", e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Contact email</span>
                <input
                  type="email"
                  value={form.contactEmail}
                  onChange={(e) => handleChange("contactEmail", e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3"
                />
              </label>
            </div>
            <button className="w-full rounded-2xl bg-slate-900 px-4 py-3 text-white transition hover:bg-slate-700">
              Create club
            </button>
          </form>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
          <h2 className="text-xl font-semibold text-slate-900">Existing clubs</h2>
          <div className="mt-6 space-y-4">
            {clubs.length === 0 ? (
              <p className="text-sm text-slate-500">No clubs have been registered yet.</p>
            ) : (
              clubs.map((club) => (
                <div key={club.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{club.name}</p>
                      <p className="mt-1 text-xs text-slate-500">{club.code}</p>
                    </div>
                    <div className="text-right text-sm text-slate-500">
                      {club.contactName && <p>{club.contactName}</p>}
                      {club.contactEmail && <p>{club.contactEmail}</p>}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default ClubManagementPage;
