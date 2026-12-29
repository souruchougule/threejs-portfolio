/**
 * Centralized portfolio data for Sourabh Chougule.
 *
 * Update any field in this file (profile photo, bio, metrics, projects,
 * skills, experience, education, certifications, or social links) and the
 * entire portfolio will update automatically.
 */

export type SocialPlatform = "linkedin" | "github" | "email" | "phone";

export interface NavLinkItem {
  readonly id: number;
  readonly name: string;
  readonly href: string;
}

export interface KpiMetric {
  readonly id: string;
  readonly value: string;
  readonly label: string;
  readonly detail: string;
}

export interface SkillCategory {
  readonly id: string;
  readonly category: string;
  readonly description: string;
  readonly items: readonly string[];
}

export interface ProjectTag {
  readonly id: number;
  readonly name: string;
}

export interface ProjectItem {
  readonly id: string;
  readonly title: string;
  readonly desc: string;
  readonly subdesc: string;
  readonly highlights: readonly string[];
  readonly texture: string;
  readonly logo: string;
  readonly logoStyle: {
    readonly backgroundColor: string;
    readonly border: string;
    readonly boxShadow: string;
  };
  readonly spotlight: string;
  readonly tags: readonly ProjectTag[];
  /** Optional external link (repository, live dashboard, or case study). */
  readonly href?: string;
}

export type DeveloperAnimation = "idle" | "salute" | "clapping" | "victory";

export interface ExperienceItem {
  readonly id: number;
  readonly company: string;
  readonly role: string;
  readonly location: string;
  readonly duration: string;
  readonly summary: string;
  readonly highlights: readonly string[];
  readonly icon: string;
  readonly animation: DeveloperAnimation;
}

export interface EducationItem {
  readonly id: string;
  readonly institution: string;
  readonly degree: string;
  readonly duration: string;
}

export interface CertificationItem {
  readonly id: string;
  readonly title: string;
}

export interface SocialLinkItem {
  readonly id: string;
  readonly name: string;
  readonly platform: SocialPlatform;
  readonly url: string;
  readonly label: string;
}

export type StoryVideoType = "mp4" | "youtube";

export interface StoryChapter {
  readonly id: string;
  readonly timeRange: string;
  readonly title: string;
  readonly caption: string;
  readonly accentColor: string;
}

export interface StoryVideoConfig {
  readonly enabled: boolean;
  readonly sectionTitle: string;
  readonly subtitle: string;
  readonly videoType: StoryVideoType;
  /** Paste a local Veo/Flow .mp4 path (e.g. "/videos/story.mp4") or YouTube URL. */
  readonly videoUrl: string;
  readonly posterUrl: string;
  readonly chapters: readonly StoryChapter[];
}

export interface PortfolioData {
  readonly profile: {
    readonly fullName: string;
    readonly shortName: string;
    readonly role: string;
    readonly headline: string;
    readonly tagline: string;
    readonly bio: string;
    readonly location: string;
    readonly email: string;
    readonly phone: string;
    readonly availability: string;
    /** Swap this path or URL anytime to update the Hero and About portrait. */
    readonly avatarUrl: string;
    readonly avatarAlt: string;
    /** Local path to downloadable resume PDF. */
    readonly resumeUrl: string;
    /**
     * Optional GitHub username. When set, the Projects section can also fetch
     * public repositories using GitHub's free unauthenticated REST API.
     */
    readonly githubUsername: string;
    readonly globeCoordinates: {
      readonly lat: number;
      readonly lng: number;
      readonly label: string;
    };
  };
  readonly navLinks: readonly NavLinkItem[];
  readonly kpiMetrics: readonly KpiMetric[];
  readonly skillCategories: readonly SkillCategory[];
  readonly projects: readonly ProjectItem[];
  readonly experience: readonly ExperienceItem[];
  readonly education: readonly EducationItem[];
  readonly certifications: readonly CertificationItem[];
  readonly languages: readonly string[];
  readonly socialLinks: readonly SocialLinkItem[];
  readonly contactSection: {
    readonly heading: string;
    readonly subtitle: string;
    readonly primaryCta: string;
    readonly copyEmailLabel: string;
    readonly copiedLabel: string;
    readonly callLabel: string;
  };
  readonly storyVideo: StoryVideoConfig;
}

