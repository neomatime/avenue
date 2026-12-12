import { BarChart3, Briefcase, CalendarDays, ClipboardCheck, FileText, Handshake, House, Layers, Settings, UserCheck, Users, type LucideIcon } from "lucide-react";
import type { RoleId } from "../mock-data/types";

export type NavItem = { label: string; href: string; icon: LucideIcon; roles: RoleId[]; children?: { label: string; href: string }[] };
export type NavSection = { label: string; items: NavItem[] };

const all: RoleId[] = ["administrator", "recruiter", "hiring-manager", "interviewer"];
const team: RoleId[] = ["administrator", "recruiter", "hiring-manager"];
const hr: RoleId[] = ["administrator", "recruiter"];

/** The approved AVENUE Talent sidebar. `roles` demonstrates role-based visibility; a real system also enforces it on the server. */
export const navigation: NavSection[] = [
  { label: "Main", items: [{ label: "Overview", href: "/overview", icon: House, roles: all }] },
  {
    label: "Recruitment",
    items: [
      {
        label: "Opportunities", href: "/opportunities", icon: Briefcase, roles: team,
        children: [
          { label: "All Opportunities", href: "/opportunities" },
          { label: "Featured Opportunities", href: "/opportunities/featured" },
          { label: "Recently Added", href: "/opportunities/recently-added" },
          { label: "Drafts", href: "/opportunities/drafts" },
          { label: "Archived", href: "/opportunities/archived" },
        ],
      },
      { label: "Candidates", href: "/candidates", icon: Users, roles: team },
      { label: "Applications", href: "/applications", icon: FileText, roles: team },
      { label: "Interviews", href: "/interviews", icon: CalendarDays, roles: all },
      { label: "Assessments", href: "/assessments", icon: ClipboardCheck, roles: all },
      { label: "Offers", href: "/offers", icon: Handshake, roles: team },
      { label: "Placements", href: "/placements", icon: UserCheck, roles: team },
    ],
  },
  {
    label: "Insights",
    items: [
      { label: "Talent Pool", href: "/talent-pool", icon: Layers, roles: hr },
      {
        label: "Reporting & Insights", href: "/insights", icon: BarChart3, roles: team,
        children: [
          { label: "Overview", href: "/insights" },
          { label: "Pipeline Analytics", href: "/insights/pipeline" },
          { label: "Source Performance", href: "/insights/source-performance" },
          { label: "Time to Hire", href: "/insights/time-to-hire" },
          { label: "Export Reports", href: "/insights/export" },
        ],
      },
    ],
  },
  {
    label: "System",
    items: [
      {
        label: "Administration", href: "/administration/users-roles", icon: Settings, roles: ["administrator"],
        children: [
          { label: "Users & Roles", href: "/administration/users-roles" },
          { label: "Workflow Settings", href: "/administration/workflow-settings" },
          { label: "Templates", href: "/administration/templates" },
          { label: "Integrations", href: "/administration/integrations" },
          { label: "Audit Logs", href: "/administration/audit-logs" },
          { label: "Careers Portal Settings", href: "/administration/careers-portal-settings" },
        ],
      },
    ],
  },
];

export const roleLabels: Record<RoleId, string> = { administrator: "Administrator", recruiter: "Recruiter", "hiring-manager": "Hiring Manager", interviewer: "Interviewer" };

export const rolePermissions: Record<RoleId, string> = {
  administrator: "Everything, including users, workflow, templates and the careers portal.",
  recruiter: "Opportunities, candidates, applications, interviews, offers, placements and reporting.",
  "hiring-manager": "Their opportunities and applications, interviews, assessments, offers and reporting.",
  interviewer: "Interviews and assessments assigned to them.",
};

export const visibleNavigation = (role: RoleId) =>
  navigation.map((section) => ({ ...section, items: section.items.filter((item) => item.roles.includes(role)) })).filter((section) => section.items.length);

/** The most specific sidebar link for a path, so detail pages keep their parent highlighted. */
export function activeHref(path: string) {
  const hrefs = navigation.flatMap((s) => s.items.flatMap((i) => (i.children ? i.children.map((c) => c.href) : [i.href])));
  return hrefs.filter((href) => path === href || path.startsWith(`${href}/`)).sort((a, b) => b.length - a.length)[0] ?? "";
}
