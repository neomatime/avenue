import type { Category } from "./types";

const q = (id: string, question: string, hint: string) => ({ id, question, hint });

export const categories: Category[] = [
  {
    slug: "business-strategy",
    name: "Business & Strategy",
    intro: "Shape where the business goes next. Join a team that turns research, analysis and clear thinking into decisions that move HIMARK and its clients forward.",
    pillars: ["Strategy", "Business Analysis", "Transformation"],
    responsibilities: ["Gather and structure business requirements with stakeholders.", "Analyse performance and market information to inform decisions.", "Prepare clear recommendations and business cases.", "Track the delivery and benefits of strategic initiatives."],
    qualifications: ["Degree in Business, Commerce, Economics or a related field.", "Experience in analysis, consulting or strategy work.", "Strong written and verbal communication."],
    screening: [q("analysis", "Do you have experience with business or process analysis?", "E.g., requirements gathering or process mapping."), q("stakeholders", "Have you presented recommendations to senior stakeholders?", "E.g., steering committees or leadership teams."), q("change", "Have you worked on a business change initiative?", "E.g., a system rollout or operating model change.")],
  },
  {
    slug: "operations",
    name: "Operations",
    intro: "Keep the business running well. Join a team that plans, coordinates and improves the everyday work that our people and clients rely on.",
    pillars: ["Service Delivery", "Process Improvement", "Supply Chain"],
    responsibilities: ["Coordinate daily operational activity across teams.", "Monitor service levels and resolve issues early.", "Improve processes and document better ways of working.", "Report on operational performance."],
    qualifications: ["Diploma or degree in Operations, Logistics, Business or similar.", "Experience coordinating teams, suppliers or schedules.", "Organised, with a practical approach to problem solving."],
    screening: [q("coordination", "Have you coordinated operations across more than one team?", "E.g., shared schedules or handovers."), q("improvement", "Have you led a process improvement?", "E.g., reducing turnaround time or errors."), q("reporting", "Are you comfortable preparing operational reports?", "E.g., service level or capacity reporting.")],
  },
  {
    slug: "technology-data",
    name: "Technology & Data",
    intro: "Build the systems and insight behind better decisions. Join a team that designs, ships and looks after reliable software and data products.",
    pillars: ["Software Engineering", "Data & Insight", "Cloud Platforms"],
    responsibilities: ["Design, build and maintain reliable solutions.", "Turn business questions into data models, dashboards or services.", "Review work with peers and keep quality high.", "Look after security, performance and documentation."],
    qualifications: ["Degree or equivalent experience in Computer Science, Information Systems or similar.", "Practical experience with modern programming or data tools.", "A habit of testing and documenting your work."],
    screening: [q("code", "Do you have professional experience writing code or queries?", "E.g., TypeScript, Python, C# or SQL."), q("cloud", "Have you worked with a cloud platform?", "E.g., Azure, AWS or Google Cloud."), q("agile", "Have you delivered work in an agile team?", "E.g., sprints, reviews and shared backlogs.")],
  },
  {
    slug: "engineering",
    name: "Engineering",
    intro: "Solve real industry problems. Join a team of engineers who design, deliver and improve assets, plants and projects with safety first.",
    pillars: ["Design & Delivery", "Asset Reliability", "Safety & Quality"],
    responsibilities: ["Prepare engineering designs, calculations and specifications.", "Support project delivery on site and in the office.", "Improve the reliability and safety of assets.", "Work with contractors and clients to resolve technical issues."],
    qualifications: ["BEng, BSc Eng or BTech in a relevant engineering discipline.", "ECSA registration, or progress towards it, is an advantage.", "Experience on industrial or infrastructure projects."],
    screening: [q("ecsa", "Are you registered with ECSA or working towards it?", "Professional or candidate registration."), q("site", "Do you have site-based project experience?", "E.g., installation, commissioning or maintenance."), q("cad", "Are you proficient with engineering design software?", "E.g., AutoCAD, SolidWorks or Revit.")],
  },
  {
    slug: "finance",
    name: "Finance",
    intro: "Drive financial discipline, commercial insight and sustainable growth across the business. Join a finance team that partners with the business to create value, manage risk and enable long-term impact.",
    pillars: ["Business Finance", "Governance & Risk", "Value Creation"],
    responsibilities: ["Prepare and analyse financial performance, forecasts and variance reports.", "Support budgeting, planning and long-range forecasting.", "Provide commercial insight to business stakeholders.", "Ensure accurate and timely financial data and reporting."],
    qualifications: ["Bachelor’s degree in Finance, Accounting, Economics or a related field.", "Solid understanding of financial statements, budgeting and forecasting.", "A professional qualification (e.g., CA(SA), CIMA or CFA) is an advantage."],
    screening: [q("modelling", "Do you have experience with financial modelling?", "E.g., forecast models, scenario analysis or valuation models."), q("excel", "Do you have advanced Excel proficiency?", "E.g., XLOOKUP, INDEX/MATCH, pivot tables and data analysis."), q("bi", "Do you have experience using Power BI, Tableau or similar tools?", "E.g., dashboards, data visualisation or business reporting.")],
  },
  {
    slug: "people-culture",
    name: "People & Culture",
    intro: "Build a people-first, high-performance culture. Join a team that shapes employee experience, develops talent, and creates an environment where people and the business can grow together.",
    pillars: ["People-First", "Talent Growth", "Culture & Belonging"],
    responsibilities: ["Partner with leaders on people priorities.", "Support development, engagement and performance conversations.", "Improve the employee experience from joining onwards.", "Keep people processes fair, consistent and compliant."],
    qualifications: ["Degree in Human Resources, Industrial Psychology or a related field.", "Working knowledge of South African labour legislation.", "Discretion and strong interpersonal skills."],
    screening: [q("labour", "Do you have working knowledge of South African labour legislation?", "E.g., LRA, BCEA and EEA."), q("partnering", "Have you partnered with line managers on people matters?", "E.g., performance or engagement."), q("programmes", "Have you run a people programme?", "E.g., onboarding or learning.")],
  },
  {
    slug: "marketing-communications",
    name: "Marketing & Communications",
    intro: "Shape how we tell our story, build our brand and create meaningful connections with clients, partners and the market. Join a creative and strategic team that drives HIMARK’s growth and impact.",
    pillars: ["Brand & Story", "Growth Marketing", "Stakeholder Engagement"],
    responsibilities: ["Plan and deliver campaigns and content.", "Look after the brand across channels.", "Measure results and improve what we publish.", "Work with stakeholders on clear communication."],
    qualifications: ["Degree or diploma in Marketing, Communications, Design or similar.", "A portfolio of campaigns, writing or design work.", "Comfort with digital channels and analytics."],
    screening: [q("campaigns", "Have you planned and delivered a campaign?", "E.g., digital, brand or internal."), q("analytics", "Do you use analytics to measure your work?", "E.g., web, social or email metrics."), q("portfolio", "Can you share a portfolio of your work?", "Add the link on the previous step.")],
  },
  {
    slug: "corporate-services",
    name: "Corporate Services",
    intro: "Enable the business to operate at its best. Join a team that provides critical support across legal, compliance, facilities, administration and business services, helping HIMARK deliver on its growth ambitions.",
    pillars: ["Business Enablement", "Governance & Compliance", "Operational Excellence"],
    responsibilities: ["Provide dependable support to teams across the business.", "Maintain accurate records, contracts and registers.", "Help the business meet its governance obligations.", "Manage suppliers and internal service requests."],
    qualifications: ["Relevant degree or diploma in Law, Administration, Supply Chain or similar.", "Experience in a corporate support function.", "Attention to detail and sound judgement."],
    screening: [q("compliance", "Have you worked with compliance or governance requirements?", "E.g., POPIA, policies or registers."), q("suppliers", "Do you have supplier or contract management experience?", "E.g., renewals and service levels."), q("admin", "Are you confident maintaining business records?", "E.g., document control.")],
  },
];

export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
export const categoryName = (slug: string) => getCategory(slug)?.name ?? slug;
