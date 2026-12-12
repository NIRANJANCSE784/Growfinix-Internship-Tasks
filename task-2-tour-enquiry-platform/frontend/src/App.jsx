import React, { useCallback, useEffect, useState } from "react";
import {
  Calendar,
  Compass,
  Edit3,
  Mail,
  MapPin,
  Phone,
  Plus,
  Search,
  Trash2,
  Users,
  X,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "";
const STATUSES = ["All", "New", "Contacted", "Quoted", "Booked", "Cancelled"];

const STATUS_STYLES = {
  New: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  Contacted: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  Quoted: "bg-purple-500/15 text-purple-300 border-purple-500/30",
  Booked: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  Cancelled: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

const EMPTY_FORM = {
  customerName: "",
  email: "",
  phone: "",
  destination: "",
  travelDate: "2027-01-15",
  guests: 2,
  budget: "₹75,000",
  status: "New",
  notes: "",
};

export default function App() {
  const [enquiries, setEnquiries] = useState([]);
  const [summary, setSummary] = useState({ total: 0, newCount: 0, bookedCount: 0, totalGuests: 0 });
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "All") params.set("status", statusFilter);
      if (search.trim()) params.set("search", search.trim());
      const res = await fetch(`${API_BASE}/api/enquiries?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch enquiries");
      const data = await res.json();
      setEnquiries(data.enquiries || []);
      setSummary(data.summary || { total: 0, newCount: 0, bookedCount: 0, totalGuests: 0 });
    } catch {
      setError("Unable to load tour enquiries from the REST API.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const timer = setTimeout(loadEnquiries, 150);
    return () => clearTimeout(timer);
  }, [loadEnquiries]);

  function openCreateModal() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEditModal(item) {
    setEditingId(item.id);
    setForm({
      customerName: item.customerName,
      email: item.email,
      phone: item.phone,
      destination: item.destination,
      travelDate: item.travelDate,
      guests: item.guests,
      budget: item.budget,
      status: item.status,
      notes: item.notes || "",
    });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const url = editingId
        ? `${API_BASE}/api/enquiries/${editingId}`
        : `${API_BASE}/api/enquiries`;
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save enquiry.");
        return;
      }
      setModalOpen(false);
      await loadEnquiries();
    } catch {
      setError("Network error while saving enquiry.");
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickStatus(id, nextStatus) {
    try {
      const res = await fetch(`${API_BASE}/api/enquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) await loadEnquiries();
    } catch {
      setError("Failed to update enquiry status.");
    }
  }

  async function handleDelete(id) {
    try {
      const res = await fetch(`${API_BASE}/api/enquiries/${id}`, {
        method: "DELETE",
      });
      if (res.ok) await loadEnquiries();
    } catch {
      setError("Failed to delete enquiry.");
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800/80 bg-slate-900/70 backdrop-blur-md sticky top-0 z-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-cyan-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Compass className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                Growfinix Tour Desk
              </h1>
              <p className="text-xs text-slate-400">
                Responsive Enquiry Management Dashboard • PostgreSQL CRUD
              </p>
            </div>
          </div>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 hover:bg-indigo-500 transition"
          >
            <Plus className="h-4 w-4" />
            New Enquiry
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* KPI Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard label="Total Enquiries" value={summary.total} icon={<Compass className="h-4 w-4 text-cyan-400" />} />
          <StatCard label="New Leads" value={summary.newCount} icon={<Sparkles className="h-4 w-4 text-sky-400" />} />
          <StatCard label="Confirmed Bookings" value={summary.bookedCount} icon={<CheckCircle2 className="h-4 w-4 text-emerald-400" />} />
          <StatCard label="Total Travellers" value={summary.totalGuests} icon={<Users className="h-4 w-4 text-purple-400" />} />
        </section>

        {/* Search + Filter Controls */}
        <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer, destination, or email..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-10 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {STATUSES.map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  statusFilter === st
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-800/80 text-slate-300 hover:bg-slate-800"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </section>

        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        {/* Desktop Data Table (hidden on mobile, visible md+) */}
        <section className="hidden md:block overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Destination</th>
                  <th className="px-5 py-3.5">Travel Date</th>
                  <th className="px-5 py-3.5">Guests / Budget</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-sm">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
                      Loading tour enquiries...
                    </td>
                  </tr>
                ) : enquiries.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
                      No enquiries match your current filter.
                    </td>
                  </tr>
                ) : (
                  enquiries.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-800/40 transition">
                      <td className="px-5 py-4">
                        <div className="font-semibold text-white">{item.customerName}</div>
                        <div className="text-xs text-slate-400">{item.email}</div>
                        <div className="text-xs text-slate-500">{item.phone}</div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-medium text-cyan-300 flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                          {item.destination}
                        </div>
                        {item.notes && (
                          <p className="text-xs text-slate-400 mt-0.5 max-w-xs truncate">{item.notes}</p>
                        )}
                      </td>
                      <td className="px-5 py-4 text-slate-300 font-mono text-xs">{item.travelDate}</td>
                      <td className="px-5 py-4">
                        <div className="text-slate-200">{item.guests} Guests</div>
                        <div className="text-xs text-emerald-400 font-medium">{item.budget}</div>
                      </td>
                      <td className="px-5 py-4">
                        <select
                          value={item.status}
                          onChange={(e) => handleQuickStatus(item.id, e.target.value)}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-semibold bg-slate-950 focus:outline-none ${
                            STATUS_STYLES[item.status] || ""
                          }`}
                        >
                          {STATUSES.filter((s) => s !== "All").map((st) => (
                            <option key={st} value={st} className="bg-slate-900 text-slate-100">
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => openEditModal(item)}
                            className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800 hover:text-white transition"
                            aria-label={`Edit ${item.customerName}`}
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="rounded-lg border border-rose-500/30 p-2 text-rose-400 hover:bg-rose-500/15 transition"
                            aria-label={`Delete ${item.customerName}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Mobile Card Layout (visible below md breakpoint) */}
        <section className="md:hidden space-y-3">
          {loading ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 text-center text-sm text-slate-400">
              Loading tour enquiries...
            </div>
          ) : enquiries.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 text-center text-sm text-slate-400">
              No enquiries match your current filter.
            </div>
          ) : (
            enquiries.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3 shadow-lg"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-semibold text-white">{item.customerName}</h2>
                    <p className="text-xs text-cyan-300 flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3.5 w-3.5" />
                      {item.destination}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      STATUS_STYLES[item.status] || ""
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    {item.travelDate}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-slate-400" />
                    {item.guests} Guests • <span className="text-emerald-400">{item.budget}</span>
                  </div>
                  <div className="flex items-center gap-1.5 col-span-2 text-slate-400">
                    <Mail className="h-3.5 w-3.5" />
                    {item.email}
                  </div>
                  <div className="flex items-center gap-1.5 col-span-2 text-slate-400">
                    <Phone className="h-3.5 w-3.5" />
                    {item.phone}
                  </div>
                </div>

                {item.notes && (
                  <p className="rounded-xl bg-slate-950/70 border border-slate-800 px-3 py-2 text-xs text-slate-300">
                    {item.notes}
                  </p>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                  <select
                    value={item.status}
                    onChange={(e) => handleQuickStatus(item.id, e.target.value)}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200"
                  >
                    {STATUSES.filter((s) => s !== "All").map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEditModal(item)}
                      className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="rounded-lg border border-rose-500/30 px-3 py-1.5 text-xs font-medium text-rose-300"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </section>
      </main>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <h2 className="text-lg font-bold text-white">
                {editingId ? "Edit Tour Enquiry" : "Add Tour Enquiry"}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <InputField
                  label="Customer Name"
                  required
                  value={form.customerName}
                  onChange={(v) => setForm({ ...form, customerName: v })}
                  placeholder="Ananya Deshmukh"
                />
                <InputField
                  label="Email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(v) => setForm({ ...form, email: v })}
                  placeholder="ananya@example.com"
                />
                <InputField
                  label="Phone"
                  required
                  value={form.phone}
                  onChange={(v) => setForm({ ...form, phone: v })}
                  placeholder="+91 98765 43210"
                />
                <InputField
                  label="Destination"
                  required
                  value={form.destination}
                  onChange={(v) => setForm({ ...form, destination: v })}
                  placeholder="Ladakh Expedition"
                />
                <InputField
                  label="Travel Date"
                  type="date"
                  required
                  value={form.travelDate}
                  onChange={(v) => setForm({ ...form, travelDate: v })}
                />
                <InputField
                  label="Guests"
                  type="number"
                  min={1}
                  required
                  value={form.guests}
                  onChange={(v) => setForm({ ...form, guests: Number(v) })}
                />
                <InputField
                  label="Budget"
                  value={form.budget}
                  onChange={(v) => setForm({ ...form, budget: v })}
                  placeholder="₹80,000"
                />
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  >
                    {STATUSES.filter((s) => s !== "All").map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Trip Notes</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Preferred hotel tier, airport transfers, special requests..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
                >
                  {saving ? "Saving..." : editingId ? "Update Enquiry" : "Create Enquiry"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, icon }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>{label}</span>
        {icon}
      </div>
      <div className="mt-2 text-2xl font-bold text-white">{value}</div>
    </div>
  );
}

function InputField({ label, value, onChange, type = "text", ...rest }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-300 mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
        {...rest}
      />
    </div>
  );
}
