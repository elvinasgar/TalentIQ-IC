// TEMPLATE-BASED CAREER ROADMAP (demo). Not AI-generated. The stages come from a
// level ladder plus industry-specific content templates, so the output is stable
// and reviewable. The UI labels every roadmap accordingly.

import type { CareerLevel, CareerRoadmap, Industry, RoadmapStage } from '../../types/models';
import { newId, nowIso } from '../utils/ids';

export const LEVEL_LADDER: CareerLevel[] = ['student', 'graduate', 'entry', 'junior', 'mid', 'senior', 'lead', 'executive'];

export const LEVEL_LABELS: Record<CareerLevel, string> = {
  student: 'Student',
  graduate: 'Graduate',
  entry: 'Entry-level',
  junior: 'Junior',
  mid: 'Mid-level',
  senior: 'Senior',
  lead: 'Lead / Principal',
  executive: 'Executive',
};

type Track = Omit<RoadmapStage, 'title' | 'level' | 'summary'> & { summary: string };

const TRACKS: Partial<Record<Industry, Partial<Record<CareerLevel, Track>>>> = {
  construction: {
    junior: {
      summary: 'Deliver assigned design checks, take-offs and site tasks under supervision.',
      competencies: ['Reading drawings and specifications', 'Quantity take-off accuracy', 'Site reporting'],
      technicalSkills: ['AutoCAD', 'Quantity take-off', 'Eurocode basics'],
      softSkills: ['Clear written communication', 'Time management'],
      certifications: ['Health & Safety on Construction Sites'],
      software: ['AutoCAD', 'Microsoft Excel', 'Revit (basic)'],
      projects: ['Complete a quantity take-off for a small residential building'],
      milestones: ['Own one design check end-to-end', 'Submit first complete progress report'],
      resources: [{ label: 'Eurocode reference (EN 1992)', url: 'https://eurocodes.jrc.ec.europa.eu/' }],
    },
    mid: {
      summary: 'Own a work package: RFIs, subcontractor coordination and progress reporting.',
      competencies: ['Subcontractor coordination', 'Programme and cost control', 'Risk identification'],
      technicalSkills: ['Primavera P6', 'Method statements', 'Cost estimation'],
      softSkills: ['Stakeholder negotiation', 'Conflict resolution'],
      certifications: ['PMI-CAPM or equivalent project fundamentals'],
      software: ['Primavera P6', 'Revit', 'Navisworks'],
      projects: ['Lead the RFI log for one building phase'],
      milestones: ['Deliver a work package on programme', 'Reduce open RFIs by an agreed target'],
      resources: [{ label: 'PMI project management resources', url: 'https://www.pmi.org/' }],
    },
    senior: {
      summary: 'Lead a project delivery team, own budgets and manage client and contractor interfaces.',
      competencies: ['Commercial management', 'Team leadership', 'Quality and HSE governance'],
      technicalSkills: ['Contract management', 'Risk management', 'Cost forecasting'],
      softSkills: ['Leadership', 'Executive communication'],
      certifications: ['PMP or PRINCE2 Practitioner'],
      software: ['Primavera P6', 'MS Project', 'Power BI'],
      projects: ['Recover a delayed package with a documented recovery plan'],
      milestones: ['Lead a project phase to handover', 'Mentor two junior engineers'],
      resources: [{ label: 'PRINCE2 official guidance', url: 'https://www.axelos.com/certifications/propath/prince2-project-management' }],
    },
  },
  engineering: {
    junior: {
      summary: 'Support design and testing work, documenting results to team standards.',
      competencies: ['Technical documentation', 'Analysis fundamentals', 'Standards compliance'],
      technicalSkills: ['CAD', 'Spreadsheet modelling', 'Basic simulation'],
      softSkills: ['Written communication', 'Accepting feedback'],
      certifications: ['Engineer-in-training (EIT) or local equivalent'],
      software: ['AutoCAD', 'MATLAB or Excel', 'SolidWorks (basic)'],
      projects: ['Document a small design calculation to company standard'],
      milestones: ['Complete first design review', 'Deliver a verified calculation without rework'],
      resources: [{ label: 'Engineering standards overview', url: 'https://www.iso.org/' }],
    },
    mid: {
      summary: 'Own design packages and represent engineering in cross-team reviews.',
      competencies: ['Design ownership', 'Risk-based decision making', 'Cross-functional review'],
      technicalSkills: ['Systems analysis', 'Test planning', 'Design for manufacture'],
      softSkills: ['Presenting technical options', 'Prioritisation'],
      certifications: ['Chartered engineer pathway (local institution)'],
      software: ['SolidWorks', 'ANSYS', 'JIRA'],
      projects: ['Lead a design review for a sub-system'],
      milestones: ['Own a design package end-to-end', 'Reduce design review iterations'],
      resources: [{ label: 'INCOSE systems engineering resources', url: 'https://www.incose.org/' }],
    },
    senior: {
      summary: 'Set technical direction and mentor engineers across projects.',
      competencies: ['Technical leadership', 'Architecture decisions', 'Mentoring'],
      technicalSkills: ['System architecture', 'Reliability analysis', 'Technical risk'],
      softSkills: ['Influencing without authority', 'Strategic communication'],
      certifications: ['Professional engineering licence (local)'],
      software: ['Jira', 'Confluence', 'Power BI'],
      projects: ['Define a technical standard adopted by two teams'],
      milestones: ['Mentor two engineers to next level', 'Own a technical roadmap for a product area'],
      resources: [{ label: 'Engineering leadership reading list (INCOSE)', url: 'https://www.incose.org/' }],
    },
  },
  technology: {
    junior: {
      summary: 'Build and test features with guidance, contributing to code review.',
      competencies: ['Problem decomposition', 'Testing discipline', 'Version control'],
      technicalSkills: ['Git', 'JavaScript or Python', 'SQL basics'],
      softSkills: ['Asking good questions', 'Documenting work'],
      certifications: ['Cloud fundamentals (e.g. AWS Cloud Practitioner)'],
      software: ['Git', 'VS Code', 'Docker (basic)'],
      projects: ['Ship a small CRUD app with tests'],
      milestones: ['Merge first production change', 'Pass a code review without major rework'],
      resources: [{ label: 'Git documentation', url: 'https://git-scm.com/doc' }],
    },
    mid: {
      summary: 'Own features end-to-end and make sound technical trade-offs.',
      competencies: ['System design basics', 'Performance and reliability', 'Code review leadership'],
      technicalSkills: ['REST APIs', 'Databases', 'CI/CD'],
      softSkills: ['Estimation', 'Stakeholder updates'],
      certifications: ['Cloud associate certification'],
      software: ['Docker', 'GitHub Actions', 'PostgreSQL'],
      projects: ['Design and deliver a feature with measurable performance target'],
      milestones: ['Own a service end-to-end', 'Lead a design review'],
      resources: [{ label: 'The Twelve-Factor App', url: 'https://12factor.net/' }],
    },
    senior: {
      summary: 'Lead system architecture and coach engineers across teams.',
      competencies: ['Architecture', 'Technical strategy', 'Mentoring'],
      technicalSkills: ['Distributed systems', 'Observability', 'Security'],
      softSkills: ['Influence', 'Decision records'],
      certifications: ['Cloud professional certification'],
      software: ['Kubernetes', 'Terraform', 'Datadog or similar'],
      projects: ['Lead a migration with rollback plan'],
      milestones: ['Own an architecture decision record set', 'Grow two engineers to mid-level'],
      resources: [{ label: 'Google SRE book (free online)', url: 'https://sre.google/books/' }],
    },
  },
  'project-management': {
    junior: {
      summary: 'Support planning, meeting minutes and status reporting.',
      competencies: ['Planning basics', 'Status reporting', 'Risk logging'],
      technicalSkills: ['MS Project or Excel planning', 'RAID logs'],
      softSkills: ['Organisation', 'Meeting facilitation'],
      certifications: ['CAPM or equivalent'],
      software: ['Microsoft Project', 'Jira', 'Excel'],
      projects: ['Maintain the risk log for a small project'],
      milestones: ['Produce an accurate weekly status report for 8 weeks', 'Pass CAPM exam'],
      resources: [{ label: 'PMI CAPM handbook', url: 'https://www.pmi.org/certifications/certified-associate-capm' }],
    },
    mid: {
      summary: 'Run small projects with scope, budget and stakeholder responsibilities.',
      competencies: ['Scope control', 'Budget tracking', 'Stakeholder management'],
      technicalSkills: ['Earned value basics', 'Schedule analysis'],
      softSkills: ['Negotiation', 'Conflict resolution'],
      certifications: ['PMP (once eligible) or PRINCE2 Practitioner'],
      software: ['Primavera P6', 'Jira', 'Power BI'],
      projects: ['Deliver a project within a ±5% budget variance'],
      milestones: ['Lead a project from initiation to close', 'Pass PMP or PRINCE2 Practitioner'],
      resources: [{ label: 'PMI PMBOK Guide overview', url: 'https://www.pmi.org/pmbok-guide-standards' }],
    },
    senior: {
      summary: 'Manage programmes and portfolios, owning governance and benefits.',
      competencies: ['Programme governance', 'Benefits tracking', 'Executive reporting'],
      technicalSkills: ['Portfolio prioritisation', 'Commercial analysis'],
      softSkills: ['Executive presence', 'Strategic influence'],
      certifications: ['PMI-PgMP or MSP (optional)'],
      software: ['Power BI', 'Smartsheet', 'Jira Align'],
      projects: ['Lead a multi-team programme with defined benefits'],
      milestones: ['Deliver programme benefits review', 'Mentor project managers'],
      resources: [{ label: 'PMI programme management standard', url: 'https://www.pmi.org/' }],
    },
  },
};

