'use client';

import { Download, FileText } from 'lucide-react';
import { useState } from 'react';
import { EnquiryModal } from '@/components/enquiry/EnquiryModal';
import type { PublicCmsDocument } from '@/lib/cms/projects';

export function DevelopmentBrochures({
  documents,
  projectName,
  projectSlug,
}: {
  documents: PublicCmsDocument[];
  projectName?: string;
  projectSlug?: string;
}) {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [selectedDocument, setSelectedDocument] =
    useState<PublicCmsDocument | null>(null);

  if (documents.length === 0) {
    return null;
  }

  return (
    <div className="mt-6 border-t border-border-subtle pt-6">
      <h3 className="text-xs font-medium uppercase tracking-[0.22em] text-accent-gold">
        Download Brochure
      </h3>

      <ul className="mt-4 space-y-2.5">
        {documents.map((doc, idx) => {
          const isRelative = doc.documentUrl.startsWith('/');

          if (isUnlocked) {
            return (
              <li key={`${doc.documentUrl}-${idx}`}>
                <a
                  href={doc.documentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  {...(isRelative ? { download: '' } : {})}
                  className="group flex items-center justify-between gap-3 border border-border-subtle bg-bg-primary px-4 py-3 text-sm transition-colors hover:border-accent-gold"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <FileText
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-accent-gold"
                    />
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-text-primary">
                        {doc.title}
                      </span>
                      <span className="block truncate text-xs text-text-secondary">
                        {doc.downloadLabel}
                      </span>
                    </span>
                  </span>
                  <Download
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-text-secondary transition-colors group-hover:text-accent-gold"
                  />
                </a>
              </li>
            );
          }

          return (
            <li key={`${doc.documentUrl}-${idx}`}>
              <button
                type="button"
                onClick={() => setSelectedDocument(doc)}
                className="group flex w-full cursor-pointer items-center justify-between gap-3 border border-border-subtle bg-bg-primary px-4 py-3 text-left text-sm transition-colors hover:border-accent-gold"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <FileText
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-accent-gold"
                  />
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-text-primary">
                      {doc.title}
                    </span>
                    <span className="block truncate text-xs text-text-secondary">
                      {doc.downloadLabel}
                    </span>
                  </span>
                </span>
                <Download
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-text-secondary transition-colors group-hover:text-accent-gold"
                />
              </button>
            </li>
          );
        })}
      </ul>

      <EnquiryModal
        isOpen={selectedDocument !== null}
        onClose={() => setSelectedDocument(null)}
        defaultProject={projectName}
        projectSlug={projectSlug}
        downloadAction={selectedDocument}
        onSuccess={() => setIsUnlocked(true)}
      />
    </div>
  );
}
