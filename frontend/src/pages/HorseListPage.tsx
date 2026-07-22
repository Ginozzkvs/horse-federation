import { Fragment, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { createHealthRecord, getDocuments, getHealthRecords, getHorses, reviewHorse, submitHorse, uploadDocument } from "../api/horseApi";
import { useAuth } from "../context/AuthContext";

const HorseListPage = () => {
  const auth = useAuth();
  const [horses, setHorses] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [submittingHorseId, setSubmittingHorseId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedHorseId, setSelectedHorseId] = useState<number | null>(null);
  const [healthRecords, setHealthRecords] = useState<Record<number, any[]>>({});
  const [documents, setDocuments] = useState<Record<number, any[]>>({});
  const [recordForm, setRecordForm] = useState<Record<number, any>>({});
  const [recordSavingHorseId, setRecordSavingHorseId] = useState<number | null>(null);
  const [uploadingHorseId, setUploadingHorseId] = useState<number | null>(null);
  const [reviewNotes, setReviewNotes] = useState<Record<number, string>>({});
  const [selectedFiles, setSelectedFiles] = useState<Record<number, File | null>>({});
  const [selectedDocumentTypes, setSelectedDocumentTypes] = useState<Record<number, string>>({});
  const [recordFiles, setRecordFiles] = useState<Record<number, File | null>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalHorses, setTotalHorses] = useState(0);
  const pageSize = 20;

  const refreshHorses = async (query = "", page = 1) => {
    if (!auth.token) return;
    try {
      const offset = (page - 1) * pageSize;
      const data = await getHorses(auth.token, query, pageSize, offset);
      setHorses(data.data || []);
      setTotalPages(data.pagination?.totalPages || 1);
      setTotalHorses(data.pagination?.total || 0);
      setCurrentPage(page);
    } catch (err: any) {
      setError(err.message);
    }
  };

  useEffect(() => {
    refreshHorses(searchTerm, 1);
  }, [auth.token, searchTerm]);

  const filteredHorses = horses;

  const getLatestSubmission = (horse: any) => {
    return horse.submissions?.[0] || null;
  };

  const handleSubmit = async (horseId: number) => {
    if (!auth.token) return;
    setError("");
    setSubmittingHorseId(horseId);
    try {
      await submitHorse(auth.token, horseId);
      await refreshHorses(searchTerm, currentPage);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmittingHorseId(null);
    }
  };

  const handleReview = async (horseId: number, decision: "UNDER_REVIEW" | "APPROVED" | "REJECTED") => {
    if (!auth.token) return;
    setError("");
    setSubmittingHorseId(horseId);
    try {
      const notes = reviewNotes[horseId] || (decision === "REJECTED" ? "Review rejected by federation admin" : decision === "APPROVED" ? "Review approved by federation admin" : "Marked under review by federation admin");
      await reviewHorse(auth.token, horseId, decision, notes);
      await refreshHorses(searchTerm, currentPage);
      setReviewNotes((prev) => ({ ...prev, [horseId]: "" }));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmittingHorseId(null);
    }
  };

  const toggleHealthRecords = async (horseId: number) => {
    if (!auth.token) return;
    if (selectedHorseId === horseId) {
      setSelectedHorseId(null);
      return;
    }

    setSelectedHorseId(horseId);
    try {
      if (!healthRecords[horseId]) {
        const data = await getHealthRecords(auth.token, horseId);
        setHealthRecords((prev) => ({ ...prev, [horseId]: data.data || [] }));
      }
      if (!documents[horseId]) {
        const docData = await getDocuments(auth.token, horseId);
        setDocuments((prev) => ({ ...prev, [horseId]: docData.data || [] }));
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleRecordInput = (horseId: number, field: string, value: string) => {
    setRecordForm((prev) => ({
      ...prev,
      [horseId]: {
        ...(prev[horseId] || {}),
        [field]: value,
      },
    }));
  };

  const handleCreateRecord = async (horseId: number) => {
    if (!auth.token) return;
    setError("");
    setRecordSavingHorseId(horseId);

    try {
      const payload = recordForm[horseId] || {};
      const attachment = recordFiles[horseId] || undefined;
      await createHealthRecord(auth.token, horseId, payload, attachment);
      setRecordForm((prev) => ({ ...prev, [horseId]: {} }));
      setRecordFiles((prev) => ({ ...prev, [horseId]: null }));
      const data = await getHealthRecords(auth.token, horseId);
      setHealthRecords((prev) => ({ ...prev, [horseId]: data.data || [] }));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setRecordSavingHorseId(null);
    }
  };

  const handleRecordFileChange = (horseId: number, file?: File) => {
    setRecordFiles((prev) => ({ ...prev, [horseId]: file || null }));
  };

  const handleDocumentTypeChange = (horseId: number, type: string) => {
    setSelectedDocumentTypes((prev) => ({ ...prev, [horseId]: type }));
  };

  const handleFileChange = (horseId: number, file?: File) => {
    setSelectedFiles((prev) => ({ ...prev, [horseId]: file || null }));
  };

  const handleUploadDocument = async (horseId: number) => {
    if (!auth.token) return;
    const file = selectedFiles[horseId];
    if (!file) return setError("Please select a file to upload.");
    setError("");
    setUploadingHorseId(horseId);
    try {
      const type = selectedDocumentTypes[horseId] || "OTHER";
      await uploadDocument(auth.token, horseId, file, type);
      setSelectedFiles((prev) => ({ ...prev, [horseId]: null }));
      setSelectedDocumentTypes((prev) => ({ ...prev, [horseId]: "" }));
      const docData = await getDocuments(auth.token, horseId);
      setDocuments((prev) => ({ ...prev, [horseId]: docData.data || [] }));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploadingHorseId(null);
    }
  };

  return (
    <div className="mx-auto my-16 max-w-6xl rounded-3xl border border-slate-200 bg-white p-8 shadow-lg">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Horse Registry</h1>
          <p className="mt-2 text-slate-500">Review existing horse registrations and track submission status.</p>
        </div>
      </div>
      {error && <p className="mt-6 text-sm text-red-600">{error}</p>}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <input
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search by name, registration number, or microchip"
          className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-slate-200"
        />
      </div>
      <div className="mt-8 overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-sm font-semibold text-slate-700">Name</th>
              <th className="px-4 py-3 text-sm font-semibold text-slate-700">Microchip</th>
              <th className="px-4 py-3 text-sm font-semibold text-slate-700">Registration</th>
              <th className="px-4 py-3 text-sm font-semibold text-slate-700">Status</th>
              <th className="px-4 py-3 text-sm font-semibold text-slate-700">Club</th>
          <th className="px-4 py-3 text-sm font-semibold text-slate-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filteredHorses.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-500">
                  No horses found. Create a new registration from the dashboard.
                </td>
              </tr>
            ) : (
              filteredHorses.map((horse) => {
                const canSubmit = horse.status === "DRAFT" || horse.status === "REJECTED";
                return (
                  <Fragment key={horse.id}>
                    <tr>
                      <td className="px-4 py-4 text-sm text-slate-700">
                        <div className="flex items-center gap-3">
                          {horse.documents?.find((d: any) => d.type === "PHOTO") ? (
                            <img
                              src={`${import.meta.env.VITE_API_BASE ? import.meta.env.VITE_API_BASE.replace(/\/api\/v1$/, "") : ""}${horse.documents.find((d: any) => d.type === "PHOTO").filePath}`}
                              alt={horse.name}
                              className="h-9 w-9 rounded-full object-cover border border-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-[#111a50]">
                              {horse.name.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <Link to={`/horses/${horse.id}`} className="font-medium text-navy-800 underline hover:text-navy-600">
                            {horse.name}
                          </Link>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-700">{horse.microchipId}</td>
                      <td className="px-4 py-4 text-sm text-slate-700">{horse.registrationNumber || "TBD"}</td>
                      <td className="px-4 py-4 text-sm">
                        <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
                          horse.status === "APPROVED" ? "bg-emerald-100 text-emerald-700" :
                          horse.status === "REJECTED" ? "bg-rose-100 text-rose-700" :
                          horse.status === "UNDER_REVIEW" ? "bg-amber-100 text-amber-700" :
                          horse.status === "SUBMITTED" ? "bg-blue-100 text-blue-700" :
                          "bg-slate-100 text-slate-600"
                        }`}>{horse.status.replace("_", " ")}</span>
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-700">{horse.club?.name || "Unknown"}</td>
                      <td className="px-4 py-4 text-sm text-slate-700">
                                <div className="flex flex-col gap-2 sm:flex-row">
                          <button
                            type="button"
                            onClick={() => toggleHealthRecords(horse.id)}
                            className="rounded-2xl border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-100"
                          >
                            {selectedHorseId === horse.id ? "Hide records" : "Health records"}
                          </button>
                          {canSubmit && (
                            <Link
                              to={`/horses/${horse.id}/edit`}
                              className="rounded-2xl border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-100"
                            >
                              Edit
                            </Link>
                          )}
                          {auth.user?.role === "FEDERATION_ADMIN" && (horse.status === "SUBMITTED" || horse.status === "UNDER_REVIEW") ? (
                            <div className="flex flex-col gap-3">
                              <textarea
                                value={reviewNotes[horse.id] || ""}
                                onChange={(event) => setReviewNotes((prev) => ({ ...prev, [horse.id]: event.target.value }))}
                                placeholder="Add review notes (optional)"
                                rows={2}
                                className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-3 py-2"
                              />
                              <div className="flex flex-col gap-2 sm:flex-row">
                                {horse.status === "SUBMITTED" && (
                                  <button
                                    type="button"
                                    onClick={() => handleReview(horse.id, "UNDER_REVIEW")}
                                    disabled={submittingHorseId === horse.id}
                                    className="rounded-2xl bg-[#111a50] px-4 py-2 text-white hover:bg-[#1e2e70] disabled:cursor-not-allowed disabled:opacity-50"
                                  >
                                    {submittingHorseId === horse.id ? "Processing..." : "Mark Under Review"}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleReview(horse.id, "APPROVED")}
                                  disabled={submittingHorseId === horse.id}
                                  className="rounded-2xl bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {submittingHorseId === horse.id ? "Processing..." : "Approve"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleReview(horse.id, "REJECTED")}
                                  disabled={submittingHorseId === horse.id}
                                  className="rounded-2xl bg-rose-600 px-4 py-2 text-white hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {submittingHorseId === horse.id ? "Processing..." : "Reject"}
                                </button>
                              </div>
                            </div>
                          ) : canSubmit ? (
                            <button
                              type="button"
                              disabled={submittingHorseId === horse.id}
                              onClick={() => handleSubmit(horse.id)}
                              className="rounded-2xl bg-crimson-600 px-4 py-2 text-white transition hover:bg-crimson-500 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {submittingHorseId === horse.id ? "Submitting..." : "Submit"}
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                    {selectedHorseId === horse.id ? (
                      <tr>
                        <td colSpan={6} className="bg-slate-50 px-4 py-4">
                          <div className="rounded-2xl border border-slate-200 bg-white p-4">
                            <div className="flex items-center justify-between">
                              <h3 className="text-sm font-semibold text-slate-800">Health record history</h3>
                              <span className="text-xs text-slate-500">{healthRecords[horse.id]?.length || 0} records</span>
                            </div>
                            <div className="mt-4 grid gap-4 md:grid-cols-2">
                              <div className="space-y-3">
                                <select
                                  value={recordForm[horse.id]?.recordType || ""}
                                  onChange={(event) => handleRecordInput(horse.id, "recordType", event.target.value)}
                                  className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-3 py-2"
                                >
                                  <option value="">Select record type</option>
                                  <option value="VACCINATION">Vaccination</option>
                                  <option value="INJURY">Injury</option>
                                  <option value="TREATMENT">Treatment</option>
                                  <option value="CHECKUP">Check-up</option>
                                  <option value="OTHER">Other</option>
                                </select>
                                <input
                                  type="date"
                                  value={recordForm[horse.id]?.date || ""}
                                  onChange={(event) => handleRecordInput(horse.id, "date", event.target.value)}
                                  className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-3 py-2"
                                />
                                <input
                                  type="text"
                                  value={recordForm[horse.id]?.veterinarian || ""}
                                  onChange={(event) => handleRecordInput(horse.id, "veterinarian", event.target.value)}
                                  placeholder="Veterinarian"
                                  className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-3 py-2"
                                />
                              </div>
                              <div className="space-y-3">
                                <textarea
                                  value={recordForm[horse.id]?.description || ""}
                                  onChange={(event) => handleRecordInput(horse.id, "description", event.target.value)}
                                  placeholder="Add notes for this record"
                                  className="min-h-32 w-full rounded-2xl border border-slate-300 bg-slate-50 px-3 py-2"
                                />
                                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                                  <button
                                    type="button"
                                    onClick={() => handleCreateRecord(horse.id)}
                                    disabled={recordSavingHorseId === horse.id}
                                    className="rounded-2xl bg-navy-900 px-4 py-2 text-white hover:bg-navy-700 disabled:cursor-not-allowed disabled:opacity-50"
                                  >
                                    {recordSavingHorseId === horse.id ? "Saving..." : "Add record"}
                                  </button>
                                  <div className="flex flex-col gap-2 min-w-0 sm:w-72">
                                    <label className="block text-sm font-medium text-slate-700">Attachment</label>
                                    <input
                                      type="file"
                                      accept="image/*,application/pdf"
                                      onChange={(e) => handleRecordFileChange(horse.id, e.target.files ? e.target.files[0] : undefined)}
                                      className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-3 py-2"
                                    />
                                    {recordFiles[horse.id] ? (
                                      <p className="text-xs text-slate-500">Selected: {recordFiles[horse.id]?.name}</p>
                                    ) : (
                                      <p className="text-xs text-slate-500">Optional attachment for this record.</p>
                                    )}
                                  </div>
                                  <div className="space-y-2 min-w-0 sm:w-64">
                                    <label className="block text-sm font-medium text-slate-700">Document type</label>
                                    <select
                                      value={selectedDocumentTypes[horse.id] || ""}
                                      onChange={(e) => handleDocumentTypeChange(horse.id, e.target.value)}
                                      className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-3 py-2"
                                    >
                                      <option value="">Select type</option>
                                      <option value="PHOTO">Horse photo</option>
                                      <option value="MICROCHIP_CERTIFICATE">Microchip certificate</option>
                                      <option value="VET_CERTIFICATE">Veterinary certificate</option>
                                      <option value="OWNERSHIP_DOCUMENT">Ownership document</option>
                                      <option value="OTHER">Other</option>
                                    </select>
                                  </div>
                                  <label className="relative inline-flex min-w-0 items-center">
                                    <input
                                      type="file"
                                      accept="image/*,application/pdf"
                                      onChange={(e) => handleFileChange(horse.id, e.target.files ? e.target.files[0] : undefined)}
                                      className="hidden"
                                    />
                                    <span className="rounded-2xl border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-100 cursor-pointer whitespace-nowrap">Choose file</span>
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() => handleUploadDocument(horse.id)}
                                    className="rounded-2xl bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-500 whitespace-nowrap"
                                  >
                                    Upload document
                                  </button>
                                </div>
                              </div>
                            </div>
                              <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                              <h4 className="text-sm font-semibold text-slate-800">Latest submission</h4>
                              {getLatestSubmission(horse) ? (
                                <div className="mt-3 space-y-2">
                                  <p className="text-sm text-slate-700">
                                    <span className="font-semibold">Status:</span> {getLatestSubmission(horse).status}
                                  </p>
                                  <p className="text-sm text-slate-700">
                                    <span className="font-semibold">Date:</span> {new Date(getLatestSubmission(horse).submittedAt).toLocaleString()}
                                  </p>
                                  <p className="text-sm text-slate-700">
                                    <span className="font-semibold">Notes:</span> {getLatestSubmission(horse).reviewNotes || "No notes provided."}
                                  </p>
                                </div>
                              ) : (
                                <p className="mt-3 text-sm text-slate-500">No submission history available.</p>
                              )}
                            </div>
                            <div className="mt-4 space-y-3">
                              {healthRecords[horse.id]?.length ? (
                                healthRecords[horse.id].map((record) => (
                                  <div key={record.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <span className="text-sm font-semibold text-slate-800">{record.recordType}</span>
                                      <span className="text-xs text-slate-500">{new Date(record.date).toLocaleDateString()}</span>
                                    </div>
                                    <p className="mt-2 text-sm text-slate-600">{record.description}</p>
                                    {record.veterinarian && <p className="mt-1 text-xs text-slate-500">Veterinarian: {record.veterinarian}</p>}
                                    {record.attachment ? (
                                      <a
                                        href={`${import.meta.env.VITE_API_BASE ? import.meta.env.VITE_API_BASE.replace(/\/api\/v1$/, "") : ""}${record.attachment}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="mt-2 inline-block text-sm text-slate-900 underline"
                                      >
                                        Download attachment
                                      </a>
                                    ) : null}
                                  </div>
                                ))
                              ) : (
                                <p className="text-sm text-slate-500">No health records yet.</p>
                              )}
                            </div>
                            <div className="mt-6">
                              <h4 className="text-sm font-semibold text-slate-800">Uploaded documents</h4>
                              {documents[horse.id]?.length ? (
                                <div className="mt-3 space-y-2">
                                  {documents[horse.id].map((doc) => (
                                    <div key={doc.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                                      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                                        <div>
                                          <p className="text-sm font-semibold text-slate-900">{doc.fileName}</p>
                                          <p className="text-xs text-slate-500">{doc.type}</p>
                                        </div>
                                        <a href={`${import.meta.env.VITE_API_BASE ? import.meta.env.VITE_API_BASE.replace(/\/api\/v1$/, "") : ""}${doc.filePath}`} target="_blank" rel="noreferrer" className="text-sm text-slate-900 underline">View</a>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <p className="mt-3 text-sm text-slate-500">No documents uploaded yet.</p>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    ) : null}
                  </Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <div className="mt-8 flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="text-sm text-slate-600">
          Showing <span className="font-semibold">{horses.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}</span> to <span className="font-semibold">{Math.min(currentPage * pageSize, totalHorses)}</span> of <span className="font-semibold">{totalHorses}</span> horses
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => refreshHorses(searchTerm, currentPage - 1)}
            disabled={currentPage === 1}
            className="rounded-2xl border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => refreshHorses(searchTerm, page)}
                className={`rounded-lg px-3 py-1 text-sm font-medium transition ${
                  currentPage === page
                    ? "bg-[#111a50] text-white"
                    : "border border-slate-300 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {page}
              </button>
            ))}
          </div>
          <button
            onClick={() => refreshHorses(searchTerm, currentPage + 1)}
            disabled={currentPage === totalPages}
            className="rounded-2xl border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default HorseListPage;
