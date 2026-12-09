import type { Metadata } from 'next'

const url = 'https://blog.lenysauzet.com'
const authorUrl = 'https://lenysauzet.com'

const cdnUrl = 'https://cdn.lenysauzet.com'

const supportUrl = 'https://buymeacoffee.com/lenysauzet'
const membershipUrl = `${supportUrl}/membership`

const calHandle = 'lenysauzet'

const repository = 'https://github.com/LenySauzet/blog.lenysauzet.com'

const email = 'contact@lenysauzet.com'

const darkBackground = '#080b0f'

const social = {
  work: authorUrl,
  contact: `mailto:${email}`,
  github: 'https://github.com/LenySauzet',
  x: 'https://x.com/LenySauzet',
  linkedin: 'https://www.linkedin.com/in/lenysauzet/',
  bluesky: 'https://bsky.app/profile/lenysauzet.bsky.social',
  roadmap:
    'https://www.figma.com/board/CCTdvk3lomDhgiCsQu9hlb/Leny-s-Public-Roadmap',
  support: supportUrl,
}

const resumeUrl = `${cdnUrl}/files/Leny-Sauzet-Resume.pdf`

const cdnPaths = {
  images: 'images',
  videos: 'videos',
}

const title = {
  template: '%s · The Blog of Lény Sauzet',
  default: 'The Blog of Lény Sauzet',
}

const description =
  "Hi I'm Lény, and this is my blog. In here, you'll find all the articles I wished I had when I was learning about web development, shaders, real-time 3D on the web, and more.  Each piece I write aims to dive deep into the topics I'm passionate about, while also making complex topics more accessible through interactive playgrounds, visualization, and well detailed walkthroughs. My goal is to give you the tools and intuition to explore further on your own."

const descriptionShort =
  "Hi I'm Lény, and this is my blog. Articles about web development, shaders, real-time 3D, creative coding, and software engineering."

const author = {
  name: 'Lény Sauzet',
  url: authorUrl,
  country: 'France',
  timeZone: 'Europe/Paris',
}

const twitter = {
  handle: '@LenySauzet',
  card: 'summary_large_image' as const,
}

const keywords = [
  'Lény Sauzet',
  'AI & Software Engineer',
  'Software Engineer',
  'Blog',
  'AI Engineer',
  'Modern Web Architecture',
  'Mobile App Development',
  'Artificial Intelligence',
  'Machine Learning',
  'Deep Learning',
  'Creative Coding',
  '3D Web Development',
  'Game Development',
  'Tech Devlog',
  'Programming Tutorials',
  'Software Engineering Insights',
  'Coding Experiments',
]

const category = 'technology'

const formatDetection = {
  email: false,
  address: false,
  telephone: false,
}

const robots = {
  index: true,
  follow: true,
  nocache: false,
  googleBot: {
    index: true,
    follow: true,
    noimageindex: false,
    'max-video-preview': -1,
    'max-image-preview': 'large' as const,
    'max-snippet': -1,
  },
}

const openGraph = {
  siteName: title.default,
  locale: 'en_US' as const,
  type: 'website' as const,
}

const manifest = {
  name: title.default,
  short_name: 'Blog',
  description,
  start_url: '/',
  display: 'standalone' as const,
  background_color: darkBackground,
  theme_color: darkBackground,
  icons: [
    { src: '/static/icons/icon-192.png', sizes: '192x192', type: 'image/png' as const },
    { src: '/static/icons/icon-512.png', sizes: '512x512', type: 'image/png' as const },
    // The mark sits inside the central 80% circle, so Android can crop it to any shape.
    { src: '/static/icons/icon-512.png', sizes: '512x512', type: 'image/png' as const, purpose: 'maskable' as const },
  ],
}

const rss = {
  channelTitle: title.default,
  channelDescription: descriptionShort,
  language: 'en-US',
}

const siteConfig = {
  url,
  authorUrl,
  cdnUrl,
  cdnPaths,
  supportUrl,
  membershipUrl,
  resumeUrl,
  social,
  email,
  repository,
  darkBackground,
  calHandle,
  title,
  description,
  descriptionShort,
  author,
  twitter,
  keywords,
  category,
  formatDetection,
  robots,
  openGraph,
  manifest,
  rss,
  authorName: author.name,
  siteName: title.default,
}

export default siteConfig

export function getRootMetadata(): Metadata {
  return {
    title: {
      template: title.template,
      default: title.default,
    },
    description,
    generator: 'Next.js',
    applicationName: title.default,
    referrer: 'origin-when-cross-origin',
    keywords,
    authors: [{ name: author.name, url: author.url }],
    creator: author.name,
    publisher: author.name,
    category,
    formatDetection,
    metadataBase: new URL(url),
    alternates: {
      canonical: '/',
      types: { 'application/rss+xml': '/rss' },
    },
    robots,
    openGraph: {
      title: title.default,
      description,
      url,
      siteName: openGraph.siteName,
      locale: openGraph.locale,
      type: openGraph.type,
    },
    twitter: {
      card: twitter.card,
      title: title.default,
      description,
      creator: twitter.handle,
    },
  }
}
