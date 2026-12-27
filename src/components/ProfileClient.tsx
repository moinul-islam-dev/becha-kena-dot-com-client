"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Avatar } from "@/components/shared/header/Avatar";
import { apiFetch, type SessionUser } from "@/lib/api";
import { refreshSession } from "@/lib/auth-client";

export type ProfileUser = SessionUser;

const inputCls =
  "w-full rounded-full border border-border/60 bg-background px-4 py-3 text-sm outline-none focus:border-primary";
const btnPrimary =
  "rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition hover:opacity-90 disabled:opacity-50";
const btnGhost =
  "rounded-full bg-secondary px-4 py-2 text-sm font-bold transition hover:opacity-80 disabled:opacity-50";

export default function ProfileClient({
  initialUser,
}: {
  initialUser: ProfileUser;
}) {
  const router = useRouter();
  const isSeller =
    initialUser.role === "seller" || initialUser.role === "vendor";
  const [name, setName] = useState(initialUser.name || "");
  const [phone, setPhone] = useState(initialUser.phone || "");
  const [address, setAddress] = useState(initialUser.address || "");
  const [businessName, setBusinessName] = useState(
    initialUser.businessName || "",
  );
  const [businessDescription, setBusinessDescription] = useState(
    initialUser.businessDescription || "",
  );
  const [preview, setPreview] = useState<string | null>(
    initialUser.image || null,
  );
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  // B-21: fields the user has edited this session. Background refreshes
  // (router.refresh()) must not clobber unsaved edits; only pristine fields
  // follow fresh server values. Dirty flags clear after a successful save.
  const [dirty, setDirty] = useState<ReadonlySet<string>>(new Set());
  const touch = (field: string) =>
    setDirty((prev) => (prev.has(field) ? prev : new Set(prev).add(field)));

  useEffect(() => {
    if (!dirty.has("name")) setName(initialUser.name || "");
    if (!dirty.has("phone")) setPhone(initialUser.phone || "");
    if (!dirty.has("address")) setAddress(initialUser.address || "");
    if (!dirty.has("businessName"))
      setBusinessName(initialUser.businessName || "");
    if (!dirty.has("businessDescription"))
      setBusinessDescription(initialUser.businessDescription || "");
    if (!dirty.has("image") && !file) setPreview(initialUser.image || null);
  }, [initialUser, dirty, file]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      let image = preview || undefined;
      if (file) {
        const form = new FormData();
        form.append("image", file);
        const d = await apiFetch<{ url: string }>("/api/upload/image", {
          method: "POST",
          body: form,
        });
        image = d.url;
        setPreview(d.url);
        setFile(null);
      }
      await apiFetch("/api/users/me/profile", {
        method: "PATCH",
        body: JSON.stringify({
          name,
          image,
          phone,
          address,
          ...(isSeller ? { businessName, businessDescription } : {}),
        }),
      });
      toast.success("Profile updated");
      setDirty(new Set());
      await refreshSession();
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={save}
      className="max-w-lg rounded-[1.75rem] border border-border/60 bg-card p-6"
    >
      <div className="flex items-center gap-4">
        <Avatar
          src={preview}
          name={name}
          email={initialUser.email}
          size="h-20 w-20"
        />
        <label className={`${btnGhost} cursor-pointer`}>
          Change photo
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                touch("image");
                setFile(f);
                setPreview(URL.createObjectURL(f));
              }
            }}
          />
        </label>
      </div>

      <label className="mt-5 block text-sm font-bold">
        Name
        <input
          value={name}
          onChange={(e) => {
            touch("name");
            setName(e.target.value);
          }}
          className={`${inputCls} mt-1.5`}
        />
      </label>

      <label className="mt-4 block text-sm font-bold">
        Email
        <input
          value={initialUser.email}
          disabled
          className={`${inputCls} mt-1.5 opacity-60`}
        />
      </label>

      <label className="mt-4 block text-sm font-bold">
        Phone
        <input
          value={phone}
          onChange={(e) => {
            touch("phone");
            setPhone(e.target.value);
          }}
          placeholder="01XXX-XXXXXX"
          className={`${inputCls} mt-1.5`}
        />
      </label>

      <label className="mt-4 block text-sm font-bold">
        Address
        <input
          value={address}
          onChange={(e) => {
            touch("address");
            setAddress(e.target.value);
          }}
          placeholder="House, road, area, city"
          className={`${inputCls} mt-1.5`}
        />
      </label>

      {isSeller && (
        <>
          <label className="mt-4 block text-sm font-bold">
            Business Name
            <input
              value={businessName}
              onChange={(e) => {
                touch("businessName");
                setBusinessName(e.target.value);
              }}
              className={`${inputCls} mt-1.5`}
            />
          </label>
          <label className="mt-4 block text-sm font-bold">
            Business Description
            <textarea
              value={businessDescription}
              onChange={(e) => {
                touch("businessDescription");
                setBusinessDescription(e.target.value);
              }}
              rows={3}
              placeholder="What do you sell? How long have you been trading?"
              className="mt-1.5 w-full rounded-3xl border border-border/60 bg-background px-4 py-3 text-sm outline-none focus:border-primary"
            />
          </label>
        </>
      )}

      <p className="mt-4 text-sm text-muted-foreground">
        Role:{" "}
        <b className="capitalize text-foreground">
          {initialUser.role === "vendor" ? "seller" : initialUser.role}
        </b>
        {isSeller && initialUser.sellerStatus && (
          <>
            {" "}
            · Seller status:{" "}
            <b className="capitalize text-foreground">
              {initialUser.sellerStatus}
            </b>
          </>
        )}
      </p>
      <button type="submit" disabled={busy} className={`${btnPrimary} mt-5`}>
        {busy ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
