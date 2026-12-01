
"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowUpRight,
  ClipboardList,
  FileCheck2,
  CreditCard,
  Users,
  Building2,
  ShieldCheck,
  RefreshCw,
  Plus,
  CheckCircle2,
} from "lucide-react";

import { Guard } from "@/components/guard";
import { PortalShell } from "@/components/portal-shell";
import {
  PageTitle,
  EmptyState,
  LoadingState,
  ErrorState,
  Status,
} from "@/components/ui";
import { api, qs } from "@/lib/api";
import { getSession } from "@/lib/auth";
import type { Role, User } from "@/lib/types";

type Kind =
  | "dashboard"
  | "complaints"
  | "new-complaint"
  | "applications"
  | "new-application"
  | "payments"
  | "profile"
  | "assignments"
  | "admin-complaints"
  | "users"
  | "departments"
  | "categories"
  | "audit";

type StaffOption = {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive?: boolean;
};

const titleMap: Record<Kind, string> = {
  dashboard: "Overview",
  complaints: "My complaints",
  "new-complaint": "Report an issue",
  applications: "My applications",
  "new-application": "New service application",
  payments: "Payment history",
  profile: "My profile",
  assignments: "My assignments",
  "admin-complaints": "Complaint management",
  users: "User management",
  departments: "Departments",
  categories: "Categories",
  audit: "Audit logs",
};

function unwrap<T>(v: T | { items: T; data?: T }): T {
  return (
    v && typeof v === "object" && "items" in v
      ? (v as { items: T }).items
      : v
  ) as T;
}

function extractItems(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;

  if (!value || typeof value !== "object") return [];

  const obj = value as Record<string, unknown>;

  if (Array.isArray(obj.items)) return obj.items;
  if (Array.isArray(obj.data)) return obj.data;
  if (Array.isArray(obj.results)) return obj.results;
  if (Array.isArray(obj.users)) return obj.users;

  if (obj.data && typeof obj.data === "object") {
    const nested = extractItems(obj.data);
    if (nested.length > 0) return nested;
  }

  const arrayValue = Object.values(obj).find(Array.isArray);

  return (arrayValue as unknown[] | undefined) || [];
}

function useToken() {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    setToken(getSession()?.token || null);
  }, []);

  return token;
}

export function PortalPage({
  role,
  kind,
}: {
  role: Role;
  kind: Kind;
}) {
  return (
    <Guard roles={[role]}>
      <PortalShell role={role}>
        <PortalContent role={role} kind={kind} />
      </PortalShell>
    </Guard>
  );
}

