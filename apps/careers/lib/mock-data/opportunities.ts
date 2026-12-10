/** Fictional vacancies for demonstration only. */
import { getCategory } from "./categories";
import type { Arrangement, EmploymentType, Level, Opportunity } from "./types";

/** Fixed "today" so demo dates stay consistent between builds and tests. */
export const DEMO_TODAY = "2026-12-10";

const addDays = (days: number) => new Date(Date.parse(DEMO_TODAY) + days * 86_400_000).toISOString().slice(0, 10);

const types: Record<string, EmploymentType> = { F: "Full-time", C: "Contract", I: "Internship" };
const arrangements: Record<string, Arrangement> = { O: "On-site", H: "Hybrid", R: "Remote" };
const levels: Record<string, Level> = { E: "Entry-level", M: "Mid-level", S: "Senior", L: "Lead" };

// title | category | location | type | arrangement | level | days ago | closes in | featured | summary
const rows = `
Senior Business Analyst|business-strategy|Johannesburg|F|H|S|2|28|1|Turn insights into impact and drive better business decisions.
Business Analyst|business-strategy|Johannesburg|F|H|M|0|30|0|Turn insights into impact and drive better business decisions.
Strategy Consultant|business-strategy|Cape Town|C|R|S|8|20|1|Help leadership teams set direction and follow through.
Strategy & Planning Intern|business-strategy|Pretoria|I|O|E|12|35|0|Learn how strategy becomes a plan the business can deliver.
Operations Coordinator|operations|Pretoria|F|O|E|1|24|1|Keep our operations running smoothly and efficiently across teams.
Operations Manager|operations|Johannesburg|F|H|L|9|18|0|Lead a delivery team and raise the standard of our service.
Supply Chain Planner|operations|Durban|F|O|M|6|22|0|Plan supply and demand so work never waits.
Process Improvement Specialist|operations|Rustenburg|C|H|M|15|15|0|Find better ways of working and make them stick.
Data Analyst|technology-data|Johannesburg|F|H|M|0|27|0|Transform data into meaningful insights that shape our business.
Data Engineer|technology-data|Johannesburg|F|H|S|3|25|1|Build dependable data pipelines that the business can trust.
Software Engineer|technology-data|Johannesburg|F|H|M|1|29|1|Build scalable, high-quality solutions that power our business and customers.
Cloud Platform Engineer|technology-data|Cape Town|F|R|S|7|26|0|Run secure, resilient cloud platforms for our teams.
Software Development Intern|technology-data|Pretoria|I|H|E|5|33|0|Ship real features with an experienced engineering team.
Mechanical Engineer|engineering|Rustenburg|F|O|M|4|21|1|Improve the reliability of the equipment our clients depend on.
Electrical Engineer|engineering|Durban|F|O|M|10|19|0|Design and deliver safe electrical systems.
Project Engineer|engineering|Johannesburg|C|H|S|13|17|0|Take engineering projects from scope to handover.
Graduate Engineer|engineering|Gqeberha|I|O|E|18|40|0|Start your engineering career across live projects.
Finance Business Partner|finance|Johannesburg|F|H|S|2|23|1|Partner with business leaders to deliver financial insight, planning, and strategic support.
Financial Analyst|finance|Johannesburg|F|H|M|2|21|0|Turn insight into impact. Join HIMARK’s Finance team to deliver high-quality analysis, drive smarter decisions, and support the long-term growth of our business.
Management Accountant|finance|Johannesburg|F|H|M|4|16|0|Give teams a clear and timely view of performance.
Treasury Analyst|finance|Cape Town|F|H|M|5|20|0|Look after cash, funding and liquidity forecasting.
Finance Operations Specialist|finance|Durban|F|O|M|6|14|0|Keep our finance processes accurate and on time.
Senior Financial Accountant|finance|Johannesburg|F|H|S|7|25|0|Own statutory reporting and the integrity of our ledgers.
Senior Financial Analyst|finance|Johannesburg|F|H|S|11|18|0|Lead complex analysis and provide deeper insight to drive business performance.
FP&A Analyst|finance|Johannesburg|C|H|M|14|22|0|Support forecasting, performance analysis, and long-range planning across the Group.
People & Culture Business Partner|people-culture|Johannesburg|F|H|S|2|24|1|Partner with leaders to build high-performing teams.
Talent Development Specialist|people-culture|Pretoria|F|H|M|3|19|0|Design learning that helps people grow.
Employee Experience Lead|people-culture|Johannesburg|F|R|L|4|28|0|Shape how it feels to work at HIMARK.
People Operations Coordinator|people-culture|Cape Town|F|O|E|5|13|0|Make everyday people processes simple and dependable.
Organisational Development Specialist|people-culture|Durban|C|H|M|6|26|0|Help the organisation adapt and improve.
Marketing Lead|marketing-communications|Johannesburg|F|H|L|2|22|1|Set the marketing direction and lead its delivery.
Content & Brand Manager|marketing-communications|Johannesburg|F|H|S|3|18|0|Look after our story and how it shows up.
Communications Specialist|marketing-communications|Pretoria|F|H|M|4|20|0|Write clear communication for our people and clients.
Digital Marketing Specialist|marketing-communications|Cape Town|F|R|M|5|27|0|Grow our reach with measurable digital campaigns.
Design & Creative Specialist|marketing-communications|Johannesburg|C|H|M|6|17|0|Create work that makes complex ideas easy to see.
Legal Specialist|corporate-services|Johannesburg|F|H|S|2|23|0|Advise the business and manage legal risk.
Compliance Officer|corporate-services|Johannesburg|F|H|M|3|21|0|Help the business meet its obligations with confidence.
Facilities Coordinator|corporate-services|Pretoria|F|O|E|4|19|0|Keep our workplaces safe and welcoming.
Business Services Administrator|corporate-services|Cape Town|F|O|E|5|15|0|Provide dependable administrative support.
Procurement Administrator|corporate-services|Durban|C|O|E|6|12|0|Keep purchasing organised and compliant.
`;

