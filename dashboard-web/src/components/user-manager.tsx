"use client";

import { FormEvent, useEffect, useState } from "react";
import { api, Paginated, ROLES, STATUSES, User } from "@/lib/api";
import { useAuth } from "./auth-provider";
import { ghostButton, inputBox, smallButton } from "./brand-shell";
import { Avatar } from "./profile";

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
          className={smallButton}
        >
          + New {role === "admin" ? "admin" : "user"}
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
          className={`min-w-0 flex-1 text-sm ${inputBox}`}
        />
        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className={`w-auto text-sm ${inputBox}`}
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="text-sm text-danger">{error}</p>}

      <div className="overflow-x-auto rounded-2xl bg-card shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-muted">
            <tr>
              {["Username", "Name", "Email", "Roles", "Status", ""].map((h) => (
                <th key={h} className="px-4 py-3 font-medium whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {data?.items.map((u) => (
              <tr key={u._id} className="transition hover:bg-hover">
                <td className="px-4 py-3 font-medium">
                  <span className="flex items-center gap-3">
                    <Avatar user={u} className="size-8 text-xs" />
                    {u.username}
                  </span>
                </td>
                <td className="px-4 py-3">{u.name || "—"}</td>
                <td className="px-4 py-3">{u.email || "—"}</td>
                <td className="px-4 py-3">{u.roles.join(", ")}</td>
                <td className="px-4 py-3">
                  <span
                    className={
                      u.status === "active"
                        ? "rounded-full bg-gold/15 px-2.5 py-0.5 text-xs font-medium text-gold"
                        : "rounded-full bg-danger/15 px-2.5 py-0.5 text-xs font-medium text-danger"
                    }
                  >
                    {u.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <button onClick={() => setEditing(u)} className="text-accent hover:underline">
                    Edit
                  </button>
                  {u._id !== me._id && (
                    <button onClick={() => remove(u)} className="ml-3 text-danger hover:underline">
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {data && data.items.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted">
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="text-muted">{data ? `${data.total} total` : "Loading…"}</span>
        <div className="flex items-center gap-2">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className={ghostButton}
          >
            Previous
          </button>
          <span className="tabular-nums">
            {page} / {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className={ghostButton}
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

  const input = inputBox;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy/50 p-4 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        onSubmit={onSubmit}
        className="max-h-full w-full max-w-md space-y-3 overflow-y-auto rounded-2xl bg-card p-6 text-sm text-ink shadow-2xl"
      >
        <h2 className="border-b border-line pb-3 text-xl font-medium">{isNew ? "New user" : `Edit ${user.username}`}</h2>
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
                    className="accent-brand dark:accent-sun"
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
        {error && <p className="text-danger">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className={ghostButton}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className={smallButton}
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}
