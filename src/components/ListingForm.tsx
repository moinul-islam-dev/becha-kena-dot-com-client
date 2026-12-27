"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  apiFetch,
  type Category,
  FALLBACK_IMAGE,
  LISTING_CONDITIONS,
  type Listing,
} from "@/lib/api";

const inputCls =
  "w-full rounded-full border border-border/60 bg-background px-4 py-3 text-sm outline-none focus:border-primary";
const btnPrimary =
  "rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition hover:opacity-90 disabled:opacity-50";
const btnGhost =
  "rounded-full bg-secondary px-4 py-2 text-sm font-bold transition hover:opacity-80 disabled:opacity-50";

// Create + edit listing form for approved sellers. New listings start as
// pending admin approval; material edits to live listings re-enter review.
export default function ListingForm({
  initial,
  onDone,
  onCancel,
}: {
  initial?: Listing;
  onDone: () => void;
  onCancel?: () => void;
}) {
  const [title, setTitle] = useState(initial?.title || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [price, setPrice] = useState(initial ? String(initial.price) : "");
  const [categoryId, setCategoryId] = useState(initial?.categoryId || "");
  const [condition, setCondition] = useState(initial?.condition || "used");
  const [location, setLocation] = useState(initial?.location || "");
  const [images, setImages] = useState<string[]>(initial?.images || []);
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    apiFetch<{ items: Category[] }>("/api/categories")
      .then((d) => {
        setCategories(d.items);
        if (!initial?.categoryId && d.items[0]) setCategoryId(d.items[0]._id);
      })
      .catch(() => setCategories([]));
  }, [initial?.categoryId]);

  const upload = async (file: File) => {
    setUploading(true);
    try {
      const form = new FormData();
      form.append("image", file);
      const d = await apiFetch<{ url: string }>("/api/upload/image", {
        method: "POST",
        body: form,
      });
      setImages((prev) => [...prev, d.url].slice(0, 8));
      toast.success("Image uploaded");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const addImageUrl = () => {
    const url = imageUrl.trim();
    if (!url) return;
    setImages((prev) => [...prev, url].slice(0, 8));
    setImageUrl("");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const body = {
      title,
      description,
      price: +price,
      categoryId,
      condition,
      location,
      images,
    };
    try {
      if (initial) {
        await apiFetch(`/api/listings/${initial._id}`, {
          method: "PATCH",
          body: JSON.stringify(body),
        });
        toast.success("Listing updated — sent for re-approval if it was live");
      } else {
        await apiFetch("/api/listings", {
          method: "POST",
          body: JSON.stringify(body),
        });
        toast.success("Listing submitted for admin approval");
      }
      onDone();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="rounded-[1.75rem] border border-border/60 bg-card p-6"
    >
      <h3 className="font-heading text-xl font-bold">
        {initial ? "Edit listing" : "Create a new listing"}
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">
        New listings start as <b>pending</b> and appear publicly only after
        admin approval.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-bold">
          Title
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`${inputCls} mt-1.5`}
            placeholder="e.g. iPhone 13 — 128GB, battery 89%"
          />
        </label>
        <label className="text-sm font-bold">
          Price ($)
          <input
            required
            type="number"
            step="0.01"
            min="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className={`${inputCls} mt-1.5`}
            placeholder="249.99"
          />
        </label>
      </div>

      <label className="mt-4 block text-sm font-bold">
        Description
        <textarea
          required
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-1.5 w-full rounded-3xl border border-border/60 bg-background px-4 py-3 text-sm outline-none focus:border-primary"
          placeholder="Condition details, accessories included, reason for selling…"
        />
      </label>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <label className="text-sm font-bold">
          Category
          <select
            required
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className={`${inputCls} mt-1.5`}
          >
            <option value="" disabled>
              Select category
            </option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-bold">
          Condition
          <select
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            className={`${inputCls} mt-1.5`}
          >
            {LISTING_CONDITIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-bold">
          Location
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className={`${inputCls} mt-1.5`}
            placeholder="e.g. Dhaka"
          />
        </label>
      </div>

      <div className="mt-4">
        <span className="text-sm font-bold">Images (up to 8)</span>
        <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
          <input
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className={inputCls}
            placeholder="Paste image URL or upload below"
          />
          <button
            type="button"
            onClick={addImageUrl}
            className={`${btnGhost} shrink-0 py-3`}
          >
            Add URL
          </button>
          <label
            className={`${btnGhost} shrink-0 cursor-pointer py-3 text-center`}
          >
            {uploading ? "Uploading…" : "Upload image"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
            />
          </label>
        </div>
        {images.length > 0 && (
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {images.map((src, i) => (
              <div key={`${src}-${i}`} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`Product ${i + 1}`}
                  className="aspect-[4/3] w-full rounded-2xl object-cover"
                  onError={(e) => {
                    const t = e.currentTarget;
                    if (!t.dataset.fallback) {
                      t.dataset.fallback = "1";
                      t.src = FALLBACK_IMAGE;
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() =>
                    setImages((prev) => prev.filter((_, j) => j !== i))
                  }
                  aria-label="Remove image"
                  className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-destructive text-xs font-bold text-destructive-foreground"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 flex gap-2">
        <button
          type="submit"
          disabled={busy || uploading}
          className={btnPrimary}
        >
          {busy ? "Saving…" : initial ? "Save changes" : "Submit for approval"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={btnGhost}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
