"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import ConfirmDialog from "@/components/ConfirmDialog";
import { EmptyState } from "@/components/DashboardShell";
import { apiFetch, type Category } from "@/lib/api";

const inputCls =
  "w-full rounded-full border border-border/60 bg-background px-4 py-3 text-sm outline-none focus:border-primary";
const btnPrimary =
  "rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition hover:opacity-90 disabled:opacity-50";
const btnGhost =
  "rounded-full bg-secondary px-4 py-2 text-sm font-bold transition hover:opacity-80 disabled:opacity-50";

export default function AdminCategoriesClient() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [editing, setEditing] = useState<Category | null>(null);
  const [busy, setBusy] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Category | null>(null);

  const load = useCallback(async () => {
    try {
      const d = await apiFetch<{ items: Category[] }>(
        "/api/categories?includeInactive=true",
      );
      setCategories(d.items);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load categories");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const resetForm = () => {
    setName("");
    setDescription("");
    setImage("");
    setEditing(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (editing) {
        await apiFetch(`/api/categories/${editing._id}`, {
          method: "PATCH",
          body: JSON.stringify({ name, description, image }),
        });
        toast.success("Category updated");
      } else {
        await apiFetch("/api/categories", {
          method: "POST",
          body: JSON.stringify({ name, description, image }),
        });
        toast.success("Category created");
      }
      resetForm();
      void load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (c: Category) => {
    try {
      await apiFetch(`/api/categories/${c._id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: c.isActive === false }),
      });
      void load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    }
  };

  const remove = async (id: string) => {
    try {
      await apiFetch(`/api/categories/${id}`, { method: "DELETE" });
      toast.success("Category deleted");
      void load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    }
  };

  const startEdit = (c: Category) => {
    setEditing(c);
    setName(c.name);
    setDescription(c.description || "");
    setImage(c.image || "");
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={submit}
        className="rounded-[1.75rem] border border-border/60 bg-card p-6"
      >
        <h2 className="font-heading text-lg font-bold">
          {editing ? "Edit category" : "New category"}
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <label className="text-sm font-bold">
            Name
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`${inputCls} mt-1.5`}
              placeholder="e.g. Electronics"
            />
          </label>
          <label className="text-sm font-bold">
            Description
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={`${inputCls} mt-1.5`}
              placeholder="Short description"
            />
          </label>
          <label className="text-sm font-bold">
            Image URL
            <input
              value={image}
              onChange={(e) => setImage(e.target.value)}
              className={`${inputCls} mt-1.5`}
              placeholder="https://…"
            />
          </label>
        </div>
        <div className="mt-5 flex gap-2">
          <button type="submit" disabled={busy} className={btnPrimary}>
            {busy ? "Saving…" : editing ? "Save changes" : "Create category"}
          </button>
          {editing && (
            <button type="button" onClick={resetForm} className={btnGhost}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p className="text-muted-foreground">Loading categories…</p>
      ) : categories.length ? (
        <div className="overflow-x-auto rounded-[1.75rem] border border-border/60 bg-card p-5">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="text-xs uppercase text-muted-foreground">
                <th className="pb-2 pr-3">Name</th>
                <th className="pb-2 pr-3">Description</th>
                <th className="pb-2 pr-3">Active</th>
                <th className="pb-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c._id} className="border-t border-border/50">
                  <td className="py-3 pr-3 font-bold">{c.name}</td>
                  <td className="py-3 pr-3 text-muted-foreground">
                    {c.description || "—"}
                  </td>
                  <td className="py-3 pr-3">
                    <button
                      type="button"
                      onClick={() => toggleActive(c)}
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        c.isActive === false
                          ? "bg-secondary text-muted-foreground"
                          : "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200"
                      }`}
                    >
                      {c.isActive === false ? "Inactive" : "Active"}
                    </button>
                  </td>
                  <td className="py-3">
                    <span className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(c)}
                        className={`${btnGhost} flex items-center gap-1 px-3 py-1.5 text-xs`}
                      >
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(c)}
                        className="flex items-center gap-1 rounded-full bg-destructive/10 px-3 py-1.5 text-xs font-bold text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState text="No categories yet. Create the first one above." />
      )}
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={`Delete "${pendingDelete?.name ?? "category"}"?`}
        description="This category will be permanently removed. Categories still used by listings cannot be deleted."
        confirmLabel="Delete category"
        busy={busy}
        onCancel={() => setPendingDelete(null)}
        onConfirm={async () => {
          if (!pendingDelete) return;
          setBusy(true);
          await remove(pendingDelete._id);
          setPendingDelete(null);
          setBusy(false);
        }}
      />
    </div>
  );
}