const slugify = (value: string) =>
  value.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const financialAnalyst = {
  about: "As a Financial Analyst at HIMARK, you will provide meaningful financial insight that helps shape business performance, investment decisions, and strategic priorities. You’ll partner with finance and business leaders across the Group, combining strong analytical capability with commercial thinking to turn data into clear, actionable recommendations.",
  responsibilities: ["Prepare and analyse financial performance, forecasts, and variance reports.", "Support budgeting, planning, and long-range forecasting processes.", "Provide commercial and financial insight to business stakeholders and leadership.", "Develop and maintain financial models to evaluate initiatives, investments, and scenarios.", "Ensure the accuracy, integrity, and timely delivery of financial data and reports."],
  qualifications: ["Bachelor’s degree in Finance, Accounting, Economics, or a related field.", "3–5 years of relevant experience in financial analysis, corporate finance, or business performance.", "Strong Excel skills and experience with financial modelling and data analysis (e.g., Power BI, Tableau, or similar).", "Solid understanding of financial statements, budgeting, and forecasting.", "A professional qualification (e.g., CA(SA), CIMA, or CFA) is an advantage."],
  reference: "FIN-2026-004",
  closingDate: "2026-12-31",
};

const defaultBring = ["Analytical and curious, with a sharp eye for what matters to the business.", "A clear and confident communicator who can simplify complex information.", "Highly organised, with a strong sense of ownership and attention to detail.", "A collaborative mindset, with a proactive and solution-oriented approach."];

/** Salary is shown only for roles where publication is approved (CAR-DET-003). */
const publishedSalaries: Record<string, string> = {
  "Software Engineer": "R650 000 – R820 000 per year, cost to company",
  "Data Engineer": "R780 000 – R950 000 per year, cost to company",
};

const counters: Record<string, number> = {};

const build = (line: string): Opportunity => {
  const [title, categorySlug, location, type, arrangement, level, ago, closes, featured, summary] = line.split("|") as [string, string, string, string, string, string, string, string, string, string];
  const category = getCategory(categorySlug)!;
  const code = categorySlug.slice(0, 3).toUpperCase();
  counters[code] = (counters[code] ?? 0) + 1;
  const base: Opportunity = {
    slug: slugify(title),
    reference: `${code}-2026-${String(counters[code]! + 100)}`,
    title,
    categorySlug,
    location,
    type: types[type]!,
    arrangement: arrangements[arrangement]!,
    level: levels[level]!,
    postedAt: addDays(-Number(ago)),
    closingDate: addDays(Number(closes)),
    salary: publishedSalaries[title],
    featured: featured === "1",
    summary,
    about: `As a ${title} at HIMARK you will join our ${category.name} team in ${location}. ${summary}`,
    responsibilities: category.responsibilities,
    qualifications: category.qualifications,
    bring: defaultBring,
  };
  return title === "Financial Analyst" ? { ...base, ...financialAnalyst } : base;
};

const closedRole: Opportunity = {
  ...build("Payroll Intern|finance|Pretoria|I|O|E|45|-5|0|Support accurate and timely payroll."),
  closed: true,
};

export const opportunities: Opportunity[] = [...rows.trim().split("\n").map(build), closedRole];

export const locations = ["Johannesburg", "Pretoria", "Cape Town", "Durban", "Rustenburg", "Gqeberha"];
export const employmentTypes = Object.values(types);
export const workArrangements = Object.values(arrangements);
export const experienceLevels = Object.values(levels);
