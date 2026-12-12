"use client";

import { useState } from "react";
import { Mail, ShieldCheck, UserCheck, UserPlus, Users } from "lucide-react";
import { Input, Select, buttonClass } from "@avenue/ui";
import { ActionMenu, FormDialog, useConfirm } from "@/components/ui/controls";
import { DataTable } from "@/components/ui/data-table";
import { Facts, Kpis, PageHeader, Panel, Person, Status } from "@/components/ui/page";
import { roleLabels, rolePermissions } from "@/lib/configuration/navigation";
import { departments } from "@/lib/mock-data/seed";
import type { RoleId, User } from "@/lib/mock-data/types";
import { log, newId, upsert } from "@/lib/mock-services/logic";
import { useStore } from "@/lib/mock-services/store";
import { errorsOf, inviteSchema } from "@/lib/validation/schemas";

const roleIds = Object.keys(roleLabels) as RoleId[];
export const adminCrumbs = (label: string) => [{ label: "Administration" }, { label }];

export function UsersRoles() {
  const { db, user, run } = useStore();
  const { ask, dialog } = useConfirm();
  const [inviting, setInviting] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [viewing, setViewing] = useState<User | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const save = (next: User, action: string, message: string) => run((s, actor) => log({ ...s, users: upsert(s.users, next) }, actor, "Administration", action, next.name, roleLabels[next.role]), message);

  return (
    <>
      <PageHeader
        crumbs={adminCrumbs("Users & Roles")}
        title="Users & Roles"
        description="Manage who can use AVENUE Talent and what each role can do."
        actions={
          <button type="button" className={buttonClass()} onClick={() => setInviting(true)}>
            <UserPlus aria-hidden="true" className="size-4" /> Invite User
          </button>
        }
      />
      <Kpis
        items={[
          { icon: Users, value: db.users.length, label: "Total users" },
          { icon: UserCheck, value: db.users.filter((u) => u.status === "Active").length, label: "Active users" },
          { icon: Mail, value: db.users.filter((u) => u.status === "Pending").length, label: "Pending invitations" },
          { icon: ShieldCheck, value: roleIds.length, label: "Roles" },
        ]}
      />
      <div className="grid gap-4 2xl:grid-cols-[1fr_20rem]">
        <div className="min-w-0">
          <DataTable
            label="Users"
            noun="users"
            rows={db.users}
            getId={(u) => u.id}
            searchText={(u) => `${u.name}|${u.email}|${u.department}`}
            searchPlaceholder="Search by name, email or department…"
            filters={[
              { id: "role", label: "Roles", options: roleIds.map((r) => roleLabels[r]), match: (u, v) => roleLabels[u.role] === v },
              { id: "status", label: "Statuses", options: ["Active", "Pending", "Suspended"], match: (u, v) => u.status === v },
            ]}
            columns={[
              { id: "name", header: "Name", sort: (u) => u.name, cell: (u) => <Person name={u.name} detail={u.email} /> },
              { id: "role", header: "Role", sort: (u) => roleLabels[u.role], cell: (u) => roleLabels[u.role] },
              { id: "department", header: "Department", sort: (u) => u.department, cell: (u) => u.department },
              { id: "status", header: "Status", sort: (u) => u.status, cell: (u) => <Status value={u.status} /> },
              { id: "active", header: "Last active", cell: (u) => <span className="whitespace-nowrap">{u.lastActive}</span> },
              {
                id: "actions",
                header: "Actions",
                cell: (u) => (
                  <ActionMenu
                    label={`Actions for ${u.name}`}
                    actions={[
                      { label: "View profile", onSelect: () => setViewing(u) },
                      { label: "Change role", onSelect: () => setEditing(u) },
                      ...(u.status === "Pending" ? [{ label: "Resend invitation", onSelect: () => save(u, "Resent invitation", "Invitation resend simulated. No email is sent.") }] : []),
                      // You cannot lock yourself out.
                      ...(u.id === user.id
                        ? []
                        : u.status === "Suspended"
                          ? [{ label: "Reactivate", onSelect: () => save({ ...u, status: "Active" }, "Reactivated user", `${u.name} reactivated.`) }]
                          : [{ label: "Suspend access", danger: true, onSelect: () => ask({ title: "Suspend access?", body: `${u.name} will no longer be able to sign in.`, action: "Suspend", danger: true, onConfirm: () => save({ ...u, status: "Suspended" }, "Suspended user", `${u.name} suspended.`) }) }]),
                    ]}
                  />
                ),
              },
            ]}
          />
        </div>
        <Panel title="Role permissions" className="self-start">
          <dl className="space-y-3 text-sm">
            {roleIds.map((role) => (
              <div key={role}>
                <dt className="flex justify-between font-semibold text-navy">
                  {roleLabels[role]}
                  <span className="text-xs font-normal text-muted">{db.users.filter((u) => u.role === role).length} users</span>
                </dt>
                <dd className="text-muted">{rolePermissions[role]}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      </div>

      <FormDialog
        open={inviting}
        onClose={() => {
          setInviting(false);
          setErrors({});
        }}
        title="Invite a user"
        description="The invitation is simulated. No email is sent."
        submit="Send invitation"
        onSubmit={(data) => {
          const values = Object.fromEntries(data) as Record<string, string>;
          const found = errorsOf(inviteSchema.safeParse(values));
          if (!found.email && db.users.some((u) => u.email.toLowerCase() === values.email!.trim().toLowerCase())) found.email = "This person already has an account.";
          setErrors(found);
          if (Object.keys(found).length) return false;
          save({ id: newId("u"), name: values.name!.trim(), email: values.email!.trim(), role: values.role as RoleId, department: values.department!, title: roleLabels[values.role as RoleId], status: "Pending", lastActive: "Not yet signed in" }, "Invited user", "Invitation recorded. No email is sent in this demonstration.");
        }}
      >
        <Input label="Full name" name="name" required error={errors.name} />
        <Input label="Work email" name="email" type="email" required error={errors.email} />
        <Select label="Role" name="role" defaultValue="recruiter" error={errors.role}>
          {roleIds.map((r) => (
            <option key={r} value={r}>
              {roleLabels[r]}
            </option>
          ))}
        </Select>
        <Select label="Department" name="department" defaultValue="People & Culture" error={errors.department}>
          {departments.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </Select>
      </FormDialog>

      <FormDialog open={!!editing} onClose={() => setEditing(null)} title="Change role" description={editing?.name} submit="Save role" onSubmit={(data) => save({ ...editing!, role: String(data.get("role")) as RoleId }, "Changed user role", "Role updated.")}>
        <Select key={editing?.id} label="Role" name="role" defaultValue={editing?.role}>
          {roleIds.map((r) => (
            <option key={r} value={r}>
              {roleLabels[r]}
            </option>
          ))}
        </Select>
      </FormDialog>

      <FormDialog open={!!viewing} onClose={() => setViewing(null)} title={viewing?.name ?? ""} submit="Done" onSubmit={() => {}}>
        {viewing && (
          <Facts
            items={[
              ["Email", viewing.email],
              ["Job title", viewing.title],
              ["Department", viewing.department],
              ["Role", roleLabels[viewing.role]],
              ["Status", viewing.status],
              ["Can access", rolePermissions[viewing.role]],
            ]}
          />
        )}
      </FormDialog>
      {dialog}
    </>
  );
}
