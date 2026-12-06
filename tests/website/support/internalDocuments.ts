export interface InternalDocumentRecord {
  id: "DOCS-03";
  title: string;
  fileName: string;
  category: "roster";
  publicationStatus: "gated-pending-approval";
  distributionScope: "internal-only";
  description: string;
}

export const DOCS_03_INTERNAL: InternalDocumentRecord = {
  id: "DOCS-03",
  title: "Official Chapter Council Roster",
  fileName: "SSN ACM-W Team.pdf",
  category: "roster",
  publicationStatus: "gated-pending-approval",
  distributionScope: "internal-only",
  description:
    "Historical 2025-2026 student council roster; internal archival document excluded from public distribution pending formal council authorization.",
};
