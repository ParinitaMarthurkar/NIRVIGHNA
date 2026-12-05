export type LanguageCode = "en" | "hi" | "kn";

export type RiskLevel = "low" | "suspicious" | "high" | "unverified";

export type ModuleAvailability = "foundation" | "model_pending" | "backend_pending";

export interface BackendHealth {
  status: string;
  service: string;
  version: string;
}

export interface DetectionModuleMeta {
  id: string;
  slug: string;
  href: string;
  name: string;
  shortDescription: string;
  availability: ModuleAvailability;
  availabilityLabel: string;
  iconName:
    | "Link2"
    | "MessageSquareWarning"
    | "IndianRupee"
    | "AudioLines"
    | "Building2"
    | "Network";
}

export interface InvestigationCaseSummary {
  id: string;
  title: string;
  createdAt: string;
  status: "open" | "in_review" | "archived";
  riskLevel: RiskLevel;
  evidenceCount: number;
}

export interface NavItem {
  label: string;
  href: string;
  iconName?: string;
}

export interface SidebarSection {
  title: string;
  items: {
    label: string;
    href: string;
    iconName:
      | "LayoutDashboard"
      | "Link2"
      | "MessageSquareWarning"
      | "IndianRupee"
      | "AudioLines"
      | "Building2"
      | "Network"
      | "FolderLock"
      | "FileText"
      | "Briefcase"
      | "Scale"
      | "ShieldCheck"
      | "User"
      | "Settings";
  }[];
}
