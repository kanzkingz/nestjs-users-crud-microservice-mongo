"use client";

import { FormEvent, useEffect, useState } from "react";
import { api, Paginated, ROLES, STATUSES, User } from "@/lib/api";
import { useAuth } from "./auth-provider";

const LIMIT = 10;

/** List, search, create, edit and delete users of one role. */
export function UserManager({ title, role }: { title: string; role: string }) {
  const { user: me } = useAuth();
  const [data, setData] = useState<Paginated<User> | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<User | "new" | null>(null);
  // bump to re-fetch after a create / update / delete
  const [reloadKey, setReloadKey] = useState(0);
  const load = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams({ page: String(page), limit: String(LIMIT), role });
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    api<Paginated<User>>(`/users?${params}`)
      .then((result) => {
        if (cancelled) return;
        setError("");
        setData(result);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load users");
      });
    return () => {
      cancelled = true;
    };
  }, [page, role, search, status, reloadKey]);

  async function remove(user: User) {
    if (!confirm(`Delete "${user.username}"? This can't be undone.`)) return;
    try {
      await api(`/users/${user._id}`, { method: "DELETE" });
      load();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Delete failed");
    }
  }

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{title}</h1>
        <button
          onClick={() => setEditing("new")}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          New {role === "admin" ? "admin" : "user"}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <input
          type="search"
          placeholder="Search username, name or email"
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
          className="min-w-0 flex-1 rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm dark:border-white/20"
        />
        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className="rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm dark:border-white/20"
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="overflow-x-auto rounded-xl border border-black/10 dark:border-white/15">
        <table className="w-full text-left text-sm">
          <thead className="bg-black/[0.03] dark:bg-white/[0.05]">
            <tr>
              {["Username", "Name", "Email", "Roles", "Status", ""].map((h) => (
                <th key={h} className="px-3 py-2 font-medium whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-black/10 dark:divide-white/10">
            {data?.items.map((u) => (
              <tr key={u._id}>
                <td className="px-3 py-2 font-medium">{u.username}</td>
                <td className="px-3 py-2">{u.name || "—"}</td>
                <td className="px-3 py-2">{u.email || "—"}</td>
                <td className="px-3 py-2">{u.roles.join(", ")}</td>
                <td className="px-3 py-2">
                  <span
                    className={
                      u.status === "active"
                        ? "rounded bg-green-100 px-2 py-0.5 text-green-800 dark:bg-green-950 dark:text-green-300"
                        : "rounded bg-red-100 px-2 py-0.5 text-red-800 dark:bg-red-950 dark:text-red-300"
                    }
                  >
                    {u.status}
                  </span>
                </td>
                <td className="px-3 py-2 text-right whitespace-nowrap">
                  <button onClick={() => setEditing(u)} className="text-blue-600 hover:underline">
                    Edit
                  </button>
                  {u._id !== me._id && (
                    <button onClick={() => remove(u)} className="ml-3 text-red-600 hover:underline">
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {data && data.items.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-6 text-center opacity-60">
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="opacity-70">{data ? `${data.total} total` : "Loading…"}</span>
        <div className="flex items-center gap-2">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-md border border-black/15 px-3 py-1 disabled:opacity-40 dark:border-white/20"
          >
            Previous
          </button>
          <span className="tabular-nums">
            {page} / {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-md border border-black/15 px-3 py-1 disabled:opacity-40 dark:border-white/20"
          >
            Next
          </button>
        </div>
      </div>

      {editing && (
        <UserFormModal
          user={editing === "new" ? null : editing}
          defaultRole={role}
          isSelf={editing !== "new" && editing._id === me._id}
          canAssignRoles={me.roles.includes("superAdmin")}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </div>
  );
}

function UserFormModal({
  user,
  defaultRole,
  isSelf,
  canAssignRoles,
  onClose,
  onSaved,
}: {
  user: User | null;
  defaultRole: string;
  isSelf: boolean;
  canAssignRoles: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const isNew = !user;
  const showRoles = canAssignRoles && !isSelf;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const body: Record<string, unknown> = {
      name: form.get("name"),
      email: form.get("email") || undefined,
    };
    if (isNew) body.username = form.get("username");
    if (form.get("password")) body.password = form.get("password");
    if (!isSelf) body.status = form.get("status");
    if (showRoles) {
      const roles = form.getAll("roles");
      if (!roles.length) return setError("Pick at least one role");
      body.roles = roles;
    } else if (isNew) {
      body.roles = ["user"];
    }
    setSaving(true);
    try {
      await api(isNew ? "/users" : `/users/${user._id}`, {
        method: isNew ? "POST" : "PATCH",
        body: JSON.stringify(body),
      });
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  const input =
    "w-full rounded-md border border-black/15 bg-transparent px-3 py-2 dark:border-white/20";

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        onSubmit={onSubmit}
        className="max-h-full w-full max-w-md space-y-3 overflow-y-auto rounded-xl bg-background p-6 text-sm shadow-xl"
      >
        <h2 className="text-lg font-semibold">{isNew ? "New user" : `Edit ${user.username}`}</h2>
        {isNew && (
          <label className="block space-y-1">
            <span className="font-medium">Username</span>
            <input name="username" required pattern="[a-zA-Z0-9_]{4,20}" className={input} />
          </label>
        )}
        <label className="block space-y-1">
          <span className="font-medium">{isNew ? "Password" : "New password (optional)"}</span>
          <input
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required={isNew}
            className={input}
          />
        </label>
        <label className="block space-y-1">
          <span className="font-medium">Name</span>
          <input name="name" defaultValue={user?.name} className={input} />
        </label>
        <label className="block space-y-1">
          <span className="font-medium">Email</span>
          <input name="email" type="email" defaultValue={user?.email} className={input} />
        </label>
        {!isSelf && (
          <label className="block space-y-1">
            <span className="font-medium">Status</span>
            <select name="status" defaultValue={user?.status ?? "active"} className={input}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        )}
        {showRoles && (
          <fieldset className="space-y-1">
            <legend className="font-medium">Roles</legend>
            <div className="flex gap-4">
              {ROLES.map((r) => (
                <label key={r} className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    name="roles"
                    value={r}
                    defaultChecked={(user?.roles ?? [defaultRole]).includes(r)}
                  />
                  {r}
                </label>
              ))}
            </div>
          </fieldset>
        )}
        {error && <p className="text-red-600">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-black/15 px-4 py-2 dark:border-white/20"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}
