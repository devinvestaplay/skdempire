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
  enquiryMetrics?: {
    newEnquiriesToday: number;
    pendingFollowUps: number;
    recentLeads: Array<{
      id: string;
      fullName: string;
      projectNameSnapshot: string | null;
      source: string;
      status: string;
      createdAt: string;
    }>;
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

export interface CompanySettings {
  companyName: string;
  businessEmail: string;
  salesPhone: string;
  secondaryPhone: string;
  registeredAddress: string;
  officeAddress: string;
  officeHours: string;
  googleMapsUrl: string;
}

export interface ContactSettings {
  defaultSalesEmail: string;
  enquiryNotificationRecipients: string[];
  whatsappNumber: string;
  defaultEnquirySubject: string;
  notificationsEnabled: boolean;
  defaultLeadAssignee: string;
  autoResponseEnabled: boolean;
}

export interface SocialSettings {
  facebookUrl: string;
  instagramUrl: string;
  linkedinUrl: string;
  youtubeUrl: string;
  twitterUrl: string;
}

export interface CookiesSettings {
  gaMeasurementId: string;
  googleAdsId: string;
  googleAdsConversionLabel: string;
  analyticsEnabled: boolean;
  marketingEnabled: boolean;
  cookieConsentText: string;
  cookiePolicyUrl: string;
}

export interface PreferencesSettings {
  defaultContactEmail: string;
  maintenanceNotice: string;
  announcementText: string;
  defaultBusinessTagline: string;
}

export interface SiteSettingsBundle {
  company: CompanySettings;
  contact: ContactSettings;
  social: SocialSettings;
  cookies: CookiesSettings;
  preferences: PreferencesSettings;
}

export interface AdminUserSummary {
  id: string;
  email: string;
  fullName: string;
  role: AdminRole;
  siteRole: SiteAccessRole | null;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  activeSessions: number;
}

export type EnquiryStatus =
  | 'NEW'
  | 'CONTACTED'
  | 'FOLLOW_UP'
  | 'QUALIFIED'
  | 'SITE_VISIT_SCHEDULED'
  | 'CONVERTED'
  | 'CLOSED'
  | 'SPAM';

export type EnquirySource =
  | 'GENERAL_ENQUIRY'
  | 'PROJECT_ENQUIRY'
  | 'BROCHURE_DOWNLOAD'
  | 'CONTACT_FORM'
  | 'WEB_MODAL'
  | 'WHATSAPP_ASSISTANT'
  | 'CONTACT_PAGE'
  | 'ADMIN_MANUAL'
  | 'OTHER';

export interface EnquirySummary {
  totalEnquiries: number;
  newEnquiries: number;
  contactedLeads: number;
  followUpsDue: number;
  convertedLeads: number;
  brochureRequests: number;
}

export interface EnquiryListItem {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  projectNameSnapshot: string | null;
  projectSlugSnapshot: string | null;
  brochureTitleSnapshot: string | null;
  source: EnquirySource;
  status: EnquiryStatus;
  followUpAt: string | null;
  anonymizedAt: string | null;
  createdAt: string;
  updatedAt: string;
  assignedTo: { id: string; fullName: string; email: string } | null;
  _count: { notes: number };
}

export interface EnquiryDetail extends EnquiryListItem {
  message: string | null;
  project: { id: string; slug: string; name: string } | null;
  notes: Array<{
    id: string;
    note: string;
    isInternal: boolean;
    createdAt: string;
    author: { id: string; fullName: string; email: string } | null;
  }>;
  statusHistory: Array<{
    id: string;
    fromStatus: EnquiryStatus | null;
    toStatus: EnquiryStatus;
    reason: string | null;
    createdAt: string;
    changedBy: { id: string; fullName: string; email: string } | null;
  }>;
}

export interface SeoMetaRecord {
  id: string | null;
  siteName: string | null;
  title: string;
  description: string | null;
  keywords: string[];
  ogTitle: string | null;
  ogDescription: string | null;
  ogImageMediaId: string | null;
  ogImageUrl: string | null;
  ogImageExternalUrl: string | null;
  twitterTitle: string | null;
  twitterDescription: string | null;
  twitterCard: 'summary' | 'summary_large_image';
  canonicalUrl: string | null;
  noIndex: boolean;
  noFollow: boolean;
  updatedAt: string | null;
}

export interface SeoPageEntry {
  pageKey: string;
  pageName: string;
  routePath: string;
  defaultTitle: string;
  defaultDescription: string;
  seo: SeoMetaRecord | null;
}

export interface SeoProjectEntry {
  projectId: string;
  slug: string;
  name: string;
  location: string | null;
  publishStatus: PublishStatus;
  lifecycleStatus: ProjectLifecycleStatus;
  isIndexEligible: boolean;
  defaultTitle: string;
  defaultDescription: string;
  defaultOgImageUrl: string | null;
  updatedAt: string;
  seo: SeoMetaRecord | null;
}

export interface SeoMediaOption {
  id: string;
  fileName: string;
  url: string;
  altText: string | null;
}

export interface SeoValidationWarning {
  targetType: 'SITE' | 'PAGE' | 'PROJECT';
  targetKey: string;
  targetLabel: string;
  severity: 'warning' | 'info';
  code: string;
  message: string;
}

export interface SeoOverviewResponse {
  global: SeoMetaRecord;
  pages: SeoPageEntry[];
  projects: SeoProjectEntry[];
  mediaOptions: SeoMediaOption[];
  warnings: SeoValidationWarning[];
}

export type TestimonialType = 'TEXT' | 'IMAGE' | 'VIDEO';

export interface AdminTestimonialItem {
  id: string;
  customerName: string;
  designation: string | null;
  customerLocation: string | null;
  projectId: string | null;
  projectName: string | null;
  project: { id: string; name: string; slug: string; publishStatus: string } | null;
  quote: string;
  testimonialType: TestimonialType;
  photoMediaId: string | null;
  photoUrl: string | null;
  videoSourceType: string | null;
  videoUrl: string | null;
  youtubeVideoId: string | null;
  embedUrl: string | null;
  videoThumbnailMediaId: string | null;
  videoThumbnailUrl: string | null;
  isFeatured: boolean;
  consentGiven: boolean;
  consentSource: string | null;
  publishStatus: PublishStatus;
  sortOrder: number;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TestimonialsSummary {
  total: number;
  published: number;
  draft: number;
  video: number;
}

export interface TestimonialsListResponse {
  summary: TestimonialsSummary;
  items: AdminTestimonialItem[];
  pagination: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
  projects: Array<{ id: string; name: string; slug: string; publishStatus: string }>;
  mediaOptions: SeoMediaOption[];
}

export interface MediaUsageReference {
  type:
    | 'PROJECT_COVER'
    | 'PROJECT_GALLERY'
    | 'PROJECT_VIDEO'
    | 'PROJECT_DOCUMENT'
    | 'SEO_OG_IMAGE'
    | 'TESTIMONIAL_PHOTO'
    | 'TESTIMONIAL_VIDEO_THUMBNAIL'
    | 'PAGE_SECTION';
  id: string;
  label: string;
}

export interface AdminMediaAssetItem {
  id: string;
  fileName: string;
  mimeType: string;
  mediaType: 'IMAGE' | 'SVG' | 'VIDEO' | 'DOCUMENT';
  sizeBytes: number;
  storageKey: string;
  publicUrl: string | null;
  previewUrl: string;
  altText: string | null;
  isShared: boolean;
  createdAt: string;
  usageCount: number;
  references: MediaUsageReference[];
  canDelete: boolean;
}

export interface MediaListResponse {
  summary: {
    total: number;
    images: number;
    videos: number;
    documents: number;
    inUse: number;
  };
  items: AdminMediaAssetItem[];
  pagination: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}

export interface AdminPageSummary {
  id: string | null;
  pageKey: string;
  routePath: string;
  title: string;
  pageType: string;
  publishStatus: PublishStatus;
  hasDraftChanges: boolean;
  sectionCount: number;
  publishedAt: string | null;
  updatedAt: string | null;
}

export interface AdminPageSectionData {
  sectionKey: string;
  sectionType: string;
  title: string | null;
  subtitle: string | null;
  body: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
  mediaId: string | null;
  mediaUrl: string | null;
  content: Record<string, unknown> | null;
  sortOrder: number;
  isVisible: boolean;
}

export interface AdminPageSectionEntry {
  sectionKey: string;
  label: string;
  sectionType: string;
  editableFields: string[];
  lockedNotes: string[];
  data: AdminPageSectionData;
}

export interface AdminPageDetail {
  id: string;
  pageKey: string;
  routePath: string;
  title: string;
  pageType: string;
  publishStatus: PublishStatus;
  hasDraftChanges: boolean;
  publishedAt: string | null;
  updatedAt: string;
  sections: AdminPageSectionEntry[];
}

export interface AdminPageRevisionItem {
  id: string;
  version: number;
  publishStatus: PublishStatus;
  isPublishedSnapshot: boolean;
  changeSummary: string | null;
  createdBy: { id: string; fullName: string; email: string } | null;
  createdAt: string;
}
