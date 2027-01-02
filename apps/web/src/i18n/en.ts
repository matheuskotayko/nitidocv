/** The texts of the interface. Every other language has the same keys. */
export const en = {
  languageName: "English",
  chooseLanguage: "Interface language",

  actions: {
    importJson: "Import JSON",
    exportJson: "Export JSON",
    loadExample: "Load Example",
    exportPdf: "Export PDF",
    exporting: "Exporting…",
    clearAll: "Clear All",
    cancel: "Cancel",
    replace: "Replace",
    dismiss: "Close message",
    menu: "More",
    close: "Close",
    showPreview: "See the resume",
  },

  editor: {
    title: "Resume editor",
    sections: "Resume sections",
    filled: "filled in",
    preview: "Resume preview",
    previewEmpty: "Your resume shows up here as you type.",
    saved: "Saved in this browser",
    sharedComputer:
      "Your resume stays in this browser. On a shared computer, use Clear All when you finish.",
    notSaved:
      "Could not save in this browser. Use Export JSON to keep your work.",
    up: "Move up",
    down: "Move down",
    remove: "Remove",
    moveUp: (name: string) => `Move up: ${name}`,
    moveDown: (name: string) => `Move down: ${name}`,
    moved: (name: string, position: number, total: number) =>
      `${name} is now number ${position} of ${total}`,
    removeNamed: (name: string) => `Remove ${name}`,
  },

  replaceDialog: {
    title: "Replace your resume?",
    message:
      "This will replace everything you've filled in, including the copy saved in this browser. Use Export JSON first if you want to keep it.",
  },
  clearDialog: {
    title: "Clear all data?",
    message:
      "This will erase everything you've filled in, and the copy saved in this browser. This action cannot be undone.",
  },

  importing: {
    invalidJson: "Could not read this file. Make sure it's a valid JSON file.",
    notResume:
      "This file has no resume. Use a file made by Export JSON. Nothing was changed.",
    ignored: "Some fields of the file were ignored:",
    unknownField: "this field does not exist",
    wrongType: {
      text: "it should be text",
      list: "it should be a list",
      object: "it should be a group of fields",
      option: "it is not one of the options",
    },
  },

  pdf: {
    resumeIsSafe: "Your resume is still here.",
    "not-configured":
      "PDF export is not configured here. Use Export JSON to keep a copy.",
    unreachable:
      "Could not reach the PDF service. Check your connection and try again.",
    timeout: "The PDF took too long. Wait a moment and try again.",
    busy: "Too many PDFs are being created right now. Wait a minute and try again.",
    "too-large":
      "This resume is too long for the PDF service. Shorten it and try again.",
    rejected:
      "The PDF service could not create the file. Wait a moment and try again.",
  },

  personal: {
    heading: "Contact",
    help: "Fill in only what you want to show.",
    name: "Full name",
    namePlaceholder: "John Doe",
    title: "Title / Headline",
    titlePlaceholder: "Full Stack Developer",
    email: "Email",
    emailPlaceholder: "john@example.com",
    phone: "Phone",
    phonePlaceholder: "+1 555 000 0000",
    location: "Location",
    locationPlaceholder: "Remote / City, Country",
    linkedin: "LinkedIn",
    linkedinPlaceholder: "linkedin.com/in/…",
    github: "GitHub",
    githubPlaceholder: "github.com/…",
    website: "Website",
    websitePlaceholder: "example.com",
  },

  summary: {
    heading: "Summary",
    help: "Three or four lines: what you do, what you do best and what you are looking for.",
    field: "Professional summary",
    placeholder: "A brief summary of your professional profile…",
  },

  skills: {
    heading: "Skills",
    help: "Use the same words as the job post. Systems look for them.",
    add: "Add group",
    item: "Skill group",
    group: "Group name",
    groupPlaceholder: "e.g. Programming",
    items: "Skills",
    itemsHelp: "Press Enter or comma after each one.",
    itemsPlaceholder: "JavaScript, Node.js, React",
  },

  projects: {
    heading: "Projects",
    help: "Course projects and things you built on your own count.",
    add: "Add project",
    item: "Project",
    title: "Title",
    titlePlaceholder: "Project name",
    stack: "Stack",
    stackPlaceholder: "Node.js, React, PostgreSQL",
    bulletsPlaceholder: "Describe what you built…",
    removeLink: "Remove link",
    addLink: "Add link",
    link: "Link",
    linkLabel: "Label",
    linkLabelPlaceholder: "Repository",
    linkUrl: "Address",
    linkUrlPlaceholder: "https://github.com/…",
  },

  experience: {
    heading: "Experience",
    help: "Start with the most recent. Internships and volunteer work count.",
    add: "Add experience",
    item: "Experience",
    role: "Role",
    rolePlaceholder: "Software Engineer",
    company: "Company",
    companyPlaceholder: "Company name",
    bulletsPlaceholder: "Describe responsibilities and achievements…",
  },

  education: {
    heading: "Education",
    help: "Include unfinished courses, with the expected date.",
    add: "Add education",
    item: "Education",
    title: "Title / Degree",
    titlePlaceholder: "Bachelor's in Computer Science",
    school: "School / Institution",
    schoolPlaceholder: "University name",
  },

  languages: {
    heading: "Languages",
    help: "Put the level you can prove in an interview.",
    add: "Add language",
    item: "Language",
    name: "Language",
    namePlaceholder: "English",
    level: "Level",
    levelPlaceholder: "Intermediate",
    note: "Note",
    notePlaceholder: "Technical reading and writing",
  },

  layout: {
    heading: "Titles and order",
    help: "The order and the titles of the sections on your resume. An empty title uses the one shown.",
    language: "Resume language",
    order: "Order of the sections",
    titleOf: (section: string) => `Title of ${section}`,
  },

  common: {
    date: "Date",
    datePlaceholder: "2021 — Present",
    bullets: "Bullet points, one per line",
  },

  home: {
    title: "Write your resume and download it as a PDF",
    subtitle:
      "One column, clear headings and selectable text, so hiring systems can read it more easily. Free, with no sign-up.",
    start: "Create resume",
    seeExample: "See an example",
    stepsTitle: "How it works",
    steps: [
      {
        action: "Fill in",
        text: "Write each section in a form. What you type is saved in this browser.",
      },
      {
        action: "Check",
        text: "The preview shows the resume the way it comes out in the PDF.",
      },
      {
        action: "Download",
        text: "You get an A4 file, with text that can be selected and copied.",
      },
    ],
    factsTitle: "Before you start",
    facts: [
      {
        term: "What is an ATS",
        text: "An applicant tracking system receives job applications. It extracts the text from your PDF so the company can search and filter resumes.",
      },
      {
        term: "Your data",
        text: "It stays in your browser. The service that makes the PDF receives the resume, returns the file and does not keep a copy.",
      },
      {
        term: "Another computer",
        text: "Use Export JSON to save a copy and Import JSON to open it on the other computer.",
      },
      {
        term: "What we don't promise",
        text: "The format helps hiring systems read your resume, but it does not guarantee an interview. The content is up to you.",
      },
    ],
    counters: (pdfs: string) => `${pdfs} PDFs already made here.`,
  },

  footer: {
    about: "A free resume editor, with open source code.",
    privacyTitle: "Your privacy",
    privacyText:
      "Your resume stays in your browser. No cookies, no ads and no sign-up.",
    privacyLink: "Privacy and data protection",
    sourceCode: "Code on GitHub",
    license: "MIT license.",
  },

  privacy: {
    title: "Privacy",
    updated: "Updated in January 2027",
    intro:
      "NítidoCV was made to need very little of your data. This page tells what it uses and what you can do about it, as the Brazilian data protection law (LGPD, Law 13.709/2018) asks.",
    sections: [
      {
        title: "Your resume",
        text: "It is saved in your browser, on this device. It only leaves when you ask for the PDF: the service receives the resume, makes the file, sends it back and does not keep a copy.",
      },
      {
        title: "Counting visits",
        text: "The home page creates a random code to count each browser once. It does not have your name and is not linked to your resume. The server erases it after one year. We also count how many PDFs were made, without knowing by whom.",
      },
      {
        title: "Technical data",
        text: "Like any site, the servers receive the IP address of who visits. We use it to limit how many PDFs are made and visits are counted per minute, and do not save it. The companies that host the site may keep their own records, including outside Brazil.",
      },
      {
        title: "What we don't do",
        text: "We do not use cookies, ads or tracking tools, and we do not sell data.",
      },
      {
        title: "Why the law allows it",
        text: "We use the resume to do what you asked, which is to make the PDF (article 7, V). We count visits and use technical data out of legitimate interest, to keep the site working and prevent abuse (article 7, IX).",
      },
      {
        title: "How to erase it",
        text: "Clear All, in the editor, erases the saved resume. To also erase the visit code and the chosen language, clear the data of this site in the settings of your browser.",
      },
      {
        title: "Your rights",
        text: "You can ask to confirm, see, correct or erase your data, among the other rights in article 18 of the LGPD. Since we do not ask for a name or a sign-up, we may not be able to tell which records are yours.",
      },
    ],
    contactTitle: "Contact",
    contactText: (author: string) =>
      `${author} is responsible for the data. Questions and requests go on GitHub. Messages there are public, so do not include personal data.`,
    contactLink: "Write on GitHub",
  },
};
