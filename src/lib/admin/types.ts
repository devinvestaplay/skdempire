export type AdminRole = 'SUPER_ADMIN' | 'ADMIN' | 'EDITOR' | 'VIEWER';
export type SiteAccessRole = 'ADMIN' | 'EDITOR' | 'VIEWER';
export type AuthorizedSiteKey = 'skd-empire' | 'skd-india';

export interface AdminSiteSummary {
  siteId: string;
  key: AuthorizedSiteKey | string;
  name: string;
  role: SiteAccessRole;
}

export interface AdminUserProfile {
  id: string;
  email: string;
  fullName: string;
  role: AdminRole;
  isActive: boolean;
  lastLoginAt: string | null;
  sites: AdminSiteSummary[];
}

export interface DashboardOverview {
  site: {
    id: string;
    key: string;
    name: string;
  };
  counts: {
    totalProjects: number;
    publishedProjects: number;
    draftProjects: number;
    newEnquiries: number;
    totalEnquiries: number;
    publishedPages: number;
    mediaAssets: number;
  };
}

export interface RecentActivityItem {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  createdAt: string;
  actor: {
    id: string;
    fullName: string;
    email: string;
  } | null;
}

export interface RecentActivityResponse {
  site: {
    id: string;
    key: string;
    name: string;
  };
  items: RecentActivityItem[];
}

export type ProjectCategory =
  | 'RESIDENTIAL'
  | 'COMMERCIAL'
  | 'MIXED_USE'
  | 'TOWNSHIP'
  | 'PLOTTED_DEVELOPMENT';

export type ProjectLifecycleStatus =
  | 'UPCOMING'
  | 'LAUNCHED'
  | 'ONGOING'
  | 'OPEN_FOR_ENQUIRY'
  | 'DELIVERED'
  | 'SOLD_OUT';

export type PublishStatus = 'DRAFT' | 'REVIEW' | 'PUBLISHED' | 'ARCHIVED';

export interface MediaOption {
  id: string;
  fileName: string;
  mimeType: string;
  mediaType: string;
  publicUrl: string;
  altText: string | null;
  width: number | null;
  height: number | null;
  isShared: boolean;
}

export interface ProjectHighlightItem {
  id?: string;
  text: string;
  sortOrder: number;
}

export interface ProjectSectorInfoCardItem {
  id?: string;
  label: string;
  value: string;
  detail: string | null;
  sortOrder: number;
}

export interface ProjectSectorHighlightItem {
  id?: string;
  text: string;
  sortOrder: number;
}

export interface ProjectSectorDetailData {
  id?: string;
  eyebrow: string | null;
  heading: string | null;
  description: string | null;
  verificationNote: string | null;
  infoCards: ProjectSectorInfoCardItem[];
  keyHighlights: ProjectSectorHighlightItem[];
}

export interface ProjectGalleryItemData {
  id?: string;
  mediaId: string;
  altText: string | null;
  caption: string | null;
  sortOrder: number;
  media?: MediaOption;
}

export type ProjectVideoSourceType = 'YOUTUBE' | 'DIRECT_URL' | 'UPLOADED';

export interface ProjectVideoItem {
  id?: string;
  mediaId: string | null;
  sourceType: ProjectVideoSourceType;
  title: string | null;
  videoUrl: string;
  youtubeVideoId: string | null;
  autoplay: boolean;
  muted: boolean;
  loop: boolean;
  startSeconds: number;
  durationSeconds: number | null;
  showControls: boolean;
  sortOrder: number;
}

export interface ProjectDocumentItem {
  id?: string;
  mediaId: string | null;
  title: string;
  downloadLabel: string;
  documentUrl: string;
  isVisible: boolean;
  sortOrder: number;
}

export interface ProjectListItem {
  id: string;
  slug: string;
  name: string;
  location: string | null;
  category: ProjectCategory;
  lifecycleStatus: ProjectLifecycleStatus;
  statusLabel: string | null;
  publishStatus: PublishStatus;
  isFeatured: boolean;
  isFlagship: boolean;
  sortOrder: number;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  coverMedia: {
    id: string;
    publicUrl: string;
    altText: string | null;
  } | null;
  _count: {
    highlights: number;
    galleryItems: number;
    enquiries: number;
  };
}

export interface ProjectDetail extends ProjectListItem {
  shortSummary: string | null;
  description: string | null;
  overview: string | null;
  completionYear: string | null;
  coverMediaId: string | null;
  highlights: ProjectHighlightItem[];
  sectorDetail: ProjectSectorDetailData | null;
  galleryItems: ProjectGalleryItemData[];
  videos: ProjectVideoItem[];
  documents: ProjectDocumentItem[];
  hasPublishedSnapshot: boolean;
  publishedRevision: {
    id: string;
    version: number;
    createdAt: string;
  } | null;
}

export interface ProjectsListResponse {
  site: {
    id: string;
    key: string;
    name: string;
  };
  items: ProjectListItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
