export type Role = "Editor" | "Viewer";
export type TemplateType = "text" | "image";
export type CampaignStatus = "draft" | "running" | "completed";

export interface WorkspaceUser {
  id: string;
  workspaceId: string;
  name: string;
  email: string;
  role: Role;
}

export interface Contact {
  id: string;
  workspaceId: string;
  name: string;
  phone: string;
  email?: string;
  tags: string[];
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  totalPages: number;
}
