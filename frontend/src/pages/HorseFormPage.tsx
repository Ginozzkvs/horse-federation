import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createHorse, getHorse, updateHorse } from "../api/horseApi";
import { getClubs } from "../api/clubApi";
import { useAuth } from "../context/AuthContext";

const HorseFormPage = () => {
  const auth = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [form, setForm] = useState({
    microchipId: "",
    name: "",
    breed: "",
    gender: "MALE",
    dateOfBirth: "",
    color: "",
    markings: "",
    ownerName: "",
    clubId: "",
  });
  const [clubs, setClubs] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadClubs = async () => {
      try {
        const data = await getClubs();
        setClubs(data.data || []);
      } catch (err: any) {
        setError(err.message);
      }
    };

    loadClubs();
  }, []);

  useEffect(() => {
    const token = auth.token;
    if (!isEdit || !token || !id) return;

    const loadHorse = async () => {
      try {
        const data = await getHorse(token, Number(id));
        const horse = data.data;
        setForm({
          microchipId: horse.microchipId || "",
          name: horse.name || "",
          breed: horse.breed || "",
          gender: horse.gender || "MALE",
          dateOfBirth: horse.dateOfBirth ? new Date(horse.dateOfBirth).toISOString().split("T")[0] : "",
          color: horse.color || "",
          markings: horse.markings || "",
          ownerName: horse.ownerName || "",
          clubId: horse.clubId ? String(horse.clubId) : "",
        });
      } catch (err: any) {
        setError(err.message);
      }
    };

    loadHorse();
  }, [auth.token, id, isEdit]);

  const handleChange = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!auth.token) return;

    try {
      if (isEdit && id) {
        await updateHorse(auth.token, Number(id), {
          ...form,
          clubId: Number(form.clubId),
        });
        setSuccess("Horse registration updated successfully.");
      } else {
        await createHorse(auth.token, {
          ...form,
          clubId: Number(form.clubId),
        });
        setSuccess("Horse registration created successfully.");
      }
      navigate("/horses");
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="mx-auto my-16 max-w-4xl rounded-3xl border border-slate-200 bg-white p-8 shadow-lg">
      <h1 className="text-3xl font-semibold">{isEdit ? "Edit Horse Registration" : "New Horse Registration"}</h1>
      <p className="mt-2 text-slate-500">
        {isEdit
          ? "Update horse identity data and save changes before submitting again."
          : "Submit horse identity data with microchip verification details."}
      </p>
      <form className="mt-8 grid gap-6" onSubmit={handleSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Microchip ID</span>
            <input
              value={form.microchipId}
              onChange={(e) => handleChange("microchipId", e.target.value)}
              required
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 p-3"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Horse Name</span>
            <input
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
              required
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 p-3"
            />
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Breed</span>
            <input
              value={form.breed}
              onChange={(e) => handleChange("breed", e.target.value)}
              required
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 p-3"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Owner Name</span>
            <input
              value={form.ownerName}
              onChange={(e) => handleChange("ownerName", e.target.value)}
              required
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 p-3"
            />
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Gender</span>
            <select
              value={form.gender}
              onChange={(e) => handleChange("gender", e.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 p-3"
            >
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="GELDING">Gelding</option>
              <option value="UNKNOWN">Unknown</option>
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Date of Birth</span>
            <input
              type="date"
              value={form.dateOfBirth}
              onChange={(e) => handleChange("dateOfBirth", e.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 p-3"
            />
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Color</span>
            <input
              value={form.color}
              onChange={(e) => handleChange("color", e.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 p-3"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Club</span>
            <select
              value={form.clubId}
              onChange={(e) => handleChange("clubId", e.target.value)}
              required
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 p-3"
            >
              <option value="">Select your club</option>
              {clubs.map((club) => (
                <option key={club.id} value={club.id}>
                  {club.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Markings</span>
          <textarea
            value={form.markings}
            onChange={(e) => handleChange("markings", e.target.value)}
            className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 p-3"
          />
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        {success && <p className="text-sm text-green-600">{success}</p>}
        <button className="w-full rounded-2xl bg-[#cc2d3a] px-4 py-3 font-semibold text-white transition hover:bg-red-700">
          {isEdit ? "Save horse changes" : "Create horse registration"}
        </button>
      </form>
    </div>
  );
};

export default HorseFormPage;
