// Fictional sample vacancies for demonstration. They are not real job postings and name no real employer.
export interface SampleVacancy {
  id: string;
  title: string;
  field: string;
  text: string;
}

export const SAMPLE_VACANCIES: SampleVacancy[] = [
  {
    id: 'registered-nurse',
    title: 'Registered Nurse (sample)',
    field: 'Healthcare',
    text: `We are looking for a Registered Nurse for a 30-bed medical ward.
Requirements: 2+ years of clinical nursing experience, diploma or bachelor's degree in nursing, valid nursing licence.
Responsibilities: patient assessment, medication administration, documentation in the electronic health record, infection control, handover to colleagues, patient and family communication.
Skills: teamwork, time management, attention to detail, basic life support certification, English reading ability.`,
  },
  {
    id: 'accountant',
    title: 'Accountant (sample)',
    field: 'Finance',
    text: `Accountant needed for a mid-sized trading company.
Requirements: bachelor's degree in accounting or finance, 3+ years of accounting experience, strong knowledge of tax reporting and financial statements.
Responsibilities: monthly close, accounts payable and receivable, bank reconciliations, VAT returns, budget variance analysis, support for external audit.
Skills: Excel (pivot tables, VLOOKUP), SAP or a similar ERP, reporting, accuracy, deadline management.`,
  },
  {
    id: 'digital-marketing',
    title: 'Digital Marketing Specialist (sample)',
    field: 'Marketing',
    text: `Digital Marketing Specialist for a consumer brand.
Requirements: 1+ year of experience in digital marketing, understanding of social media advertising and search engine optimisation.
Responsibilities: plan and run paid social campaigns, write content for social channels, track KPIs and conversion rates, prepare monthly performance reports, coordinate with designers.
Skills: Google Analytics, Meta Ads Manager, content creation, copywriting, creativity, data-driven decision making.`,
  },
  {
    id: 'sales-manager',
    title: 'Sales Manager (sample)',
    field: 'Sales',
    text: `Sales Manager to lead a team of five account executives.
Requirements: 4+ years in B2B sales, proven record of meeting quota, experience with CRM systems.
Responsibilities: build the sales pipeline, coach the team, negotiate key contracts, forecast monthly revenue, report to senior management.
Skills: Salesforce or HubSpot, negotiation, leadership, communication, customer relationship management, presentation skills.`,
  },
  {
    id: 'software-developer',
    title: 'Junior Software Developer (sample)',
    field: 'Technology',
    text: `Junior Software Developer for a product team building web applications.
Requirements: 1+ year of experience or a strong portfolio, bachelor's degree in computer science preferred.
Responsibilities: build features in JavaScript and TypeScript, write unit tests, review code, work with REST APIs and databases, deploy with Git and CI/CD pipelines.
Skills: React, Node.js, SQL, Git, problem solving, teamwork, English.`,
  },
  {
    id: 'english-teacher',
    title: 'Primary School English Teacher (sample)',
    field: 'Education',
    text: `English Teacher for grades 1 to 5 in a private school.
Requirements: bachelor's degree in English language teaching, 2+ years of teaching experience, certified English proficiency.
Responsibilities: plan lessons according to the curriculum, assess student progress, prepare classroom materials, communicate with parents, organise school events.
Skills: classroom management, creativity, patience, communication, lesson planning, digital learning tools.`,
  },
  {
    id: 'hr-specialist',
    title: 'HR Specialist (sample)',
    field: 'Human resources',
    text: `HR Specialist to support recruitment and employee relations.
Requirements: 2+ years in human resources, knowledge of labour legislation, bachelor's degree in management or psychology.
Responsibilities: screen candidates, coordinate interviews, manage onboarding, maintain employee records, support performance reviews, prepare HR reports.
Skills: recruitment, interviewing, employee engagement, confidentiality, MS Excel, communication.`,
  },
  {
    id: 'project-engineer',
    title: 'Project Engineer, Construction (sample)',
    field: 'Construction',
    text: `Project Engineer for a commercial building project.
Requirements: bachelor's degree in civil engineering, 3+ years of site experience, knowledge of health and safety regulations.
Responsibilities: monitor site progress against the programme, manage RFIs and submittals, coordinate subcontractors, control costs and change orders, prepare progress reports.
Skills: AutoCAD, MS Project or Primavera P6, site supervision, quality control, communication, problem solving.`,
  },
];
