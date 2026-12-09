import siteConfig from '@/config/site';

const { url, authorUrl, author, siteName, description } = siteConfig;

export const PERSON_ID = `${authorUrl}/#person`;

const BLOG_ID = `${url}/#blog`;

const person = { '@type': 'Person', '@id': PERSON_ID, name: author.name, url: authorUrl };

export function blogData() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    '@id': BLOG_ID,
    url,
    name: siteName,
    description,
    inLanguage: 'en',
    author: person,
    publisher: person,
  };
}

interface Posting {
  slug: string;
  title: string;
  description: string;
  date: string;
  updated?: string;
  tags: string[];
}

export function postingData({ slug, title, description, date, updated, tags }: Posting) {
  const postUrl = `${url}/posts/${slug}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${postUrl}#article`,
    url: postUrl,
    mainEntityOfPage: postUrl,
    headline: title,
    description,
    image: `${postUrl}/opengraph-image`,
    datePublished: date,
    dateModified: updated ?? date,
    keywords: tags,
    inLanguage: 'en',
    author: person,
    publisher: person,
    isPartOf: { '@id': BLOG_ID },
  };
}

export const serialize = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');
