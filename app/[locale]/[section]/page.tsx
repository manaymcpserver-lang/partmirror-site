import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  isSupportedLocale,
  languageAlternates,
  localeContent,
  sectionPath,
  supportedLocales,
} from '../../content';
import { EnglishAlias } from '../../english-alias';
import { SiteContent } from '../../site-content';

const localizedSections = ['support', 'privacy', 'terms'] as const;
type LocalizedSection = (typeof localizedSections)[number];

function isLocalizedSection(value: string): value is LocalizedSection {
  return localizedSections.includes(value as LocalizedSection);
}

export function generateStaticParams() {
  return supportedLocales.flatMap((locale) => localizedSections.map((section) => ({ locale, section })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; section: string }>;
}): Promise<Metadata> {
  const { locale, section } = await params;
  if (!isSupportedLocale(locale) || !isLocalizedSection(section)) return {};
  const content = localeContent(locale);
  const m = content.messages;
  const title = section === 'support' ? m.supportTitle : section === 'privacy' ? m.privacyTitle : m.termsTitle;
  const description = section === 'support' ? m.supportIntro : section === 'privacy' ? m.privacyIntro : m.termsIntro;
  return {
    title,
    description,
    alternates: {
      canonical: sectionPath(locale, section),
      languages: locale === 'en-US' ? undefined : languageAlternates(section),
    },
  };
}

export default async function LocalizedSectionPage({
  params,
}: {
  params: Promise<{ locale: string; section: string }>;
}) {
  const { locale, section } = await params;
  if (!isSupportedLocale(locale) || !isLocalizedSection(section)) notFound();
  if (locale === 'en-US') return <EnglishAlias section={section} />;
  return <SiteContent locale={locale} section={section} />;
}