export const portfolioData: PortfolioData = {
  profile: {
    fullName: "Sourabh Chougule",
    shortName: "Sourabh",
    role: "Data Analyst",
    headline: "DATA ANALYST | MIS REPORTING | Business Operations | KPI MONITORING",
    tagline: "Turning Operational Data Into Actionable Insights",
    bio: "A Data Analyst with an MBA in Business Analytics and Marketing, experienced in analysing operational data, MIS reporting, and performance monitoring. Skilled in extracting, cleaning, validating, and analysing datasets to track KPIs, identify trends, investigate performance gaps, and generate actionable insights. Proficient in Advanced Excel, SQL, BigQuery, Python, Power BI, Tableau, and Looker Studio, with hands-on experience in operational reporting, dashboard development, and data-driven decision-making.",
    location: "Bengaluru, India",
    email: "souruchougule2002@gmail.com",
    phone: "9353761272",
    availability: "Open to Data Analytics & MIS roles",
    avatarUrl:
      "/assets/aistudio/WhatsApp_Image_2026-12-27_at_18.36.25_f42e66b0.jpeg",
    avatarAlt: "Portrait of Sourabh Chougule, Data Analyst",
    resumeUrl: "/assets/aistudio/SOURABH_CHOUGULE_f7ef74da.pdf",
    githubUsername: "",
    globeCoordinates: {
      lat: 12.9716,
      lng: 77.5946,
      label: "Bengaluru, India",
    },
  },

  navLinks: [
    { id: 1, name: "Home", href: "#home" },
    { id: 2, name: "About", href: "#about" },
    { id: 3, name: "Skills", href: "#skills" },
    { id: 4, name: "Projects", href: "#projects" },
    { id: 5, name: "Experience", href: "#work" },
    { id: 6, name: "Contact", href: "#contact" },
  ],

  kpiMetrics: [
    {
      id: "campaigns",
      value: "50+",
      label: "Campaigns Analyzed",
      detail: "Retail search campaigns monitored across CTR, CPC, conversions, and ROAS.",
    },
    {
      id: "prospects",
      value: "4,000+",
      label: "B2B Records Organized",
      detail: "Target accounts and prospect records structured via Apollo.io and ZoomInfo.",
    },
    {
      id: "cadence",
      value: "2-Hr",
      label: "MIS Reporting Cadence",
      detail: "Daily and two-hourly shipment, clearance, and hub-level KPI tracking.",
    },
    {
      id: "languages",
      value: "4",
      label: "Languages Spoken",
      detail: "English, Hindi, Kannada, and Marathi for cross-team coordination.",
    },
  ],

  skillCategories: [
    {
      id: "analysis-bi",
      category: "Data Analysis & Business Intelligence",
      description: "Transforming raw datasets into structured insights and root-cause clarity.",
      items: [
        "Data Analysis & Exploratory Data Analysis (EDA)",
        "Data Interpretation & Business Insights",
        "Trend & Variance Analysis",
        "Statistical Analysis & Reporting",
        "Root Cause Analysis (RCA)",
      ],
    },
    {
      id: "sql-programming",
      category: "SQL & Programming",
      description: "Querying, joining, aggregating, and modeling data programmatically.",
      items: [
        "SQL – Data Querying, Joins & Aggregations",
        "BigQuery",
        "Python – Pandas, NumPy & Matplotlib",
      ],
    },
    {
      id: "excel-management",
      category: "Microsoft Excel & Data Management",
      description: "Automating data cleaning, validation, and recurring operational reports.",
      items: [
        "Advanced Microsoft Excel",
        "Power Query",
        "Pivot Tables, VLOOKUP, XLOOKUP & INDEX-MATCH",
        "COUNTIFS",
        "Data Cleaning & Data Modelling",
        "Data Validation & Quality Checks",
      ],
    },
    {
      id: "reporting-viz",
      category: "Reporting & Visualization",
      description: "Building executive-ready dashboards and automated MIS views.",
      items: [
        "Dashboard Development & MIS Reporting",
        "Power BI",
        "Tableau",
        "Looker Studio",
      ],
    },
    {
      id: "business-ops",
      category: "Business & Operational Analytics",
      description: "Aligning day-to-day operational KPIs with business outcomes.",
      items: [
        "KPI Monitoring & Performance Tracking",
        "Stakeholder Coordination & Problem Solving",
      ],
    },
  ],

  projects: [
    {
      id: "netflix-churn",
      title: "Netflix Subscription Churn Analysis",
      desc: "Developed a predictive churn model using Python and logistic regression to identify customer retention patterns.",
      subdesc:
        "Performed exploratory data analysis, feature engineering, and hypothesis validation to generate actionable business insights, presented through executive-friendly dashboards and reports.",
      highlights: [
        "Developed a predictive churn model using Python and logistic regression to identify customer retention patterns.",
        "Performed exploratory data analysis, feature engineering, and hypothesis validation to generate actionable business insights.",
        "Presented findings through dashboards and executive-friendly reports with data-driven recommendations.",
      ],
      texture: "/textures/project/project1.mp4",
      logo: "/assets/project-logo1.png",
      logoStyle: {
        backgroundColor: "#2A1816",
        border: "0.2px solid #36201D",
        boxShadow: "0px 0px 60px 0px #AA3C304D",
      },
      spotlight: "/assets/spotlight1.png",
      tags: [
        { id: 1, name: "Python" },
        { id: 2, name: "Logistic Regression" },
        { id: 3, name: "EDA" },
        { id: 4, name: "Dashboards" },
      ],
    },
    {
      id: "x-culture-global",
      title: "X-Culture Global Collaboration Project",
      desc: "Worked with an international team on a business growth and strategy project, delivering actionable insights.",
      subdesc:
        "Conducted structured market research and data analysis to support strategic recommendations for global business expansion initiatives.",
      highlights: [
        "Worked with an international team on a business growth and strategy project, delivering actionable insights.",
        "Conducted market research and data analysis to support strategic recommendations for business expansion initiatives.",
      ],
      texture: "/textures/project/project2.mp4",
      logo: "/assets/project-logo2.png",
      logoStyle: {
        backgroundColor: "#13202F",
        border: "0.2px solid #17293E",
        boxShadow: "0px 0px 60px 0px #2F6DB54D",
      },
      spotlight: "/assets/spotlight2.png",
      tags: [
        { id: 1, name: "Market Research" },
        { id: 2, name: "Data Analysis" },
        { id: 3, name: "Business Strategy" },
        { id: 4, name: "Global Collaboration" },
      ],
    },
  ],

  experience: [
    {
      id: 1,
      company: "Shadowfax Technologies Pvt. Ltd.",
      role: "MIS Analyst – SP&A",
      location: "Bengaluru",
      duration: "Jul 2026 – Present",
      summary:
        "Managing daily and two-hourly MIS reporting, hub-level KPI tracking, and root-cause analysis across shipment operations.",
      highlights: [
        "Manage and maintain daily and two-hourly MIS reports to monitor shipment volumes, hub-level clearance, delivery performance, and operational KPIs.",
        "Extract, consolidate, and validate operational data from raw CSV files to maintain accurate and consistent reporting across multiple hub-level datasets.",
        "Utilize Advanced Excel, Power Query, and Pivot Tables to clean, organize, transform, and analyse raw operational data into structured MIS reports.",
        "Track daily operational performance and conduct day-on-day comparisons to identify KPI variations, performance trends, and gaps in shipment clearance.",
        "Perform hub-level performance analysis by monitoring key metrics such as FAD, clearance rate, FOFD, and latest shipment status to identify operational exceptions.",
        "Coordinate with Hub Incharges and operations teams to collect performance updates, investigate reporting discrepancies, and support root-cause analysis (RCA).",
        "Prepare and share periodic performance reports and actionable insights to support operational reviews, performance monitoring, and data-driven decision-making.",
      ],
      icon: "/assets/grid3.png",
      animation: "victory",
    },
    {
      id: 2,
      company: "Target in India Cooperation",
      role: "Media Analyst – Apprentice",
      location: "Bengaluru",
      duration: "Jun 2025 – Dec 2025",
      summary:
        "Analyzed 50+ retail search advertising campaigns and delivered recurring account-level performance reports.",
      highlights: [
        "Analyzed 50+ retail search advertising campaigns, monitoring CTR, CPC, impressions, conversions, and ROAS to evaluate campaign performance.",
        "Prepared daily and weekly campaign reports covering account-level results and key advertising metrics, using Advanced Excel to organize, compare, and present campaign data.",
        "Performed data validation and quality checks to identify inconsistencies, maintain reporting accuracy, and ensure reliable recurring reports.",
        "Reviewed campaign trends and performance gaps and supported reporting for large and core accounts.",
      ],
      icon: "/assets/grid2.png",
      animation: "clapping",
    },
    {
      id: 3,
      company: "NextWealth Entrepreneurs Pvt. Ltd.",
      role: "Marketing Intern",
      location: "Bengaluru",
      duration: "Feb 2025 – May 2025",
      summary:
        "Researched and structured 4,000+ B2B prospect records to support targeted outreach and pre-sales operations.",
      highlights: [
        "Researched and organized 4,000+ B2B prospect records using Apollo.io and ZoomInfo to support business development activities.",
        "Identified relevant companies and target accounts through prospect and market research.",
        "Supported email and LinkedIn outreach campaigns by preparing prospect lists and organizing campaign information.",
        "Conducted competitor research to understand business offerings, industry positioning, and potential opportunities.",
        "Researched customer pain points and company information to support targeted outreach and B2B pre-sales activities.",
      ],
      icon: "/assets/grid1.png",
      animation: "salute",
    },
  ],

  education: [
    {
      id: "pes-mba",
      institution: "PES University, Bengaluru",
      degree: "Masters of Business Administration – Business Analytics & Marketing",
      duration: "Oct 2023 – Aug 2025",
    },
    {
      id: "rcu-bsc",
      institution: "Rani Chennema University, Belagavi",
      degree: "Bachelor of Science – Mathematics, Physics and Chemistry",
      duration: "July 2019 – Dec 2022",
    },
  ],

  certifications: [
    {
      id: "x-culture-cert",
      title: "X-Culture Global Collaboration Certificate",
    },
  ],

  languages: ["English", "Hindi", "Kannada", "Marathi"],

  socialLinks: [
    {
      id: "linkedin",
      name: "LinkedIn",
      platform: "linkedin",
      url: "https://www.linkedin.com/in/sourabh-chougoule-",
      label: "linkedin.com/in/sourabh-chougoule-",
    },
    {
      id: "email",
      name: "Email",
      platform: "email",
      url: "mailto:souruchougule2002@gmail.com",
      label: "souruchougule2002@gmail.com",
    },
    {
      id: "phone",
      name: "Phone",
      platform: "phone",
      url: "tel:+919353761272",
      label: "+91 9353761272",
    },
  ],

  contactSection: {
    heading: "Let's connect",
    subtitle:
      "Open to Data Analyst, MIS Reporting, and Business Operations opportunities. Reach out directly by email, phone, or LinkedIn.",
    primaryCta: "Send Email",
    copyEmailLabel: "Copy Email",
    copiedLabel: "Email Copied",
    callLabel: "Call",
  },

  storyVideo: {
    enabled: true,
    sectionTitle: "My Story in 60 Seconds",
    subtitle: "A quick visual walkthrough of my work, mindset, and impact.",
    videoType: "mp4",
    videoUrl: "",
    posterUrl:
      "/assets/aistudio/WhatsApp_Image_2026-12-27_at_18.36.25_f42e66b0.jpeg",
    chapters: [
      {
        id: "story-who-i-am",
        timeRange: "0:00 – 0:20",
        title: "01. Who I Am",
        caption:
          "Data Analyst with an MBA in Business Analytics & Marketing from PES University and a B.Sc. in Mathematics, Physics & Chemistry — based in Bengaluru and fluent in English, Hindi, Kannada, and Marathi.",
        accentColor: "#06B6D4",
      },
      {
        id: "story-impact",
        timeRange: "0:20 – 0:42",
        title: "02. Operational & Data Impact",
        caption:
          "Managing daily and two-hourly MIS reporting at Shadowfax across hub-level KPIs, after analyzing 50+ retail search campaigns at Target and organizing 4,000+ B2B prospect records at NextWealth.",
        accentColor: "#8B5CF6",
      },
      {
        id: "story-next",
        timeRange: "0:42 – 1:00",
        title: "03. What I Build Next",
        caption:
          "Combining SQL, BigQuery, Python, Advanced Excel, Power BI, Tableau, and Looker Studio to turn raw operational datasets into clear dashboards, RCA insights, and faster business decisions.",
        accentColor: "#38BDF8",
      },
    ],
  },
};