// Fallback track used when a specific industry lacks a template for a level.
const GENERIC_TRACK = (level: CareerLevel): Track => ({
  summary: `Build depth and reliability at the ${LEVEL_LABELS[level].toLowerCase()} level.`,
  competencies: ['Core domain knowledge', 'Quality of work', 'Collaboration'],
  technicalSkills: ['Role-specific tools'],
  softSkills: ['Communication', 'Ownership'],
  certifications: ['One recognised professional certification for your field'],
  software: ['Microsoft Excel', 'Microsoft Word'],
  projects: ['Document one project with measurable results'],
  milestones: ['Take on a larger scope of work', 'Receive a formal performance review at the next level'],
  resources: [{ label: 'LinkedIn Learning (free trial available)', url: 'https://www.linkedin.com/learning/' }],
});

export interface RoadmapInput {
  industry: Industry;
  currentLevel: CareerLevel;
  currentRole: string;
  targetRole: string;
  objectives: string;
  existingSkills: string[];
}

export function buildRoadmap(input: RoadmapInput): CareerRoadmap {
  const startIndex = LEVEL_LADDER.indexOf(input.currentLevel);
  const targetLevel = inferTargetLevel(input.targetRole, startIndex);
  const endIndex = Math.max(startIndex + 1, LEVEL_LADDER.indexOf(targetLevel));
  const levels = LEVEL_LADDER.slice(startIndex + 1, Math.min(endIndex, LEVEL_LADDER.length - 1) + 1);

  const trackFor = (level: CareerLevel): Track => {
    const industryTrack = TRACKS[input.industry]?.[level];
    if (industryTrack) return industryTrack;
    // Use the nearest defined level for this industry, else the generic track.
    const available = Object.keys(TRACKS[input.industry] ?? {}) as CareerLevel[];
    const nearest = available.sort(
      (a, b) => Math.abs(LEVEL_LADDER.indexOf(a) - LEVEL_LADDER.indexOf(level)) - Math.abs(LEVEL_LADDER.indexOf(b) - LEVEL_LADDER.indexOf(level)),
    )[0];
    const industryTracks = TRACKS[input.industry];
    return nearest && industryTracks?.[nearest] ? industryTracks[nearest]! : GENERIC_TRACK(level);
  };

  const stages: RoadmapStage[] = levels.map((level) => {
    const track = trackFor(level);
    return {
      ...track,
      title: `${LEVEL_LABELS[level]} ${input.targetRole && level === targetLevel ? `– ${input.targetRole}` : ''}`.trim(),
      level,
      summary: track.summary,
      competencies: track.competencies,
      // Mark skills the user already reported, so the roadmap focuses on gaps.
      technicalSkills: track.technicalSkills.filter(
        (s) => !input.existingSkills.some((e) => e.toLowerCase() === s.toLowerCase()),
      ).concat(track.technicalSkills.filter((s) => input.existingSkills.some((e) => e.toLowerCase() === s.toLowerCase())).map((s) => `${s} (already listed – deepen)`)),
    };
  });

  return {
    id: newId(),
    source: 'demo-template',
    industry: input.industry,
    currentLevel: input.currentLevel,
    currentRole: input.currentRole,
    targetRole: input.targetRole,
    objectives: input.objectives,
    existingSkills: input.existingSkills,
    stages,
    createdAt: nowIso(),
  };
}

function inferTargetLevel(targetRole: string, startIndex: number): CareerLevel {
  const t = targetRole.toLowerCase();
  if (/(director|vp|head of|chief|cto|ceo|cfo)/.test(t)) return 'executive';
  if (/(lead|principal|staff|head)/.test(t)) return 'lead';
  if (/(senior|sr\.?)\b/.test(t)) return 'senior';
  if (/(manager|mid|specialist)/.test(t)) return 'mid';
  if (/(junior|assistant|trainee)/.test(t)) return 'junior';
  // Default: two steps up, capped at the top of the ladder.
  return LEVEL_LADDER[Math.min(startIndex + 2, LEVEL_LADDER.length - 1)];
}
