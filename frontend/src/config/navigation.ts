import type { DetectionModuleMeta, SidebarSection } from "@/types/nirvighna";

export const PUBLIC_NAV_ITEMS = [
  { labelKey: "home" as const, href: "/" },
  { labelKey: "about" as const, href: "/about" },
  { labelKey: "howItWorks" as const, href: "/how-it-works" },
  { labelKey: "safety" as const, href: "/safety" },
];

export const SIDEBAR_SECTIONS: SidebarSection[] = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Dashboard", href: "/dashboard", iconName: "LayoutDashboard" },
    ],
  },
  {
    title: "ANALYSE",
    items: [
      { label: "URL Scanner", href: "/url-scanner", iconName: "Link2" },
      { label: "Message Analyzer", href: "/message-analyzer", iconName: "MessageSquareWarning" },
      { label: "Payment Analyzer", href: "/payment-analyzer", iconName: "IndianRupee" },
      { label: "Audio Analysis", href: "/audio-analysis", iconName: "AudioLines" },
      { label: "Identity Verification", href: "/identity-verification", iconName: "Building2" },
    ],
  },
  {
    title: "INVESTIGATE",
    items: [
      { label: "Investigation Centre", href: "/investigations", iconName: "Network" },
      { label: "Evidence Vault", href: "/evidence", iconName: "FolderLock" },
      { label: "Investigation Reports", href: "/reports", iconName: "FileText" },
      { label: "My Cases", href: "/cases", iconName: "Briefcase" },
    ],
  },
  {
    title: "TAKE ACTION",
    items: [
      { label: "Complaint Assistance", href: "/complaints", iconName: "Scale" },
      { label: "Safety Centre", href: "/safety", iconName: "ShieldCheck" },
    ],
  },
  {
    title: "ACCOUNT",
    items: [
      { label: "Profile", href: "/profile", iconName: "User" },
      { label: "Settings", href: "/settings", iconName: "Settings" },
    ],
  },
];

export const DETECTION_MODULES: DetectionModuleMeta[] = [
  {
    id: "url-scanner",
    slug: "url-scanner",
    href: "/url-scanner",
    name: "URL Scanner",
    shortDescription:
      "Inspect suspicious domains, redirects, HTTPS metadata and phishing patterns safely.",
    availability: "backend_pending",
    availabilityLabel: "UI Ready · Backend Pending",
    iconName: "Link2",
  },
  {
    id: "message-analyzer",
    slug: "message-analyzer",
    href: "/message-analyzer",
    name: "Message Analyzer",
    shortDescription:
      "Examine SMS, WhatsApp and email communications for manipulation tactics and entity claims.",
    availability: "backend_pending",
    availabilityLabel: "UI Ready · Backend Pending",
    iconName: "MessageSquareWarning",
  },
  {
    id: "payment-analyzer",
    slug: "payment-analyzer",
    href: "/payment-analyzer",
    name: "Payment Fraud Analyzer",
    shortDescription:
      "Review UPI IDs, QR codes and payment screenshots for inconsistencies before transferring funds.",
    availability: "backend_pending",
    availabilityLabel: "UI Ready · Backend Pending",
    iconName: "IndianRupee",
  },
  {
    id: "audio-analysis",
    slug: "audio-analysis",
    href: "/audio-analysis",
    name: "Audio Authenticity Analysis",
    shortDescription:
      "Structured upload workflow for voice recordings; specialised deepfake model integration pending.",
    availability: "model_pending",
    availabilityLabel: "Model Integration Pending",
    iconName: "AudioLines",
  },
  {
    id: "identity-verification",
    slug: "identity-verification",
    href: "/identity-verification",
    name: "Identity Verification",
    shortDescription:
      "Cross-check claimed company names, websites, emails and support numbers against official sources.",
    availability: "backend_pending",
    availabilityLabel: "UI Ready · Backend Pending",
    iconName: "Building2",
  },
  {
    id: "investigations",
    slug: "investigations",
    href: "/investigations",
    name: "Central Fraud Intelligence",
    shortDescription:
      "Connect messages, URLs and payment identifiers into a unified, traceable investigation.",
    availability: "backend_pending",
    availabilityLabel: "UI Ready · Backend Pending",
    iconName: "Network",
  },
];
