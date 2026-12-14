import type { Metadata } from 'next';
import Link from 'next/link';
import { AppStoreBadge } from './app-store-badge';
import { localeContent, siteOrigin } from './content';
import type { Guide } from './guide-content';
import { defaultGuideLocale, guideEdition, guideLocalesForTopic, guidePath, guidePathForTopic } from './guide-catalog';
import { SiteFooter, SiteHeader } from './site-content';

const guideShareImage = {
  url: '/og.png',
  width: 1200,
  height: 630,
  alt: 'PartMirror',
};

export function guideMetadata(locale: string, guide?: Guide): Metadata {
  const { title, description } = guide ?? guideEdition(locale).messages;
  const url = guidePath(locale, guide?.slug);
  const locales = guideLocalesForTopic(guide?.topic);
  const languages = Object.fromEntries(locales.map((language) => [language, guidePathForTopic(language, guide?.topic)]));

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: locales.length > 1 ? { ...languages, 'x-default': languages[defaultGuideLocale] } : undefined,
    },
    openGraph: {
      title,
      description,
      url,
      type: guide ? 'article' : 'website',
      siteName: 'PartMirror',
      images: [guideShareImage],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [{ url: guideShareImage.url, alt: guideShareImage.alt }],
    },
  };
}

function GuideFrame({ locale, children }: { locale: string; children: React.ReactNode }) {
  const content = localeContent(locale);
  return (
    <main lang={locale} dir={content.direction}>
      <SiteHeader content={content} />
      {children}
      <SiteFooter content={content} />
    </main>
  );
}

function GuideLanguagePicker({ locale, topic }: { locale: string; topic?: Guide['topic'] }) {
  const locales = guideLocalesForTopic(topic);
  if (locales.length < 2) return null;
  const { messages } = localeContent(locale);
  return (
    <details className="guide-language">
      <summary>{messages.languageLabel}</summary>
      <ul>
        {locales.map((language) => {
          const { direction } = localeContent(language);
          const name = new Intl.DisplayNames(language, { type: 'language', languageDisplay: 'standard' }).of(language);
          return (
            <li key={language}>
              <a
                href={guidePathForTopic(language, topic)}
                hrefLang={language}
                lang={language}
                dir={direction}
                aria-current={language === locale ? 'page' : undefined}
              >
                {name}
              </a>
            </li>
          );
        })}
      </ul>
    </details>
  );
}

export function GuideIndex({ locale }: { locale: string }) {
  const { messages, guides } = guideEdition(locale);
  return (
    <GuideFrame locale={locale}>
      <div className="document-page">
        <header className="document-hero guide-hero">
          <p className="eyebrow">{messages.brand}</p>
          <h1>{messages.title}</h1>
          <p>{messages.description}</p>
          <GuideLanguagePicker locale={locale} />
        </header>
        <ul className="guide-list">
          {guides.map((guide) => (
            <li key={guide.slug}>
              <Link href={guidePath(locale, guide.slug)}>
                <h2>{guide.title}</h2>
                <p>{guide.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </GuideFrame>
  );
}

export function GuideArticle({ locale, guide }: { locale: string; guide: Guide }) {
  const { messages, guides } = guideEdition(locale);
  const indexPath = guidePath(locale);
  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: messages.brand, item: `${siteOrigin}${indexPath}` },
      { '@type': 'ListItem', position: 2, name: guide.title, item: `${siteOrigin}${guidePath(locale, guide.slug)}` },
    ],
  };
  const related = guides.filter((item) =>
    item.topic !== guide.topic && (guide.relatedTopics?.includes(item.topic) ?? true),
  );
  return (
    <GuideFrame locale={locale}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs).replace(/</g, '\\u003c') }}
      />
      <article className="document-page">
        <header className="document-hero guide-hero">
          <p className="eyebrow"><Link href={indexPath}>{messages.brand}</Link></p>
          <h1>{guide.title}</h1>
          <p>{guide.description}</p>
          <GuideLanguagePicker locale={locale} topic={guide.topic} />
        </header>
        <div className="guide-body">
          {guide.sections.map(({ heading, paragraphs }) => (
            <section key={heading}>
              <h2>{heading}</h2>
              {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </section>
          ))}
          <section>
            <h2>{messages.questions}</h2>
            {guide.faqs.map(({ question, answer }) => (
              <div className="guide-answer" key={question}>
                <h3>{question}</h3>
                <p>{answer}</p>
              </div>
            ))}
          </section>
          {guide.sources?.length ? (
            <section>
              <h2>{messages.sources}</h2>
              <ul className="guide-links">
                {guide.sources.map(({ label, url }) => <li key={url}><a href={url}>{label}</a></li>)}
              </ul>
            </section>
          ) : null}
          {guide.showAppDownload !== false && (
            <aside className="guide-download" aria-labelledby="guide-download-title">
              <h2 id="guide-download-title">{messages.download}</h2>
              <p>{messages.downloadText}</p>
              <AppStoreBadge locale={locale} />
            </aside>
          )}
          <nav aria-labelledby="related-guides-title">
            <h2 id="related-guides-title">{messages.more}</h2>
            <ul className="guide-links">
              {related.map((item) => (
                <li key={item.slug}><Link href={guidePath(locale, item.slug)}>{item.title}</Link></li>
              ))}
            </ul>
          </nav>
        </div>
      </article>
    </GuideFrame>
  );
}
