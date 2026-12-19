import { sectionPath, siteOrigin, type SiteSection } from './content';

export function EnglishAlias({ section }: { section: SiteSection }) {
  const destination = siteOrigin + sectionPath('en-US', section);

  return (
    <>
      <meta httpEquiv="refresh" content={`0; url=${destination}`} />
      <main className="document-page">
        <a className="text-link" href={destination}>Continue to PartMirror</a>
      </main>
    </>
  );
}
