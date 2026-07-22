import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getDocuments, getHealthRecords, getHorse } from "../api/horseApi";
import { useAuth } from "../context/AuthContext";

const STATUS_STYLES: Record<string, string> = {
  DRAFT: "bg-slate-100 text-slate-600",
  SUBMITTED: "bg-blue-100 text-blue-700",
  UNDER_REVIEW: "bg-amber-100 text-amber-700",
  APPROVED: "bg-emerald-100 text-emerald-700",
  REJECTED: "bg-rose-100 text-rose-700",
};

const HorseDetailPage = () => {
  const { id } = useParams();
  const auth = useAuth();
  const [horse, setHorse] = useState<any>(null);
  const [healthRecords, setHealthRecords] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = auth.token;
    if (!token || !id) return;
    const load = async () => {
      try {
        const [horseRes, healthRes, docRes] = await Promise.all([
          getHorse(token, Number(id)),
          getHealthRecords(token, Number(id)),
          getDocuments(token, Number(id)),
        ]);
        setHorse(horseRes.data);
        setHealthRecords(healthRes.data || []);
        setDocuments(docRes.data || []);
      } catch (err: any) {
        setError(err.message);
      }
    };
    load();
  }, [auth.token, id]);

  if (error) {
    return (
      <div className="mx-auto my-16 max-w-4xl rounded-3xl border border-slate-200 bg-white p-8 shadow-lg">
        <p className="text-sm text-red-600">{error}</p>
        <Link to="/horses" className="mt-4 inline-block text-sm text-slate-600 underline">
          Back to registry
        </Link>
      </div>
    );
  }

  if (!horse) {
    return (
      <div className="mx-auto my-16 max-w-4xl rounded-3xl border border-slate-200 bg-white p-8 shadow-lg">
        <p className="text-sm text-slate-500">Loading horse record…</p>
      </div>
    );
  }

  const latestSubmission = horse.submissions?.[0] || null;
  const statusStyle = STATUS_STYLES[horse.status] || "bg-slate-100 text-slate-600";
  const canEdit = horse.status === "DRAFT" || horse.status === "REJECTED";
  const photos = documents.filter((d) => d.type === "PHOTO");
  const otherDocs = documents.filter((d) => d.type !== "PHOTO");
  const heroPhoto = photos[0];

  return (
    <div className="mx-auto my-16 max-w-4xl space-y-6">
      {/* Identity Card */}
      <div className="rounded-3xl border border-slate-200 bg-white shadow-lg overflow-hidden">
        {heroPhoto && (
          <div className="h-56 w-full overflow-hidden bg-slate-100 sm:h-72">
            <img
              src={`${import.meta.env.VITE_API_BASE ? import.meta.env.VITE_API_BASE.replace(/\/api\/v1$/, "") : ""}${heroPhoto.filePath}`}
              alt={horse.name}
              className="h-full w-full object-cover"
            />
          </div>
        )}
        <div className="p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-slate-900">{horse.name}</h1>
            <p className="mt-1 text-slate-500">{horse.breed} · {horse.gender}</p>
          </div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusStyle}`}>
              {horse.status.replace("_", " ")}
            </span>
            {horse.registrationNumber && (
              <span className="text-xs font-mono text-slate-500">{horse.registrationNumber}</span>
            )}
          </div>
        </div>

        <dl className="mt-8 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Microchip ID</dt>
            <dd className="mt-1 font-mono text-sm text-slate-800">{horse.microchipId}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Owner</dt>
            <dd className="mt-1 text-sm text-slate-800">{horse.ownerName || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Club</dt>
            <dd className="mt-1 text-sm text-slate-800">{horse.club?.name || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Date of Birth</dt>
            <dd className="mt-1 text-sm text-slate-800">
              {horse.dateOfBirth ? new Date(horse.dateOfBirth).toLocaleDateString() : "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Color</dt>
            <dd className="mt-1 text-sm text-slate-800">{horse.color || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Markings</dt>
            <dd className="mt-1 text-sm text-slate-800">{horse.markings || "—"}</dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/horses" className="rounded-2xl border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">
            ← Back to registry
          </Link>
          {canEdit && (
            <Link to={`/horses/${horse.id}/edit`} className="rounded-2xl bg-crimson-600 px-4 py-2 text-sm font-semibold text-white hover:bg-crimson-500">
              Edit record
            </Link>
          )}
        </div>
        </div>
      </div>

      {/* Photo Gallery */}
      {photos.length > 1 && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-slate-800">Horse photos</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {photos.map((photo) => (
              <a
                key={photo.id}
                href={`http://localhost:4000${photo.filePath}`}
                target="_blank"
                rel="noreferrer"
                className="overflow-hidden rounded-2xl border border-slate-200"
              >
                <img
                  src={`${import.meta.env.VITE_API_BASE ? import.meta.env.VITE_API_BASE.replace(/\/api\/v1$/, "") : ""}${photo.filePath}`}
                  alt={photo.fileName}
                  className="h-40 w-full object-cover transition hover:opacity-90"
                />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Latest Submission */}
      {latestSubmission && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-slate-800">Latest submission</h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Status</dt>
              <dd className="mt-1 text-sm text-slate-800">{latestSubmission.status}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Submitted</dt>
              <dd className="mt-1 text-sm text-slate-800">
                {new Date(latestSubmission.submittedAt).toLocaleString()}
              </dd>
            </div>
            {latestSubmission.reviewedAt && (
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Reviewed</dt>
                <dd className="mt-1 text-sm text-slate-800">
                  {new Date(latestSubmission.reviewedAt).toLocaleString()}
                </dd>
              </div>
            )}
          </dl>
          {latestSubmission.reviewNotes && (
            <div className="mt-4 rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Review notes</p>
              <p className="mt-1 text-sm text-slate-700">{latestSubmission.reviewNotes}</p>
            </div>
          )}
        </div>
      )}

      {/* Health Records */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg">
        <h2 className="text-lg font-semibold text-slate-800">Health records</h2>
        {healthRecords.length ? (
          <div className="mt-4 space-y-3">
            {healthRecords.map((record) => (
              <div key={record.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-800">{record.recordType}</span>
                  <span className="text-xs text-slate-500">
                    {record.date ? new Date(record.date).toLocaleDateString() : "—"}
                  </span>
                </div>
                {record.description && <p className="mt-2 text-sm text-slate-600">{record.description}</p>}
                {record.veterinarian && (
                  <p className="mt-1 text-xs text-slate-500">Veterinarian: {record.veterinarian}</p>
                )}
                {record.attachment && (
                  <a
                    href={`${import.meta.env.VITE_API_BASE ? import.meta.env.VITE_API_BASE.replace(/\/api\/v1$/, "") : ""}${record.attachment}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-block text-sm text-slate-900 underline"
                  >
                    Download attachment
                  </a>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate-500">No health records on file.</p>
        )}
      </div>

      {/* Documents */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg">
        <h2 className="text-lg font-semibold text-slate-800">Official documents</h2>
        {otherDocs.length ? (
          <div className="mt-4 space-y-3">
            {otherDocs.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{doc.fileName}</p>
                  <p className="text-xs text-slate-500">{doc.type}</p>
                </div>
                <a
                  href={`${import.meta.env.VITE_API_BASE ? import.meta.env.VITE_API_BASE.replace(/\/api\/v1$/, "") : ""}${doc.filePath}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium text-navy-700 underline"
                >
                  View
                </a>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate-500">No documents uploaded.</p>
        )}
      </div>
    </div>
  );
};

export default HorseDetailPage;
