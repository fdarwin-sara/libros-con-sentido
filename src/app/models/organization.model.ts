interface Project {
  title: string;
  year?: string;
  url?: string;
  description: string;
}

interface ImpactReport {
  period: string;
  source: string;
  measures: { value: string; label: string }[];
}

export interface OrganizationContent {
  logo: string | null;
  projects: Project[];
  impact: ImpactReport | null;
  volunteerApplication: string | null;
  contactEmail: string | null;
  instagram: string | null;
  privacyPolicy: string | null;
}
