import type { Application, Assessment, Candidate, Db, Interview, Offer, Opportunity, OpportunityStatus, Placement, Question, Source, Stage, Template, User } from "./types";

// Every person, company record and figure here is invented for demonstration.

/** The demonstration's "today", so screens look the same whenever they are opened. */
export const TODAY = "2026-12-09";

export const addDays = (iso: string, days: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
const ago = (days: number) => addDays(TODAY, -days);
const pad = (n: number, width = 3) => String(n).padStart(width, "0");
const at = <T,>(list: readonly T[], i: number) => list[i % list.length]!;

export const departments = ["Finance", "Technology", "Operations", "Marketing", "Consulting", "People & Culture", "Supply Chain", "Mining & Resources"];
export const categories = ["Professional", "Technical", "Operations", "Commercial", "Management", "Graduate"];
export const locations = ["Johannesburg", "Sandton", "Pretoria", "Cape Town", "Durban", "Rustenburg", "Polokwane", "Gqeberha"];
export const employmentTypes = ["Full-time", "Part-time", "Contract", "Internship"];
export const workArrangements = ["Hybrid", "On-site", "Remote"];
export const seniorities = ["Entry", "Intermediate", "Senior", "Lead"];

const users = (
  [
    ["u1", "Naledi Mokoena", "administrator", "Talent Acquisition Lead", "People & Culture", "Active", "Today, 09:24"],
    ["u2", "Lerato Dlamini", "recruiter", "Recruiter", "People & Culture", "Active", "Today, 08:57"],
    ["u3", "Siyabonga Ndlovu", "hiring-manager", "Operations Director", "Operations", "Active", "Yesterday, 16:40"],
    ["u4", "Kgomotso Molefe", "interviewer", "Senior Engineer", "Technology", "Active", "Yesterday, 14:05"],
    ["u5", "Sibusiso Phiri", "hiring-manager", "Finance Manager", "Finance", "Active", "2 days ago"],
    ["u6", "Anele Khumalo", "recruiter", "Recruiter", "People & Culture", "Active", "Today, 07:51"],
    ["u7", "Nomsa Zwane", "hiring-manager", "Head of Delivery", "Consulting", "Active", "Yesterday, 11:18"],
    ["u8", "Palesa Kgomo", "recruiter", "Talent Coordinator", "People & Culture", "Pending", "Not yet signed in"],
    ["u9", "Lunga Zulu", "interviewer", "Marketing Lead", "Marketing", "Active", "3 days ago"],
    ["u10", "Mpho Rametsi", "administrator", "HR Systems Manager", "People & Culture", "Active", "Today, 10:02"],
  ] as const
).map(([id, name, role, title, department, status, lastActive]): User => ({ id, name, role, title, department, status, lastActive, email: `${name.toLowerCase().replace(" ", ".")}@demo.avenue.example` }));

export const baseQuestions: Question[] = [
  { id: "q1", label: "Do you hold a qualification relevant to this role?", type: "Yes / No", required: true },
  { id: "q2", label: "How many years of relevant experience do you have?", type: "Number", required: true },
  { id: "q3", label: "Are you legally authorised to work in South Africa?", type: "Yes / No", required: true },
  { id: "q4", label: "What interests you about this opportunity?", type: "Long text", required: false },
];

// title, department, category, location, type, arrangement, seniority, min, max, status, featured, days since created
const roles: [string, string, string, string, string, string, string, number, number, OpportunityStatus, boolean, number][] = [
  ["Financial Analyst", "Finance", "Professional", "Johannesburg", "Full-time", "Hybrid", "Intermediate", 420000, 560000, "Published", true, 21],
  ["Data Engineer", "Technology", "Technical", "Johannesburg", "Full-time", "Hybrid", "Senior", 720000, 920000, "Published", true, 18],
  ["Operations Manager", "Operations", "Management", "Rustenburg", "Full-time", "On-site", "Lead", 850000, 1050000, "Published", true, 25],
  ["Marketing Specialist", "Marketing", "Commercial", "Johannesburg", "Full-time", "Hybrid", "Intermediate", 380000, 480000, "Published", true, 12],
  ["Business Analyst", "Consulting", "Professional", "Sandton", "Full-time", "Hybrid", "Intermediate", 480000, 640000, "Published", false, 6],
  ["Mining Operations Consultant", "Mining & Resources", "Professional", "Polokwane", "Contract", "On-site", "Senior", 780000, 960000, "Published", true, 30],
  ["HR Business Partner", "People & Culture", "Professional", "Johannesburg", "Full-time", "Hybrid", "Senior", 650000, 800000, "Published", false, 4],
  ["Supply Chain Analyst", "Supply Chain", "Operations", "Rustenburg", "Full-time", "On-site", "Intermediate", 390000, 500000, "Published", false, 3],
  ["Project Manager", "Consulting", "Management", "Johannesburg", "Full-time", "Hybrid", "Senior", 700000, 880000, "Published", true, 16],
  ["Solutions Architect", "Technology", "Technical", "Cape Town", "Full-time", "Remote", "Lead", 1050000, 1300000, "Published", false, 2],
  ["Commercial Analyst", "Finance", "Commercial", "Sandton", "Full-time", "Hybrid", "Intermediate", 450000, 580000, "Published", false, 1],
  ["Graduate Analyst", "Consulting", "Graduate", "Pretoria", "Internship", "Hybrid", "Entry", 180000, 220000, "Published", false, 5],
  ["Safety Officer", "Mining & Resources", "Operations", "Rustenburg", "Full-time", "On-site", "Intermediate", 420000, 520000, "Published", false, 34],
  ["Software Engineer", "Technology", "Technical", "Cape Town", "Full-time", "Hybrid", "Intermediate", 560000, 760000, "In Review", false, 3],
  ["Procurement Specialist", "Supply Chain", "Professional", "Durban", "Full-time", "Hybrid", "Intermediate", 440000, 560000, "In Review", false, 2],
  ["Brand Manager", "Marketing", "Management", "Johannesburg", "Full-time", "Hybrid", "Lead", 700000, 850000, "Draft", false, 1],
  ["Payroll Administrator", "Finance", "Professional", "Pretoria", "Part-time", "On-site", "Entry", 220000, 280000, "Draft", false, 2],
  ["Cloud Engineer", "Technology", "Technical", "Johannesburg", "Contract", "Remote", "Senior", 800000, 980000, "Draft", false, 6],
  ["Learning Specialist", "People & Culture", "Professional", "Sandton", "Full-time", "Hybrid", "Intermediate", 400000, 500000, "Draft", false, 9],
  ["Warehouse Supervisor", "Supply Chain", "Operations", "Gqeberha", "Full-time", "On-site", "Intermediate", 320000, 400000, "Closed", false, 60],
  ["Executive Assistant", "Operations", "Operations", "Sandton", "Full-time", "On-site", "Intermediate", 360000, 440000, "Closed", false, 55],
  ["Metallurgist", "Mining & Resources", "Technical", "Polokwane", "Full-time", "On-site", "Senior", 750000, 900000, "Archived", false, 140],
  ["Digital Designer", "Marketing", "Professional", "Cape Town", "Contract", "Remote", "Intermediate", 380000, 470000, "Archived", false, 120],
  ["Legal Counsel", "People & Culture", "Professional", "Johannesburg", "Full-time", "Hybrid", "Senior", 900000, 1100000, "Archived", false, 110],
];

const prefix: Record<string, string> = { Finance: "FIN", Technology: "TEC", Operations: "OPS", Marketing: "MKT", Consulting: "CON", "People & Culture": "PPL", "Supply Chain": "SCM", "Mining & Resources": "MIN" };
const managers: Record<string, string> = { Finance: "u5", Technology: "u4", Operations: "u3", Marketing: "u9", Consulting: "u7", "People & Culture": "u1", "Supply Chain": "u3", "Mining & Resources": "u3" };

const opportunities: Opportunity[] = roles.map(([title, department, category, location, employmentType, workArrangement, seniority, salaryMin, salaryMax, status, featured, age], i) => ({
  id: `op${i + 1}`,
  ref: `${prefix[department]}-2026-${pad(i + 1)}`,
  title, department, category, location, employmentType, workArrangement, seniority, salaryMin, salaryMax, status, featured,
  showSalary: i % 3 !== 2,
  description: `Join our ${department} team as a ${title}. You will help HIMARK clients make better decisions through dependable, well-documented work and close collaboration with colleagues across the business.`,
  responsibilities: [`Own the day-to-day ${department.toLowerCase()} work for your area`, "Report progress and risks clearly to stakeholders", "Improve the processes and tools the team relies on"],
  qualifications: ["A relevant degree, diploma or equivalent experience", "Clear written and spoken communication"],
  experience: seniority === "Entry" ? "Up to 2 years" : seniority === "Intermediate" ? "3 to 5 years" : "6 years or more",
  benefits: ["Medical aid contribution", "Retirement fund", "Learning budget"],
  closingDate: status === "Closed" ? ago(10) : status === "Archived" ? ago(70) : addDays(TODAY, 8 + (i % 5) * 6),
  createdAt: ago(age),
  updatedAt: ago(Math.min(age, i % 4)),
  ownerId: at(["u1", "u2", "u6"], i),
  managerId: managers[department]!,
  vacancies: i % 7 === 2 ? 2 : 1,
  questions: baseQuestions,
  ...(status === "Archived" ? { archiveReason: at(["Position filled", "Role no longer required", "Recruitment on hold"], i) } : {}),
}));

const people = [
  "Thabo Maseko", "Kgomotso Sithebe", "Rendani Mulaudzi", "Lerato Sithole", "Mpho Sekgala", "Zanele Thobela", "Dylan Govender", "Nandi Mthembu",
  "Karabo Phiri", "Musa Mdluli", "Tebogo Pheto", "Ayanda Vilakazi", "Sizwe Ncube", "Lindiwe Mokwena", "Bonga Tshabalala", "Refilwe Maseko",
  "Andile Cele", "Nomvula Ngcobo", "Thabiso Modise", "Zinhle Buthelezi", "Johan Pretorius", "Priya Naidoo", "Aisha Patel", "Michael Daniels",
  "Keratile Ndlovu", "Reabetswe Molefe", "Mandla Phakathi", "Chantel Jacobs", "Siphesihle Gumede", "Yusuf Adams", "Boitumelo Tau", "Carla van Wyk",
];
const employers = ["Aurelia Mining", "Ubuhle Resources", "Marula Bank", "Kestrel Logistics", "Protea Digital", "Summit Advisory", "Highveld Foods", "Cape Harbour Group"];
const universities = ["University of the Witwatersrand", "University of Johannesburg", "University of Pretoria", "University of Cape Town", "Tshwane University of Technology"];
const fields: [string, string, string[]][] = [
  ["Financial Analyst", "BCom Financial Management", ["Financial analysis", "Forecasting", "Excel"]],
  ["Data Analyst", "BSc Computer Science", ["SQL", "Python", "Power BI"]],
  ["Operations Lead", "BTech Industrial Engineering", ["Process improvement", "Safety", "Planning"]],
  ["Marketing Coordinator", "BA Marketing Communication", ["Campaigns", "Content", "Analytics"]],
  ["Business Analyst", "BCom Information Systems", ["Requirements", "Process mapping", "Stakeholders"]],
  ["HR Officer", "BA Human Resource Management", ["Employee relations", "Recruitment", "Policy"]],
  ["Supply Planner", "National Diploma Logistics", ["Inventory", "Procurement", "SAP"]],
  ["Software Developer", "BEng Software Engineering", ["TypeScript", "Cloud", "APIs"]],
];
const statusLine = ["Profile updated", "Application received", "CV uploaded", "Interview feedback added", "Note added"];

const candidates: Candidate[] = people.map((name, i) => {
  const [firstName, ...rest] = name.split(" ");
  const lastName = rest.join(" ");
  const [currentRole, qualification, skills] = at(fields, i);
  const years = 2 + ((i * 3) % 11);
  const added = ago(2 + ((i * 5) % 70));
  return {
    id: `c${i + 1}`,
    ref: `CAN-${pad(4301 + i, 6)}`,
    firstName: firstName!,
    lastName,
    email: `${name.toLowerCase().replaceAll(" ", ".")}@example.com`,
    phone: `+27 ${at([82, 72, 83, 71], i)} 000 ${pad(1000 + i * 37, 4)}`,
    location: at(locations, i),
    currentRole,
    employer: at(employers, i),
    experienceYears: years,
    qualification,
    source: at<Source>(["AVENUE Careers", "AVENUE Careers", "LinkedIn", "Referral", "Agency", "Other"], i),
    addedAt: added,
    lastActivity: ago(i % 9),
    summary: `${currentRole} with ${years} years of experience in ${skills[0]!.toLowerCase()} and ${skills[1]!.toLowerCase()}. Looking for a role with room to grow.`,
    skills,
    employment: [
      { title: currentRole, employer: at(employers, i), period: `${2026 - Math.min(years, 3)} – Present`, points: [`Responsible for ${skills[0]!.toLowerCase()} across the team`, "Worked closely with managers on monthly reporting"] },
      { title: `Junior ${currentRole}`, employer: at(employers, i + 3), period: `${2026 - years} – ${2026 - Math.min(years, 3)}`, points: [`Supported ${skills[1]!.toLowerCase()} and documentation`] },
    ],
    education: [{ qualification, institution: at(universities, i), period: `${2023 - years} – ${2026 - years}` }],
    certifications: i % 3 === 0 ? ["Project management foundations"] : [],
    documents: [
      { name: `${firstName}_${lastName.replaceAll(" ", "_")}_CV.pdf`, kind: "CV", size: "1.2 MB", at: added },
      { name: "Qualification_certificate.pdf", kind: "Qualification", size: "640 KB", at: added },
    ],
    availability: at(["Available now", "30 days notice", "Available now", "60 days notice"], i),
    salaryExpectation: 300000 + ((i * 47) % 60) * 10000,
    inTalentPool: i % 3 !== 1,
    segment: at(["Finance talent", "Data and analytics", "Mining operations", "Graduate talent"], i),
    consent: i % 11 === 5 ? { status: "Expiring", expires: addDays(TODAY, 14) } : i % 17 === 9 ? { status: "Withdrawn", expires: ago(3) } : { status: "Granted", expires: addDays(TODAY, 200 + i * 9) },
    archived: false,
    activity: [
      { at: ago(i % 9), text: at(statusLine, i), by: at(["Naledi Mokoena", "Lerato Dlamini", "Anele Khumalo"], i) },
      { at: added, text: "Candidate added to AVENUE Talent", by: "System" },
    ],
  };
});

// candidate, opportunity, stage, days since applied. The first six are hires, the next five are at offer.
const applied: [number, number, Stage, number][] = [
  [13, 20, "Hired", 66], [14, 21, "Hired", 61], [15, 13, "Hired", 44], [16, 7, "Hired", 39], [17, 3, "Hired", 33], [18, 1, "Hired", 29],
  [11, 9, "Offer", 27], [12, 2, "Offer", 24], [19, 6, "Offer", 22], [20, 4, "Offer", 19], [21, 3, "Offer", 23],
  [1, 1, "Interview", 8], [2, 5, "Interview", 9], [3, 9, "Interview", 10], [4, 2, "Interview", 7], [5, 2, "Assessment", 12],
  [6, 10, "Shortlisted", 6], [7, 1, "Assessment", 13], [8, 11, "Shortlisted", 4], [9, 3, "Interview", 15], [10, 6, "Assessment", 17],
  [22, 5, "Shortlisted", 5], [23, 4, "Screening", 4], [24, 2, "Screening", 3], [25, 1, "Screening", 3], [26, 1, "Screening", 2],
  [27, 8, "Submitted", 1], [28, 12, "Submitted", 1], [29, 12, "Submitted", 0], [30, 5, "Submitted", 0], [31, 7, "Submitted", 0], [32, 4, "Submitted", 2],
  [1, 11, "Submitted", 1], [3, 1, "Screening", 6], [5, 14, "Screening", 2], [8, 1, "Submitted", 0], [10, 3, "Rejected", 20],
  [22, 9, "Rejected", 18], [24, 10, "Withdrawn", 14], [26, 6, "Rejected", 25], [28, 5, "Screening", 3], [30, 11, "Shortlisted", 5],
  [2, 2, "Rejected", 16], [7, 9, "Interview", 11],
];

const applications: Application[] = applied.map(([candidate, opportunity, stage, days], i) => {
  const person = candidates[candidate - 1]!;
  const appliedAt = ago(days);
  return {
    id: `a${i + 1}`,
    ref: `APP-${pad(4821 + i, 6)}`,
    candidateId: person.id,
    opportunityId: `op${opportunity}`,
    appliedAt,
    stage,
    priority: at(["High", "Medium", "Medium", "Low"] as const, i),
    recruiterId: at(["u1", "u2", "u6"], i),
    rating: 3 + (i % 3),
    source: person.source,
    answers: [
      { question: baseQuestions[0]!.label, answer: "Yes" },
      { question: baseQuestions[1]!.label, answer: String(person.experienceYears) },
      { question: baseQuestions[2]!.label, answer: "Yes" },
    ],
    checklist: {},
    scores: (stage === "Submitted" ? {} : { experience: 3 + (i % 3), technical: 3 + ((i + 1) % 3), communication: 3 + ((i + 2) % 3) }) as Record<string, number>,
    recommendation: "",
    comments: "",
    notes: i % 4 === 0 ? [{ id: `n${i}`, at: appliedAt, by: "Naledi Mokoena", text: "Strong background for this role. Worth a closer look." }] : [],
    history: [{ at: appliedAt, text: `Application submitted via ${person.source}`, by: "System" }],
  };
});

// application, type, day offset from today, start, end, format, status
const meetings: [string, string, number, string, string, Interview["format"], Interview["status"]][] = [
  ["a12", "First interview", 0, "09:00", "10:00", "Online video", "Scheduled"],
  ["a13", "Technical interview", 0, "11:00", "12:00", "Online video", "Scheduled"],
  ["a14", "Panel interview", 0, "14:00", "15:00", "In person", "Scheduled"],
  ["a15", "Final interview", 1, "10:00", "11:00", "Online video", "Pending"],
  ["a20", "Panel interview", 2, "13:00", "14:00", "In person", "Scheduled"],
  ["a44", "First interview", 6, "09:30", "10:30", "Phone", "Scheduled"],
  ["a12", "Screening call", -5, "15:00", "15:30", "Phone", "Completed"],
  ["a7", "Final interview", -12, "10:00", "11:00", "In person", "Completed"],
  ["a8", "Technical interview", -9, "11:00", "12:00", "Online video", "Completed"],
  ["a9", "Panel interview", -8, "14:00", "15:00", "In person", "Completed"],
  ["a18", "First interview", -2, "09:00", "10:00", "Online video", "Completed"],
  ["a37", "First interview", -6, "16:00", "16:45", "Online video", "Cancelled"],
  ["a16", "Technical interview", 8, "10:00", "11:00", "Online video", "Scheduled"],
];

const interviews: Interview[] = meetings.map(([applicationId, type, offset, start, end, format, status], i) => ({
  id: `i${i + 1}`,
  applicationId, type, start, end, format, status,
  date: addDays(TODAY, offset),
  location: format === "In person" ? "HIMARK Johannesburg, Boardroom 2" : format === "Phone" ? "The recruiter will call the candidate" : "Online meeting link (demonstration)",
  instructions: "Please have your identity document and a recent example of your work to hand.",
  panelIds: [...at([["u1", "u5"], ["u2", "u4"], ["u3", "u1", "u9"]], i)],
  ratings: (status === "Completed" ? { technical: 4, problem: 4, communication: 5, teamwork: 4 } : {}) as Record<string, number>,
  feedback: status === "Completed" ? "Prepared, clear and thoughtful. Gave specific examples from recent work." : "",
  recommendation: status === "Completed" ? "Progress" : "",
}));

const tests: [string, string, Assessment["type"], Assessment["status"], number, number, number[]][] = [
  ["a16", "Technical assessment", "Technical", "In Progress", 60, 2, []],
  ["a18", "Financial modelling test", "Skills", "Completed", 100, -1, [18, 16, 17]],
  ["a21", "Situational judgement", "Situational", "Not Started", 0, 4, []],
  ["a15", "Data analysis case", "Technical", "Completed", 100, -3, [17, 14, 19]],
  ["a7", "Leadership and behavioural", "Behavioural", "Completed", 100, -14, [15, 18, 16]],
  ["a8", "Aptitude test", "Aptitude", "Completed", 100, -11, [19, 17, 18]],
  ["a12", "Numerical reasoning", "Aptitude", "Not Started", 0, 3, []],
  ["a20", "Operations case study", "Skills", "In Progress", 35, 1, []],
  ["a13", "Written communication", "Skills", "Expired", 20, -2, []],
  ["a9", "Safety and compliance", "Behavioural", "Completed", 100, -10, [13, 15, 12]],
];

export const assessmentSections = ["Core knowledge", "Problem solving", "Communication"];

const assessments: Assessment[] = tests.map(([applicationId, name, type, status, progress, due, scores], i) => ({
  id: `s${i + 1}`,
  name, type, applicationId, status, progress,
  assignedAt: addDays(TODAY, due - 7),
  dueAt: addDays(TODAY, due),
  sections: assessmentSections.map((section, n) => ({ name: section, max: 20, score: scores[n] ?? 0 })),
  reviewerComment: status === "Completed" ? "Solid result with clear reasoning." : "",
  recommendation: status === "Completed" ? "Progress" : "",
}));

const offerRows: [string, Offer["status"]][] = [
  ["a1", "Accepted"], ["a2", "Accepted"], ["a3", "Accepted"], ["a4", "Accepted"], ["a5", "Accepted"], ["a6", "Accepted"],
  ["a7", "Issued"], ["a8", "Pending Approval"], ["a9", "Approved"], ["a10", "Draft"], ["a11", "Declined"],
];

const offers: Offer[] = offerRows.map(([applicationId, status], i) => {
  const application = applications.find((a) => a.id === applicationId)!;
  const role = opportunities.find((o) => o.id === application.opportunityId)!;
  // Hires took different lengths of time, so the time-to-hire figures mean something.
  const created = addDays(application.appliedAt, status === "Accepted" ? [22, 9, 18, 11, 14, 8][i]! : 12);
  const step = (days: number, text: string, by: string) => ({ at: addDays(created, days), text, by });
  return {
    id: `f${i + 1}`,
    ref: `OFF-2026-${pad(i + 1)}`,
    applicationId, status,
    position: role.title,
    department: role.department,
    employmentType: role.employmentType,
    salary: Math.round((role.salaryMin + role.salaryMax) / 20000) * 10000,
    startDate: addDays(TODAY, status === "Accepted" ? -18 + i * 9 : 25 + i * 3),
    // A decided offer expired around its decision, always before the start date.
    expiry: status === "Accepted" || status === "Declined" ? addDays(created, 10) : addDays(TODAY, 7 + i),
    benefits: role.benefits,
    conditions: "Subject to reference checks and verification of qualifications.",
    createdAt: created,
    history: [
      step(0, "Offer drafted", "Naledi Mokoena"),
      ...(status === "Draft" ? [] : [step(1, "Sent for approval", "Naledi Mokoena")]),
      ...(["Approved", "Issued", "Accepted", "Declined"].includes(status) ? [step(2, "Approved", "Siyabonga Ndlovu")] : []),
      ...(["Issued", "Accepted", "Declined"].includes(status) ? [step(3, "Issued to candidate (demonstration)", "Naledi Mokoena")] : []),
      ...(status === "Accepted" || status === "Declined" ? [step(5, `Candidate ${status.toLowerCase()} the offer`, "Candidate")] : []),
    ],
  };
});

export const onboardingSteps = ["Signed offer received", "Identity and qualification checks", "Equipment requested", "Workspace and access prepared", "Induction scheduled", "Handover to line manager"];

const placements: Placement[] = offers
  .filter((o) => o.status === "Accepted")
  .map((offer, i) => {
    const application = applications.find((a) => a.id === offer.applicationId)!;
    const done = [6, 6, 4, 3, 2, 1][i]!;
    return {
      id: `p${i + 1}`,
      offerId: offer.id,
      candidateId: application.candidateId,
      position: offer.position,
      department: offer.department,
      startDate: offer.startDate,
      status: done === 6 ? "Completed" : done >= 4 ? "Started" : done >= 2 ? "Onboarding" : "Pre-boarding",
      managerId: managers[offer.department]!,
      checklist: onboardingSteps.map((label, n) => ({ label, done: n < done })),
      handoverNotes: "",
      handedOver: done === 6,
    };
  });

const templates = (
  [
    ["Interview invitation: first round", "Interview", "Interview invitation: {{opportunity_title}}", "Thank you for applying for the {{opportunity_title}} role. We would like to invite you to a first-round interview.\n\nDate: {{interview_date}}\nTime: {{interview_time}}\nFormat: {{interview_format}}"],
    ["Interview invitation: panel", "Interview", "Panel interview: {{opportunity_title}}", "We would like to invite you to a panel interview on {{interview_date}} at {{interview_time}}."],
    ["Assessment invitation", "Assessment", "Your assessment for {{opportunity_title}}", "Please complete your assessment by {{due_date}}."],
    ["Offer letter: permanent", "Offer", "Offer of employment: {{opportunity_title}}", "We are pleased to offer you the position of {{opportunity_title}}, starting {{start_date}}."],
    ["Application received", "Email", "We received your application", "Thank you for applying for the {{opportunity_title}} role. We will be in touch."],
    ["Application unsuccessful", "Candidate communication", "Your application for {{opportunity_title}}", "Thank you for your interest. On this occasion we will not be taking your application further."],
  ] as const
).map(([name, category, subject, body], i): Template => ({
  id: `t${i + 1}`,
  name, category, subject,
  body: `Dear {{candidate_first_name}},\n\n${body}\n\nKind regards,\nTalent Acquisition`,
  status: i === 5 ? "Draft" : "Active",
  updatedAt: ago(i * 3 + 1),
  updatedBy: at(["Naledi Mokoena", "Lerato Dlamini"], i),
}));

const audit = (
  [
    ["Updated opportunity", "Opportunities", "FIN-2026-001", "Closing date changed", "Naledi Mokoena"],
    ["Added candidate", "Candidates", "CAN-004332", "Added manually", "Lerato Dlamini"],
    ["Scheduled interview", "Interviews", "APP-004832", "First interview", "Anele Khumalo"],
    ["Moved application", "Applications", "APP-004833", "Screening to Interview", "Lerato Dlamini"],
    ["Approved offer", "Offers", "OFF-2026-009", "Approval recorded", "Siyabonga Ndlovu"],
    ["Changed user role", "Administration", "Lunga Zulu", "Recruiter to Interviewer", "Mpho Rametsi"],
    ["Exported report", "Reporting", "Recruitment summary", "CSV", "Naledi Mokoena"],
    ["Rejected application", "Applications", "APP-004858", "Not a fit for this role", "Naledi Mokoena"],
    ["Archived opportunity", "Opportunities", "MIN-2026-022", "Position filled", "Anele Khumalo"],
    ["Edited template", "Administration", "Interview invitation", "Wording updated", "Mpho Rametsi"],
    ["Updated placement", "Placements", "Onboarding checklist", "Equipment requested", "Lerato Dlamini"],
    ["Completed assessment review", "Assessments", "Aptitude test", "Recommended to progress", "Kgomotso Molefe"],
  ] as const
).map(([action, module, record, detail, user], i) => ({ id: `g${i + 1}`, action, module, record, detail, user, at: `${ago(Math.floor(i / 2))}T${pad(16 - (i % 8), 2)}:${pad((i * 17) % 60, 2)}` }));

export function createSeed(): Db {
  return {
    users, opportunities, candidates, applications, interviews, assessments, offers, placements, templates, audit,
    integrations: (
      [
        ["Single sign-on", "Identity", "Staff sign-in through your company directory."],
        ["Video meetings", "Collaboration", "Create meeting links for online interviews."],
        ["Calendar", "Scheduling", "Send interview invitations to calendars."],
        ["Email delivery", "Communication", "Send candidate messages from your domain."],
        ["Document storage", "Files", "Keep CVs and documents in private storage."],
        ["Job boards", "Sourcing", "Post published roles to external boards."],
        ["HR system", "People data", "Hand over placements to your HR system."],
      ] as const
    ).map(([name, category, description], i) => ({ id: `x${i + 1}`, name, category, description, connected: i < 3, lastSync: i < 3 ? "Today, 09:00" : "Never" })),
    workflow: (
      [
        ["Submitted", "Application intake and checks", "1 business day", "Acknowledge the application"],
        ["Screening", "Review against the role requirements", "3 business days", "Assign a recruiter"],
        ["Shortlisted", "Qualified for further review", "2 business days", "Notify the hiring manager"],
        ["Interview", "Interviews and feedback", "5 business days", "Ask the panel for scorecards"],
        ["Assessment", "Tests and practical exercises", "5 business days", "Send the assessment"],
        ["Offer", "Prepare and approve an offer", "3 business days", "Route for approval"],
        ["Hired", "Offer accepted, onboarding starts", "3 business days", "Create a placement"],
        ["Rejected", "Not proceeding", "No target", "Send the outcome message"],
        ["Withdrawn", "Candidate withdrew", "No target", "None"],
      ] as const
    ).map(([id, description, sla, rule]) => ({ id, description, sla, rule, enabled: true })),
    rules: { offerApproval: true, placementApproval: false, slaTracking: true, automation: true },
    portal: {
      name: "HIMARK",
      tagline: "Build what's next with HIMARK",
      primary: "#0b2742",
      secondary: "#2f5d7c",
      accent: "#b7d0e3",
      logoName: "himark-wordmark.svg",
      faviconName: "himark-favicon.png",
      navigation: ["Opportunities", "Life at HIMARK", "Career Development", "Help Centre"].map((label, i) => ({ id: `nav${i}`, label, enabled: true })),
      categories: [...categories],
      content: ["Our culture", "Growth and development", "Benefits and wellbeing"].map((label, i) => ({ id: `con${i}`, label, enabled: true })),
      footer: ["Privacy", "Terms of use", "Accessibility", "Cookie settings", "Help Centre"].map((label, i) => ({ id: `foot${i}`, label, enabled: true })),
      contactEmail: "careers@demo.avenue.example",
      pageTitle: "Careers at HIMARK",
      metaDescription: "Explore career opportunities and find a role where you can grow and contribute.",
      indexing: true,
      showSalaries: true,
    },
  };
}
