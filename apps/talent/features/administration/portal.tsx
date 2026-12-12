"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Alert, Checkbox, Input, Textarea, buttonClass, cn } from "@avenue/ui";
import { Switch } from "@/components/ui/controls";
import { PageHeader, Panel } from "@/components/ui/page";
import type { Portal, Toggle } from "@/lib/mock-data/types";
import { log } from "@/lib/mock-services/logic";
import { useStore } from "@/lib/mock-services/store";
import { adminCrumbs } from "./users";

const hex = /^#[0-9a-f]{6}$/i;
/** Whichever of black or white reads better on the colour. */
const ink = (colour: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16));
  return (r! * 299 + g! * 587 + b! * 114) / 1000 > 140 ? "#0d1a30" : "#ffffff";
};

function Toggles({ items, onChange }: { items: Toggle[]; onChange: (items: Toggle[]) => void }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item.id}>
          <Switch label={item.label} checked={item.enabled} onChange={(enabled) => onChange(items.map((x) => (x.id === item.id ? { ...x, enabled } : x)))} />
        </li>
      ))}
    </ul>
  );
}

export function PortalSettings() {
  const { db, run } = useStore();
  const [portal, setPortal] = useState(db.portal);
  const [category, setCategory] = useState("");
  const [error, setError] = useState("");
  const [mobile, setMobile] = useState(false);
  const dirty = JSON.stringify(portal) !== JSON.stringify(db.portal);
  const set = <K extends keyof Portal>(key: K, value: Portal[K]) => setPortal((p) => ({ ...p, [key]: value }));
  const colour = (key: "primary" | "secondary" | "accent") => (hex.test(portal[key]) ? portal[key] : db.portal[key]);
  const featured = db.opportunities.filter((o) => o.featured && o.status === "Published").slice(0, 3);

  const save = () => {
    const bad = !portal.name.trim() ? "Enter the company name." : (["primary", "secondary", "accent"] as const).some((k) => !hex.test(portal[k])) ? "Colours must look like #0b2742." : !/^\S+@\S+\.\S+$/.test(portal.contactEmail) ? "Enter a valid contact email." : "";
    setError(bad);
    if (bad) return;
    run((s, actor) => log({ ...s, portal }, actor, "Administration", "Changed careers portal settings", portal.name), "Careers portal settings saved to the demonstration.");
  };

  return (
    <>
      <PageHeader
        crumbs={adminCrumbs("Careers Portal Settings")}
        title="Careers Portal Settings"
        description="Brand and configure the public careers site for each client, without a separate codebase."
        actions={
          <>
            <button type="button" disabled={!dirty} className={buttonClass({ variant: "outline" })} onClick={() => setPortal(db.portal)}>
              Discard changes
            </button>
            <button type="button" disabled={!dirty} className={buttonClass()} onClick={save}>
              Save changes
            </button>
          </>
        }
      />
      <Alert className="mb-4">The preview updates as you type. Saving does not change the separate AVENUE Careers application; that link needs the backend.</Alert>
      {error && (
        <Alert tone="danger" className="mb-4">
          {error}
        </Alert>
      )}
      <div className="grid gap-4 2xl:grid-cols-[1fr_26rem] xl:grid-cols-[1fr_22rem]">
        <div className="grid content-start gap-4 lg:grid-cols-2">
          <Panel title="Branding">
            <div className="space-y-3">
              <Input label="Company name" value={portal.name} onChange={(e) => set("name", e.target.value)} />
              {(
                [
                  ["primary", "Primary colour"],
                  ["secondary", "Secondary colour"],
                  ["accent", "Accent colour"],
                ] as const
              ).map(([key, label]) => (
                <div key={key} className="flex items-end gap-2">
                  <Input label={label} className="flex-1" value={portal[key]} onChange={(e) => set(key, e.target.value)} maxLength={7} />
                  <input type="color" aria-label={`${label} swatch`} value={colour(key)} onChange={(e) => set(key, e.target.value)} className="h-11 w-12 cursor-pointer rounded-md border border-line-strong/70 bg-white p-1" />
                </div>
              ))}
              {(
                [
                  ["logoName", "Logo"],
                  ["faviconName", "Favicon"],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="block text-sm font-medium">
                  {label}
                  <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && set(key, e.target.files[0].name)} className="mt-1 block w-full text-sm file:mr-3 file:min-h-10 file:cursor-pointer file:rounded-md file:border file:border-line-strong file:bg-white file:px-3" />
                  <span className="mt-1 block text-xs font-normal text-muted">Current: {portal[key]}. Files are not uploaded.</span>
                </label>
              ))}
            </div>
          </Panel>
          <Panel title="Website content">
            <div className="space-y-3">
              <Input label="Headline" value={portal.tagline} onChange={(e) => set("tagline", e.target.value)} />
              <Toggles items={portal.content} onChange={(items) => set("content", items)} />
              <Input label="Page title" value={portal.pageTitle} onChange={(e) => set("pageTitle", e.target.value)} />
              <Textarea label="Search description" rows={3} maxLength={160} value={portal.metaDescription} onChange={(e) => set("metaDescription", e.target.value)} />
            </div>
          </Panel>
          <Panel title="Public navigation">
            <Toggles items={portal.navigation} onChange={(items) => set("navigation", items)} />
          </Panel>
          <Panel title="Footer links">
            <Toggles items={portal.footer} onChange={(items) => set("footer", items)} />
          </Panel>
          <Panel title="Opportunity categories">
            <ul className="space-y-1">
              {portal.categories.map((c) => (
                <li key={c} className="flex items-center justify-between gap-2 text-sm">
                  {c}
                  <button type="button" aria-label={`Remove category ${c}`} onClick={() => set("categories", portal.categories.filter((x) => x !== c))} className="inline-flex size-9 items-center justify-center rounded-md hover:bg-ice-soft">
                    <Trash2 aria-hidden="true" className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-2 flex items-end gap-2">
              <Input label="New category" className="flex-1" value={category} onChange={(e) => setCategory(e.target.value)} />
              <button
                type="button"
                disabled={!category.trim() || portal.categories.some((c) => c.toLowerCase() === category.trim().toLowerCase())}
                className={buttonClass({ variant: "outline" })}
                onClick={() => {
                  set("categories", [...portal.categories, category.trim()]);
                  setCategory("");
                }}
              >
                <Plus aria-hidden="true" className="size-4" /> Add
              </button>
            </div>
          </Panel>
          <Panel title="Contact and preferences">
            <div className="space-y-3">
              <Input label="Contact email" type="email" value={portal.contactEmail} onChange={(e) => set("contactEmail", e.target.value)} />
              <Checkbox name="indexing" checked={portal.indexing} onChange={(e) => set("indexing", e.target.checked)}>
                Allow search engines to list the site
              </Checkbox>
              <Checkbox name="salaries" checked={portal.showSalaries} onChange={(e) => set("showSalaries", e.target.checked)}>
                Show salary ranges
              </Checkbox>
            </div>
          </Panel>
        </div>

        <Panel
          title="Careers portal preview"
          className="self-start xl:sticky xl:top-20"
          action={
            <span role="group" aria-label="Preview size" className="flex gap-1">
              {["Desktop", "Mobile"].map((label) => (
                <button key={label} type="button" aria-pressed={mobile === (label === "Mobile")} onClick={() => setMobile(label === "Mobile")} className={cn("min-h-9 rounded-md border px-3 text-xs", mobile === (label === "Mobile") ? "border-navy bg-navy text-white" : "border-line")}>
                  {label}
                </button>
              ))}
            </span>
          }
        >
          <div data-testid="portal-preview" className={cn("mx-auto overflow-hidden rounded-md border border-line bg-white text-xs", mobile && "max-w-56")}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-2">
              <span className="font-bold tracking-[0.2em]" style={{ color: colour("primary") }}>
                {portal.name.toUpperCase()}
              </span>
              <span className="flex flex-wrap gap-2 text-[0.625rem]">
                {mobile ? "Menu" : portal.navigation.filter((n) => n.enabled).map((n) => <span key={n.id}>{n.label}</span>)}
              </span>
            </div>
            <div className="px-4 py-5" style={{ background: colour("primary"), color: ink(colour("primary")) }}>
              <p className="text-xl font-light leading-tight">{portal.tagline}</p>
              <span className="mt-3 inline-block rounded px-3 py-1.5 font-semibold" style={{ background: colour("accent"), color: ink(colour("accent")) }}>
                Explore opportunities
              </span>
            </div>
            <div className="space-y-2 px-3 py-3">
              <p className="font-semibold" style={{ color: colour("secondary") }}>
                Featured opportunities
              </p>
              {featured.map((o) => (
                <p key={o.id} className="rounded border border-line px-2 py-1.5">
                  {o.title} <span className="text-muted">· {o.location}</span>
                </p>
              ))}
              <p className="flex flex-wrap gap-1">
                {portal.categories.map((c) => (
                  <span key={c} className="rounded-full px-2 py-0.5" style={{ background: colour("accent"), color: ink(colour("accent")) }}>
                    {c}
                  </span>
                ))}
              </p>
              {portal.content
                .filter((c) => c.enabled)
                .map((c) => (
                  <p key={c.id} className="font-medium">
                    {c.label}
                  </p>
                ))}
            </div>
            <div className="border-t border-line bg-canvas px-3 py-2 text-[0.625rem] text-muted">
              <p className="flex flex-wrap gap-2">
                {portal.footer
                  .filter((f) => f.enabled)
                  .map((f) => (
                    <span key={f.id}>{f.label}</span>
                  ))}
              </p>
              <p className="mt-1">{portal.contactEmail}</p>
            </div>
          </div>
        </Panel>
      </div>
    </>
  );
}
