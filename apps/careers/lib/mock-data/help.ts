export type Article = { slug: string; topic: string; title: string; faq?: boolean; body: string[] };

export const helpTopics = [
  { id: "applying", title: "Applying for a Role", text: "Application process, requirements and next steps" },
  { id: "account", title: "Your Account", text: "Sign in, profile, and account settings" },
  { id: "status", title: "Application & Interview", text: "Application status, interviews and offers" },
  { id: "working", title: "Working at HIMARK", text: "Onboarding, benefits and employee experience" },
] as const;

export const articles: Article[] = [
  { slug: "how-to-apply", topic: "applying", faq: true, title: "How do I apply for a job at HIMARK?", body: ["Open a role and select Apply Now. The application has three steps: Personal Information, Experience & Qualifications, and Review & Submit.", "You can begin without creating an account. You are asked to verify your email before you submit."] },
  { slug: "multiple-applications", topic: "applying", faq: true, title: "Can I apply for more than one opportunity?", body: ["Yes. Apply for each role that matches your skills. Each application has its own reference and status."] },
  { slug: "application-status", topic: "status", faq: true, title: "How do I check the status of my application?", body: ["Go to My Applications in your candidate account. Each application shows its current stage: received, review, shortlisting, interview and outcome."] },
  { slug: "documents", topic: "applying", faq: true, title: "What documents do I need to upload?", body: ["A CV is required. You can add supporting documents such as transcripts or certificates, and an optional cover letter.", "Accepted formats are PDF and DOCX, up to 10 MB per file."] },
  { slug: "trouble-signing-in", topic: "account", faq: true, title: "I’m having trouble signing in. What should I do?", body: ["Use Forgot your password on the sign-in page to start account recovery.", "If you still cannot get in, contact the careers team."] },
  { slug: "update-profile", topic: "account", title: "How do I update my profile?", body: ["Open My Profile in your candidate account, change your details and save.", "Applications you have already submitted are not changed."] },
  { slug: "interviews", topic: "status", title: "What happens at the interview stage?", body: ["If you are shortlisted, the hiring team contacts you to arrange conversations. Prepare examples of your work and the results you achieved."] },
  { slug: "onboarding", topic: "working", title: "What does onboarding look like?", body: ["New joiners are introduced to their team, tools and goals during their first weeks, with a named person to help them settle in."] },
  { slug: "learning-and-development", topic: "working", title: "How does HIMARK support learning?", body: ["Development includes structured learning, mentorship and real project exposure across three areas: technical and digital, leadership and management, and professional excellence."] },
  { slug: "privacy-notice", topic: "account", title: "Privacy notice", body: ["Demonstration placeholder. The approved HIMARK privacy notice has not been supplied and must be reviewed by a qualified privacy adviser before launch.", "It will identify the responsible party, the purpose of processing, recipients, retention and your rights under POPIA."] },
  { slug: "terms-of-use", topic: "account", title: "Terms of use", body: ["Demonstration placeholder. Approved terms of use have not yet been supplied."] },
  { slug: "cookies", topic: "account", title: "Cookies and local storage", body: ["This demonstration sets no tracking cookies. It remembers saved opportunities in your browser’s local storage. It does not store your personal details or documents."] },
];

export const getArticle = (slug: string) => articles.find((a) => a.slug === slug);