function PortalContent({
  role,
  kind,
}: {
  role: Role;
  kind: Kind;
}) {
  const token = useToken();
  const qc = useQueryClient();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [form, setForm] = useState<Record<string, string>>({});

  const endpoints: Record<string, string> = {
    dashboard:
      role === "ADMIN"
        ? "/complaints"
        : role === "STAFF"
          ? "/assignments/my-assignments"
          : "/complaints/my-complaints",
    complaints: "/complaints/my-complaints",
    applications: "/service-applications/my",
    payments: role === "ADMIN" ? "/payments" : "/payments/my",
    assignments: "/assignments/my-assignments",
    "admin-complaints": "/complaints",
    users: "/users",
    departments: "/departments",
    categories: "/categories",
    audit: "/admin/audit-logs",
  };

  const listKind = [
    "complaints",
    "applications",
    "payments",
    "assignments",
    "admin-complaints",
    "users",
    "departments",
    "categories",
    "audit",
  ].includes(kind);

  const endpoint = endpoints[kind] || "";

  const query = useQuery({
    queryKey: ["citycare", kind, search, statusFilter],
    enabled:
      !!token &&
      (listKind || kind === "dashboard" || kind === "profile"),
    queryFn: () =>
      api<unknown>(
        `${endpoint}${endpoint ? `?${qs({
          page: 1,
          limit: 50,
          search: search || undefined,
          status: statusFilter || undefined,
        })}` : "/auth/me"}`,
        {},
        token || "",
      ),
  });

  const staffQuery = useQuery({
    queryKey: ["citycare", "available-staff"],
    enabled: !!token && kind === "admin-complaints",
    queryFn: () =>
      api<unknown>(
        `/users?${qs({ page: 1, limit: 100 })}`,
        {},
        token || "",
      ),
  });

  const data = unwrap<unknown>(query.data as never);
  const items = extractItems(data);

  const staffData = unwrap<unknown>(staffQuery.data as never);

  const staffItems = extractItems(staffData).filter((item) => {
    const user = item as StaffOption;

    return user.role === "STAFF" && user.isActive !== false;
  }) as StaffOption[];

  const createComplaint = useMutation({
    mutationFn: () =>
      api(
        "/complaints",
        {
          method: "POST",
          body: JSON.stringify({
            title: form.title,
            description: form.description,
            location: form.location,
            categoryId: form.categoryId,
            priority: form.priority || "MEDIUM",
          }),
        },
        token || "",
      ),

    onSuccess: () => {
      toast.success("Complaint submitted");
      setForm({});
      qc.invalidateQueries({ queryKey: ["citycare"] });
    },

    onError: (e) =>
      toast.error(
        e instanceof Error ? e.message : "Could not submit complaint",
      ),
  });

  const createApplication = useMutation({
    mutationFn: () =>
      api(
        "/service-applications",
        {
          method: "POST",
          body: JSON.stringify({
            serviceType: form.serviceType,
            applicantName: form.applicantName,
            applicantPhone: form.applicantPhone,
            applicantAddress: form.applicantAddress,
            details: form.details,
          }),
        },
        token || "",
      ),

    onSuccess: (result) => {
      toast.success("Application submitted");
      setForm({});
      qc.invalidateQueries({ queryKey: ["citycare"] });

      const id = (result as { id?: string })?.id;

      if (id) location.href = "/citizen/applications";
    },

    onError: (e) =>
      toast.error(
        e instanceof Error ? e.message : "Could not submit application",
      ),
  });

  const initiate = useMutation({
    mutationFn: (id: string) =>
      api<{ gatewayPageUrl: string }>(
        `/payments/initiate/${id}`,
        { method: "POST" },
        token || "",
      ),

    onSuccess: (r) => {
      if (r.gatewayPageUrl) {
        location.href = r.gatewayPageUrl;
      } else {
        toast.error("Payment gateway URL was not returned");
      }
    },

    onError: (e) =>
      toast.error(
        e instanceof Error ? e.message : "Could not start payment",
      ),
  });

  const assignComplaint = useMutation({
    mutationFn: ({
      complaintId,
      staffId,
    }: {
      complaintId: string;
      staffId: string;
    }) =>
      api(
        `/assignments/${complaintId}/assign`,
        {
          method: "POST",
          body: JSON.stringify({ staffId }),
        },
        token || "",
      ),

    onSuccess: () => {
      toast.success("Complaint assigned successfully");
      qc.invalidateQueries({ queryKey: ["citycare"] });
    },

    onError: (e) =>
      toast.error(
        e instanceof Error ? e.message : "Could not assign complaint",
      ),
  });

  const markStatus = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: string;
    }) =>
      api(
        `/assignments/${id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        },
        token || "",
      ),

    onSuccess: () => {
      toast.success("Complaint status updated");
      qc.invalidateQueries({ queryKey: ["citycare"] });
    },

    onError: (e) =>
      toast.error(
        e instanceof Error ? e.message : "Status update failed",
      ),
  });

  const me = kind === "profile" ? (data as User | undefined) : undefined;

  const getItemStatus = (item: unknown) => {
    const record = item as Record<string, unknown>;

    if (kind === "assignments" || (kind === "dashboard" && role === "STAFF")) {
      const complaint = record.complaint as
        | Record<string, unknown>
        | undefined;

      return String(complaint?.status || "");
    }

    return String(record.status || "");
  };

  const statCounts = useMemo(
    () => ({
      all: items.length,

      open: items.filter((x) =>
        [
          "SUBMITTED",
          "UNDER_REVIEW",
          "ASSIGNED",
          "IN_PROGRESS",
          "PENDING",
        ].includes(getItemStatus(x)),
      ).length,

      done: items.filter((x) =>
        ["RESOLVED", "COMPLETED", "PAID"].includes(getItemStatus(x)),
      ).length,
    }),
    [items, kind, role],
  );

  const isLoading = query.isLoading && !!token;

  const error =
    query.error instanceof Error
      ? query.error.message
      : "Could not load data from CityCare API.";

  const title = titleMap[kind];

  const subtitle: Record<Kind, string> = {
    dashboard: "A clear view of your CityCare activity.",
    complaints: "Follow your submitted city issue reports.",
    "new-complaint": "Tell the city team what needs attention.",
    applications: "Track your municipal service requests.",
    "new-application": "Submit a request for a municipal service.",
    payments: "Review your SSLCommerz transactions.",
    profile: "Your account details from CityCare.",
    assignments: "Work assigned to your staff account.",
    "admin-complaints": "Review and coordinate complaint assignments.",
    users: "Accounts registered in the CityCare system.",
    departments: "Manage the departments serving your city.",
    categories: "Browse complaint categories.",
    audit: "Review recorded administrative activity.",
  };

  const pageTitle = (
    <PageTitle
      eyebrow={
        role === "ADMIN"
          ? "CITY OPERATIONS"
          : role === "STAFF"
            ? "FIELD WORKSPACE"
            : "CITIZEN SERVICES"
      }
      title={title}
      description={subtitle[kind]}
      action={
        kind === "complaints" ? (
          <Link
            className="btn btn-primary btn-small"
            href="/citizen/complaints/new"
          >
            <Plus size={15} /> New complaint
          </Link>
        ) : kind === "applications" ? (
          <Link
            className="btn btn-primary btn-small"
            href="/citizen/applications/new"
          >
            <Plus size={15} /> New application
          </Link>
        ) : undefined
      }
    />
  );

  if (kind === "new-complaint") {
    return (
      <>
        <PageTitle
          eyebrow="CITIZEN SERVICES"
          title={title}
          description={subtitle[kind]}
        />

        <div className="info-banner">
          Share a clear location and description so the city team can
          understand the issue.
        </div>

        <div className="panel form-panel">
          <form
            className="form-grid"
            onSubmit={(e) => {
              e.preventDefault();
              createComplaint.mutate();
            }}
          >
            <Field
              label="Complaint title"
              value={form.title || ""}
              onChange={(v) => setForm({ ...form, title: v })}
              required
            />

            <Field
              label="Category ID"
              value={form.categoryId || ""}
              onChange={(v) => setForm({ ...form, categoryId: v })}
              required
              hint="Use a category ID from the public Categories API."
            />

            <Field
              label="Location"
              value={form.location || ""}
              onChange={(v) => setForm({ ...form, location: v })}
              required
            />

            <div className="field">
              <label>Priority</label>
              <select
                value={form.priority || "MEDIUM"}
                onChange={(e) =>
                  setForm({ ...form, priority: e.target.value })
                }
              >
                <option>LOW</option>
                <option>MEDIUM</option>
                <option>HIGH</option>
                <option>URGENT</option>
              </select>
            </div>

            <div className="field full">
              <label>Description</label>
              <textarea
                required
                value={form.description || ""}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </div>

            <div className="full">
              <button
                className="btn btn-primary"
                disabled={createComplaint.isPending}
              >
                {createComplaint.isPending
                  ? "Submitting…"
                  : "Submit complaint"}
              </button>
            </div>
          </form>
        </div>
      </>
    );
  }

  if (kind === "new-application") {
    return (
      <>
        <PageTitle
          eyebrow="MUNICIPAL SERVICES"
          title={title}
          description={subtitle[kind]}
        />

        <div className="info-banner">
          The backend calculates the application fee. Do not enter an amount
          here. The current demonstration services are Residency Certificate,
          Trade License and Holding Tax Certificate.
        </div>

        <div className="panel form-panel">
          <form
            className="form-grid"
            onSubmit={(e) => {
              e.preventDefault();
              createApplication.mutate();
            }}
          >
            <div className="field full">
              <label>Service type</label>
              <select
                required
                value={form.serviceType || ""}
                onChange={(e) =>
                  setForm({ ...form, serviceType: e.target.value })
                }
              >
                <option value="">Choose a service</option>
                <option value="RESIDENCY_CERTIFICATE">
                  Residency Certificate
                </option>
                <option value="TRADE_LICENSE">Trade License</option>
                <option value="HOLDING_TAX_CERTIFICATE">
                  Holding Tax Certificate
                </option>
              </select>
            </div>

            <Field
              label="Applicant name"
              value={form.applicantName || ""}
              onChange={(v) => setForm({ ...form, applicantName: v })}
              required
            />

            <Field
              label="Phone number"
              value={form.applicantPhone || ""}
              onChange={(v) => setForm({ ...form, applicantPhone: v })}
              required
            />

            <div className="field full">
              <label>Applicant address</label>
              <textarea
                required
                value={form.applicantAddress || ""}
                onChange={(e) =>
                  setForm({ ...form, applicantAddress: e.target.value })
                }
              />
            </div>

            <div className="field full">
              <label>Additional details (optional)</label>
              <textarea
                value={form.details || ""}
                onChange={(e) =>
                  setForm({ ...form, details: e.target.value })
                }
              />
            </div>

            <div className="full">
              <button
                className="btn btn-primary"
                disabled={createApplication.isPending}
              >
                {createApplication.isPending
                  ? "Submitting…"
                  : "Submit application"}
              </button>
            </div>
          </form>
        </div>
      </>
    );
  }

  if (kind === "profile") {
    return (
      <>
        <PageTitle
          eyebrow="ACCOUNT"
          title={title}
          description={subtitle[kind]}
        />

        {isLoading ? (
          <LoadingState />
        ) : query.isError ? (
          <ErrorState message={error} />
        ) : (
          <div className="panel" style={{ maxWidth: 650 }}>
            <div
              className="avatar"
              style={{
                width: 54,
                height: 54,
                fontSize: 22,
                margin: "0 0 18px",
              }}
            >
              {me?.name?.[0] || "U"}
            </div>

            <h3>{me?.name || "Account profile"}</h3>
            <p style={{ color: "var(--muted)" }}>{me?.email}</p>
            <p style={{ color: "var(--muted)" }}>
              Role: <b>{me?.role || role}</b>
            </p>
            <p style={{ color: "var(--muted)" }}>
              Phone: {me?.phone || "Not provided"}
            </p>
          </div>
        )}
      </>
    );
  }

  if (kind === "dashboard") {
    return (
      <>
        {pageTitle}

        <div className="stat-grid">
          <Stat
            icon={<ClipboardList />}
            label="Total records"
            value={isLoading ? "—" : String(statCounts.all)}
          />
          <Stat
            icon={<ActivityIcon />}
            label="In progress"
            value={isLoading ? "—" : String(statCounts.open)}
          />
          <Stat
            icon={<CheckCircle2 />}
            label="Completed"
            value={isLoading ? "—" : String(statCounts.done)}
          />
          <Stat
            icon={<ShieldCheck />}
            label="Account role"
            value={role}
          />
        </div>

        <div className="two-col">
          <section className="panel">
            <div className="panel-head">
              <div>
                <h3>Recent activity</h3>
                <p>Latest records available from your account.</p>
              </div>

              <button
                className="icon-btn"
                onClick={() =>
                  qc.invalidateQueries({ queryKey: ["citycare"] })
                }
              >
                <RefreshCw size={16} />
              </button>
            </div>

            {isLoading ? (
              <LoadingState />
            ) : query.isError ? (
              <ErrorState message={error} />
            ) : items.length === 0 ? (
              <EmptyState
                title="No recent activity"
                description="Your activity will appear here after you submit or receive a request."
              />
            ) : (
              <Rows
                rows={items.slice(0, 5)}
                kind={
                  role === "CITIZEN"
                    ? "complaints"
                    : role === "STAFF"
                      ? "assignments"
                      : "admin-complaints"
                }
              />
            )}
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <h3>Quick actions</h3>
                <p>Common tasks for your workspace.</p>
              </div>
            </div>

            <div className="quick-actions">
              {(role === "CITIZEN"
                ? [
                    ["Report an issue", "/citizen/complaints/new", ClipboardList],
                    ["Apply for a service", "/citizen/applications/new", FileCheck2],
                    ["Payment history", "/citizen/payments", CreditCard],
                    ["My complaints", "/citizen/complaints", ClipboardList],
                  ]
                : role === "STAFF"
                  ? [
                      ["My assignments", "/staff/assignments", ClipboardList],
                      ["Applications", "/staff/applications", FileCheck2],
                      ["My profile", "/staff/profile", Users],
                    ]
                  : [
                      ["Manage complaints", "/admin/complaints", ClipboardList],
                      ["Manage users", "/admin/users", Users],
                      ["Departments", "/admin/departments", Building2],
                      ["Audit logs", "/admin/audit-logs", ShieldCheck],
                    ]
              ).map(([label, href, Icon]) => {
                const I = Icon as typeof ClipboardList;

                return (
                  <Link
                    className="quick-action"
                    href={href as string}
                    key={href as string}
                  >
                    <I size={18} />
                    {label as string}
                    <ArrowUpRight size={13} />
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      </>
    );
  }

  return (
    <>
      {pageTitle}

      <div className="stat-grid">
        <Stat
          icon={<ClipboardList />}
          label="Total records"
          value={isLoading ? "—" : String(items.length)}
        />
        <Stat
          icon={<ActivityIcon />}
          label="Matching records"
          value={isLoading ? "—" : String(items.length)}
        />
        <Stat
          icon={<CheckCircle2 />}
          label="Completed / active"
          value={isLoading ? "—" : String(statCounts.done)}
        />
        <Stat
          icon={<ShieldCheck />}
          label="Workspace"
          value={role}
        />
      </div>

      <section className="panel">
        <div className="toolbar">
          <input
            className="search-input"
            placeholder="Search records…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="search-input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All statuses</option>
            {[
              "SUBMITTED",
              "UNDER_REVIEW",
              "ASSIGNED",
              "IN_PROGRESS",
              "RESOLVED",
              "REJECTED",
              "CLOSED",
              "APPROVED",
              "COMPLETED",
              "PAID",
              "PENDING",
            ].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>

        {isLoading ? (
          <LoadingState />
        ) : query.isError ? (
          <ErrorState message={error} />
        ) : items.length === 0 ? (
          <EmptyState
            title="No records found"
            description="There are no matching records returned by the backend API."
          />
        ) : (
          <>
            {kind === "admin-complaints" && staffQuery.isError && (
              <ErrorState
                message={
                  staffQuery.error instanceof Error
                    ? staffQuery.error.message
                    : "Could not load staff members."
                }
              />
            )}

            {kind === "admin-complaints" &&
              !staffQuery.isLoading &&
              !staffQuery.isError &&
              staffItems.length === 0 && (
                <div className="info-banner">
                  No active staff members were found. Create or activate a
                  STAFF account before assigning complaints.
                </div>
              )}

            <Rows
              rows={items}
              kind={kind}
              staffOptions={staffItems}
              assigning={assignComplaint.isPending}
              updating={markStatus.isPending}
              onPay={(id) => initiate.mutate(id)}
              onAssign={(complaintId, staffId) =>
                assignComplaint.mutate({ complaintId, staffId })
              }
              onStatus={(id, status) =>
                markStatus.mutate({ id, status })
              }
              showAssign={kind === "admin-complaints"}
              showStatusUpdate={kind === "assignments"}
            />
          </>
        )}
      </section>
    </>
  );
}

function Field({
  label,
  value,
  onChange,
  required,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  hint?: string;
}) {
  return (
    <div className="field">
      <label>
        {label}
        {required ? " *" : ""}
      </label>

      <input
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
      />

      {hint && (
        <small style={{ color: "var(--muted)" }}>
          {hint}
        </small>
      )}
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="stat-card">
      <div>
        <small>{label}</small>
        <strong>{value}</strong>
      </div>

      <span className="stat-icon">{icon}</span>
    </div>
  );
}

function ActivityIcon() {
  return <RefreshCw />;
}

function Rows({
  rows,
  kind,
  onPay,
  onStatus,
  onAssign,
  staffOptions = [],
  assigning = false,
  updating = false,
  showAssign = false,
  showStatusUpdate = false,
}: {
  rows: unknown[];
  kind: Kind;
  onPay?: (id: string) => void;
  onStatus?: (id: string, s: string) => void;
  onAssign?: (complaintId: string, staffId: string) => void;
  staffOptions?: StaffOption[];
  assigning?: boolean;
  updating?: boolean;
  showAssign?: boolean;
  showStatusUpdate?: boolean;
}) {
  const [selectedStaff, setSelectedStaff] = useState<Record<string, string>>(
    {},
  );

  const keys =
    kind === "users"
      ? ["name", "email", "role", "isActive"]
      : kind === "departments" || kind === "categories"
        ? ["name", "description", "isActive"]
        : kind === "audit"
          ? ["action", "entity", "entityId", "createdAt"]
          : kind === "payments"
            ? ["tranId", "amount", "currency", "status", "createdAt"]
            : kind === "applications"
              ? [
                  "applicationNo",
                  "serviceType",
                  "applicantName",
                  "feeAmount",
                  "status",
                  "createdAt",
                ]
              : ["title", "location", "status", "priority", "createdAt"];

  const label = (k: string) =>
    ({
      tranId: "Transaction",
      feeAmount: "Fee (BDT)",
      serviceType: "Service",
      createdAt: "Created",
      isActive: "Active",
      entityId: "Record ID",
    })[k] ||
    k
      .replace(/[A-Z]/g, (m) => " " + m)
      .replace(/^./, (m) => m.toUpperCase());

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {keys.map((k) => (
              <th key={k}>{label(k)}</th>
            ))}

            {(kind === "applications" ||
              (kind === "admin-complaints" && showAssign)) && (
              <th>Action</th>
            )}

            {kind === "assignments" && showStatusUpdate && (
              <th>Update</th>
            )}
          </tr>
        </thead>

        <tbody>
          {rows.map((raw, i) => {
            const r = raw as Record<string, unknown>;

            const complaint =
              kind === "assignments"
                ? (r.complaint as Record<string, unknown> | undefined)
                : undefined;

            const displayRecord = complaint || r;

            const id = String(displayRecord.id || r.id || i);

            const currentStatus = String(
              displayRecord.status || "",
            );

            return (
              <tr key={String(r.id || id || i)}>
                {keys.map((k) => (
                  <td key={k}>
                    {k === "status" ? (
                      <Status value={String(displayRecord[k] || "unknown")} />
                    ) : k === "createdAt" ? (
                      displayRecord[k]
                        ? new Date(
                            String(displayRecord[k]),
                          ).toLocaleDateString()
                        : "—"
                    ) : typeof displayRecord[k] === "boolean" ? (
                      displayRecord[k] ? "Yes" : "No"
                    ) : (
                      String(displayRecord[k] ?? "—")
                    )}
                  </td>
                ))}

                {kind === "applications" && (
                  <td>
                    <button
                      className="btn btn-secondary btn-small"
                      onClick={() => onPay?.(id)}
                    >
                      Pay fee <ArrowUpRight size={13} />
                    </button>
                  </td>
                )}

                {kind === "admin-complaints" && showAssign && (
                  <td>
                    <div
                      style={{
                        display: "flex",
                        gap: 8,
                        alignItems: "center",
                        minWidth: 220,
                      }}
                    >
                      <select
                        className="search-input"
                        value={selectedStaff[id] || ""}
                        disabled={assigning || staffOptions.length === 0}
                        onChange={(e) =>
                          setSelectedStaff((prev) => ({
                            ...prev,
                            [id]: e.target.value,
                          }))
                        }
                      >
                        <option value="">Select staff</option>

                        {staffOptions.map((staff) => (
                          <option key={staff.id} value={staff.id}>
                            {staff.name} ({staff.email})
                          </option>
                        ))}
                      </select>

                      <button
                        className="btn btn-primary btn-small"
                        disabled={
                          assigning ||
                          !selectedStaff[id] ||
                          ["RESOLVED", "REJECTED", "CLOSED"].includes(
                            currentStatus,
                          )
                        }
                        onClick={() => {
                          const staffId = selectedStaff[id];

                          if (!staffId) {
                            toast.error("Please select a staff member");
                            return;
                          }

                          onAssign?.(id, staffId);
                        }}
                      >
                        {assigning ? "Assigning…" : "Assign"}
                      </button>
                    </div>
                  </td>
                )}

                {kind === "assignments" && showStatusUpdate && (
                  <td>
                    {currentStatus === "ASSIGNED" ? (
                      <button
                        className="btn btn-secondary btn-small"
                        disabled={updating}
                        onClick={() => onStatus?.(id, "IN_PROGRESS")}
                      >
                        {updating ? "Updating…" : "Start work"}
                      </button>
                    ) : currentStatus === "IN_PROGRESS" ? (
                      <button
                        className="btn btn-primary btn-small"
                        disabled={updating}
                        onClick={() => onStatus?.(id, "RESOLVED")}
                      >
                        {updating ? "Updating…" : "Mark resolved"}
                      </button>
                    ) : (
                      <span style={{ color: "var(--muted)" }}>
                        No update available
                      </span>
                    )}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
