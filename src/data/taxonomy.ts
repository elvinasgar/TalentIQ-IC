// Shared vocabularies used by the rule-based analysis engines.
// Extend these lists freely; they are plain data, not model weights.

export const SKILL_TAXONOMY: string[] = [
  // Engineering & construction
  'AutoCAD', 'Revit', 'Navisworks', 'SAP2000', 'ETABS', 'SAFE', 'Civil 3D', 'Primavera P6', 'MS Project',
  'Eurocode 2', 'Eurocode 3', 'BIM', 'Quantity take-off', 'Method statements', 'RFI', 'Site supervision',
  'Structural analysis', 'Reinforced concrete', 'Health and Safety', 'Cost estimation', 'Tendering',
  'Risk management', 'Scheduling', 'Contract management', 'MEP', 'HVAC', 'Sustainability', 'LEED',
  // Project management
  'PMP', 'PRINCE2', 'Agile', 'Scrum', 'Kanban', 'Stakeholder management', 'Budgeting', 'Jira', 'Confluence',
  // Technology
  'Python', 'JavaScript', 'TypeScript', 'React', 'Node.js', 'SQL', 'PostgreSQL', 'Git', 'Docker', 'AWS',
  'Azure', 'REST API', 'Machine learning', 'Data analysis', 'Excel', 'Power BI', 'Tableau',
  // Soft skills & general
  'Communication', 'Leadership', 'Teamwork', 'Problem solving', 'Presentation', 'Negotiation',
  'Microsoft Excel', 'English', 'Turkish', 'Russian', 'Azerbaijani',
];

export const WEAK_PHRASES: { phrase: RegExp; suggestion: string }[] = [
  { phrase: /\bresponsible for\b/i, suggestion: 'Replace "responsible for" with a strong action verb and the result (e.g. "Coordinated…", "Delivered…").' },
  { phrase: /\bhelped\b/i, suggestion: 'Replace "helped" with the specific action you took and what it achieved.' },
  { phrase: /\bvarious tasks\b|\bmany tasks\b|\bdaily tasks\b/i, suggestion: 'Name the specific tasks instead of "various/many tasks".' },
  { phrase: /\bworked on\b/i, suggestion: 'Replace "worked on" with the concrete deliverable you produced.' },
  { phrase: /\bteam player\b|\bhard-?working\b|\bhard worker\b/i, suggestion: 'Replace generic personality claims with evidence from your work.' },
];

export const STRONG_VERBS = [
  'led', 'managed', 'designed', 'developed', 'built', 'delivered', 'coordinated', 'reduced', 'increased',
  'improved', 'implemented', 'launched', 'reviewed', 'prepared', 'analyzed', 'optimized', 'negotiated',
  'streamlined', 'created', 'resolved', 'supervised', 'established', 'automated', 'drafted', 'tracked',
];

/** Role-specific keyword libraries used for "missing keyword" detection in CV analysis. */
export const ROLE_KEYWORDS: Record<string, string[]> = {
  engineer: ['design', 'analysis', 'compliance', 'drawings', 'specifications', 'quality', 'safety', 'project', 'standards', 'documentation'],
  'project engineer': ['schedule', 'RFI', 'progress', 'subcontractor', 'budget', 'risk', 'stakeholders', 'handover', 'procurement', 'reporting'],
  'project manager': ['scope', 'budget', 'milestones', 'stakeholders', 'risk register', 'delivery', 'governance', 'KPIs', 'change control', 'team leadership'],
  developer: ['API', 'testing', 'deployment', 'code review', 'performance', 'architecture', 'database', 'agile', 'CI/CD', 'security'],
  analyst: ['data', 'reporting', 'dashboard', 'insights', 'forecasting', 'KPIs', 'stakeholders', 'SQL', 'visualisation', 'process improvement'],
  default: ['results', 'project', 'team', 'process', 'improvement', 'stakeholders', 'delivery', 'quality', 'communication', 'planning'],
};

export function keywordsForRole(role: string): string[] {
  const lower = role.toLowerCase();
  const match = Object.keys(ROLE_KEYWORDS).find((k) => k !== 'default' && lower.includes(k));
  return ROLE_KEYWORDS[match ?? 'default'];
}
