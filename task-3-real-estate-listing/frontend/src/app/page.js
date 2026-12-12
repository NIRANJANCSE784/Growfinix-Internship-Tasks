"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Bath,
  BedDouble,
  Building2,
  CloudUpload,
  MapPin,
  Maximize2,
  Plus,
  Search,
  Trash2,
  X,
  CheckCircle2,
  ImagePlus,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5003";
const TYPES = ["All", "Villa", "Penthouse", "Apartment", "Studio"];

export default function RealEstatePage() {
  const [properties, setProperties] = useState([]);
  const [activeStorage, setActiveStorage] = useState("local-bucket");
  const [typeFilter, setTypeFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("browse"); // "browse" | "admin"
  const [selectedProperty, setSelectedProperty] = useState(null);

  // Admin upload form state
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [price, setPrice] = useState("");
  const [type, setType] = useState("Villa");
  const [bedrooms, setBedrooms] = useState(3);
  const [bathrooms, setBathrooms] = useState(3);
  const [areaSqft, setAreaSqft] = useState(2400);
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (typeFilter !== "All") params.set("type", typeFilter);
      if (search.trim()) params.set("search", search.trim());
      const res = await fetch(`${API_URL}/api/properties?${params.toString()}`);
      const data = await res.json();
      setProperties(data.properties || []);
      if (data.activeStorageProvider) setActiveStorage(data.activeStorageProvider);
    } catch {
      setError("Failed to fetch property listings from backend.");
    } finally {
      setLoading(false);
    }
  }, [typeFilter, search]);

  useEffect(() => {
    const t = setTimeout(fetchProperties, 150);
    return () => clearTimeout(t);
  }, [fetchProperties]);

  function handleFileSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function handleAdminUpload(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!imageFile) {
      setError("Please select a property image to upload to the storage bucket.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("location", location);
      formData.append("price", price);
      formData.append("type", type);
      formData.append("bedrooms", String(bedrooms));
      formData.append("bathrooms", String(bathrooms));
      formData.append("areaSqft", String(areaSqft));
      formData.append("description", description);
      formData.append("image", imageFile);

      const res = await fetch(`${API_URL}/api/properties`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed.");
        return;
      }

      setMessage(`Published "${data.property.title}" via ${data.property.storageProvider}!`);
      setTitle("");
      setLocation("");
      setPrice("");
      setDescription("");
      setImageFile(null);
      setImagePreview("");
      setViewMode("browse");
      await fetchProperties();
    } catch {
      setError("Network error during upload.");
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id) {
    await fetch(`${API_URL}/api/properties/${id}`, { method: "DELETE" });
    setSelectedProperty(null);
    await fetchProperties();
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/75 backdrop-blur-md sticky top-0 z-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-500 to-rose-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Building2 className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Growfinix Estates</h1>
              <p className="text-xs text-slate-400">
                Next.js + Node.js • Storage Provider:{" "}
                <span className="text-amber-300 font-medium">{activeStorage}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-slate-950 p-1 border border-slate-800">
            <button
              onClick={() => setViewMode("browse")}
              className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition ${
                viewMode === "browse"
                  ? "bg-amber-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Browse Listings ({properties.length})
            </button>
            <button
              onClick={() => setViewMode("admin")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition ${
                viewMode === "admin"
                  ? "bg-amber-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Plus className="h-4 w-4" />
              Admin Upload
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {message && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        {viewMode === "admin" ? (
          <section className="mx-auto max-w-2xl rounded-2xl border border-slate-800 bg-slate-900/80 p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center gap-3 mb-6">
              <CloudUpload className="h-6 w-6 text-amber-400" />
              <div>
                <h2 className="text-xl font-bold text-white">Upload New Property Listing</h2>
                <p className="text-xs text-slate-400">
                  Image streams through Multer directly into Cloudinary / AWS S3 / Storage Bucket.
                </p>
              </div>
            </div>

            <form onSubmit={handleAdminUpload} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Property Title</label>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Azure Bay Courtyard Villa"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Location</label>
                  <input
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Candolim, Goa"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Price</label>
                  <input
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="₹4.20 Cr"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Property Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
                  >
                    {TYPES.filter((t) => t !== "All").map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Bedrooms</label>
                  <input
                    type="number"
                    min={1}
                    value={bedrooms}
                    onChange={(e) => setBedrooms(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Bathrooms</label>
                  <input
                    type="number"
                    min={1}
                    value={bathrooms}
                    onChange={(e) => setBathrooms(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Area (Sqft)</label>
                  <input
                    type="number"
                    min={200}
                    value={areaSqft}
                    onChange={(e) => setAreaSqft(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Highlights, neighborhood perks, amenities..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Property Photo</label>
                <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 bg-slate-950/60 p-6 cursor-pointer hover:border-amber-500/60 transition">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Property preview"
                      className="max-h-48 rounded-xl object-cover"
                    />
                  ) : (
                    <>
                      <ImagePlus className="h-8 w-8 text-amber-400 mb-2" />
                      <span className="text-sm font-medium text-slate-200">
                        Click to upload property image
                      </span>
                      <span className="text-xs text-slate-500 mt-1">PNG, JPG, WEBP up to 5MB</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={uploading}
                className="w-full rounded-xl bg-amber-500 py-3 text-sm font-bold text-slate-950 hover:bg-amber-400 transition disabled:opacity-60"
              >
                {uploading ? "Uploading to Storage Bucket..." : "Publish Property Listing"}
              </button>
            </form>
          </section>
        ) : (
          <>
            {/* Search & Filter */}
            <section className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search city, neighborhood, or property..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-10 pr-4 py-2 text-sm text-white placeholder-slate-500"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {TYPES.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTypeFilter(t)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      typeFilter === t
                        ? "bg-amber-500 text-slate-950"
                        : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </section>

            {/* Dynamic Grid */}
            {loading ? (
              <div className="py-16 text-center text-slate-400">Fetching live property catalog...</div>
            ) : properties.length === 0 ? (
              <div className="py-16 text-center text-slate-400">No properties match your filter.</div>
            ) : (
              <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {properties.map((prop) => (
                  <article
                    key={prop.id}
                    onClick={() => setSelectedProperty(prop)}
                    className="group cursor-pointer overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80 hover:border-amber-500/50 transition shadow-xl"
                  >
                    <div className="relative h-52 overflow-hidden bg-slate-950">
                      <img
                        src={prop.imageUrl}
                        alt={prop.title}
                        className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      <span className="absolute top-3 left-3 rounded-full bg-slate-950/85 border border-slate-700 px-3 py-1 text-xs font-semibold text-amber-300">
                        {prop.type}
                      </span>
                      <span className="absolute bottom-3 right-3 rounded-lg bg-amber-500 px-3 py-1 text-sm font-bold text-slate-950 shadow">
                        {prop.price}
                      </span>
                    </div>
                    <div className="p-5 space-y-3">
                      <div>
                        <h3 className="text-lg font-bold text-white group-hover:text-amber-300 transition">
                          {prop.title}
                        </h3>
                        <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                          <MapPin className="h-3.5 w-3.5 text-amber-400" />
                          {prop.location}
                        </p>
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-2">{prop.description}</p>
                      <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs text-slate-300">
                        <span className="flex items-center gap-1">
                          <BedDouble className="h-3.5 w-3.5 text-slate-400" /> {prop.bedrooms} Beds
                        </span>
                        <span className="flex items-center gap-1">
                          <Bath className="h-3.5 w-3.5 text-slate-400" /> {prop.bathrooms} Baths
                        </span>
                        <span className="flex items-center gap-1">
                          <Maximize2 className="h-3.5 w-3.5 text-slate-400" /> {prop.areaSqft} sqft
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </section>
            )}
          </>
        )}
      </main>

      {/* Property Detail Modal */}
      {selectedProperty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
            <div className="relative h-64 bg-slate-950">
              <img
                src={selectedProperty.imageUrl}
                alt={selectedProperty.title}
                className="h-full w-full object-cover"
              />
              <button
                onClick={() => setSelectedProperty(null)}
                className="absolute top-3 right-3 rounded-full bg-slate-950/80 p-2 text-white hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                    {selectedProperty.type} • {selectedProperty.storageProvider}
                  </span>
                  <h2 className="text-2xl font-bold text-white mt-0.5">{selectedProperty.title}</h2>
                  <p className="text-sm text-slate-400 flex items-center gap-1 mt-1">
                    <MapPin className="h-4 w-4 text-amber-400" />
                    {selectedProperty.location}
                  </p>
                </div>
                <div className="text-2xl font-extrabold text-amber-400">{selectedProperty.price}</div>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{selectedProperty.description}</p>
              <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                <div className="flex gap-5 text-sm text-slate-300">
                  <span>{selectedProperty.bedrooms} Bedrooms</span>
                  <span>{selectedProperty.bathrooms} Bathrooms</span>
                  <span>{selectedProperty.areaSqft} Sqft</span>
                </div>
                <button
                  onClick={() => handleDelete(selectedProperty.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/15"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
