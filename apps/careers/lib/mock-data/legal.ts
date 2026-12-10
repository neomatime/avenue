/**
 * DRAFT legal text for the demonstration. It has not been approved or reviewed by a lawyer.
 * Square brackets mark facts HIMARK still has to supply or confirm. Do not launch with these.
 */
export type Section = { heading: string; text?: string[]; list?: string[] };

export const legalUpdated = "10 December 2026";

export const privacySections: Section[] = [
  {
    heading: "About this policy",
    text: [
      "This policy explains how personal information is meant to be handled when you use AVENUE Careers to find and apply for opportunities with HIMARK. It is written with South Africa’s Protection of Personal Information Act, 2013 (POPIA) in mind.",
      "This site is currently a demonstration. What you type is not sent to or stored on a server, and files you choose are not uploaded.",
    ],
  },
  {
    heading: "Who is responsible",
    text: [
      "The responsible party is [registered HIMARK entity name, registration number and address]. Its Information Officer is [name and contact details].",
      "Privacy questions and requests can be sent to careers@himark.co.za.",
    ],
  },
  {
    heading: "Information collected",
    list: [
      "Account and contact details: name, email address, phone number and location.",
      "Career information: work history, education, certifications, skills, preferences and availability.",
      "Documents you add, such as your CV, transcripts and cover letters.",
      "Application records: the roles you apply for, your answers, status and interview arrangements.",
      "Links you choose to add, such as a LinkedIn or website address. Nothing is collected from those sites.",
      "Technical information needed to run and secure the service, such as device, browser and log data.",
    ],
    text: ["Please do not include special personal information (for example health, religion, biometrics or criminal history) unless it is specifically requested for a lawful reason."],
  },
  {
    heading: "Why it is used",
    list: [
      "To create and secure your account.",
      "To receive, assess and respond to your applications, including arranging interviews. This is done because you asked to be considered.",
      "To send updates about your applications.",
      "To send job alerts and careers news, only if you opt in. You can opt out at any time.",
      "To protect the service against misuse and to meet legal obligations.",
    ],
  },
  {
    heading: "Who receives it",
    text: ["Your profile is private. There is no public profile or candidate directory."],
    list: [
      "Authorised people involved in hiring for the role you apply to.",
      "Service providers who host and support the platform, under written agreements: [list of providers].",
      "Authorities or others where the law requires it.",
      "Personal information is not sold.",
    ],
  },
  {
    heading: "Interviews and online meetings",
    text: ["Online interviews may take place in Microsoft Teams, Google Meet or Zoom. When you join, that provider also processes information under its own privacy terms. An interview should not be recorded unless you are told beforehand and any consent required by law is obtained."],
  },
  {
    heading: "Transfers outside South Africa",
    text: ["Some providers may process information in other countries. This should only happen where POPIA permits it, such as where the recipient is bound by adequate protection. Hosting locations: [to be confirmed]."],
  },
  {
    heading: "How long it is kept",
    text: ["Information should be kept only as long as needed for the purpose it was collected for, or as the law requires, and then deleted or de-identified. Retention periods for unsuccessful applications, inactive accounts and hired candidates: [to be confirmed]."],
  },
  {
    heading: "Security",
    text: ["The live service is intended to use encrypted connections, access controls and monitoring. No system is completely secure. If a breach affects your information, you and the Information Regulator should be notified as POPIA requires."],
  },
  {
    heading: "Your rights",
    list: [
      "Ask whether your information is held and get access to it.",
      "Ask for it to be corrected or deleted.",
      "Object to processing, or withdraw consent you have given.",
      "Stop receiving job alerts and marketing.",
      "Not be subject to a decision based only on automated processing where the law protects you from it.",
    ],
    text: ["To use these rights, email careers@himark.co.za. You may be asked to confirm your identity."],
  },
  { heading: "Children", text: ["AVENUE Careers is intended for people aged 18 or older. [Confirm the approach to learnerships or programmes open to younger applicants.]"] },
  { heading: "Complaints", text: ["Please raise concerns with us first. You may also complain to the Information Regulator (South Africa): inforegulator.org.za."] },
  { heading: "Changes", text: ["This policy may be updated. The date at the top shows the latest version, and significant changes should be brought to your attention."] },
];

export const termsSections: Section[] = [
  {
    heading: "About these terms",
    text: ["These terms apply when you use AVENUE Careers, operated for [registered HIMARK entity name]. By using the site you agree to them. This site is currently a demonstration: its vacancies are examples and no application is actually submitted."],
  },
  {
    heading: "Who may use the site",
    text: ["You should be at least 18 years old and use the site only to look for opportunities and apply on your own behalf, unless you have clear permission to act for someone else."],
  },
  {
    heading: "Your account",
    list: ["Give accurate information and keep it up to date.", "Keep your sign-in details private and tell us if you think someone else has used your account.", "Use one account per person."],
  },
  {
    heading: "Applications",
    list: [
      "Information and documents you submit must be true, and you must have the right to share them.",
      "Applying does not guarantee an interview, offer or employment.",
      "An offer is made only in writing by an authorised representative, and may depend on checks that you are told about.",
      "Vacancies can change, close or be withdrawn.",
      "[Confirm: HIMARK does not charge candidates any fee to apply, interview or be hired.]",
    ],
  },
  {
    heading: "Acceptable use",
    text: ["You must not:"],
    list: ["Submit false, unlawful or offensive material, or malicious files.", "Impersonate anyone.", "Try to access other people’s information or accounts.", "Scrape, overload, probe or interfere with the site."],
  },
  {
    heading: "Content and intellectual property",
    text: ["The site, its design and its branding belong to HIMARK or its licensors. You keep ownership of what you submit, and allow it to be used to handle your applications as described in the Privacy Policy."],
  },
  { heading: "Other services", text: ["Links and online meetings may take you to services run by others, such as LinkedIn, Microsoft Teams, Google Meet or Zoom. Their terms apply there."] },
  {
    heading: "Availability and liability",
    text: [
      "The site is provided with reasonable care but may be interrupted or contain errors. To the extent the law allows, HIMARK is not liable for indirect loss arising from use of the site.",
      "Nothing in these terms limits rights or liability that cannot be limited by law, including under consumer protection and data protection law.",
    ],
  },
  { heading: "Ending access", text: ["You may stop using the site at any time. Access may be suspended where these terms are broken or to protect the service or other people."] },
  { heading: "Law and changes", text: ["South African law applies. These terms may be updated; the date at the top shows the latest version. Questions can be sent to careers@himark.co.za."] },
];

export const cookieSections: Section[] = [
  {
    heading: "What these are",
    text: ["Cookies are small files a website stores in your browser. Local storage is a similar browser feature. AVENUE Careers currently uses local storage and does not set tracking or advertising cookies. The hosting provider may set cookies that are strictly necessary to deliver or protect the site."],
  },
  {
    heading: "What is stored today",
    list: [
      "avenue.cookies (strictly necessary): your cookie choice, kept until you clear your browser data.",
      "avenue.saved (preferences): the IDs of opportunities you saved and when, kept until you remove them, turn preferences off or clear your browser data.",
    ],
    text: ["Your personal details and documents are never stored in your browser by this site."],
  },
  { heading: "Changing your mind", text: ["Change your choices above at any time. You can also delete stored data in your browser settings; the banner will then ask again."] },
];
