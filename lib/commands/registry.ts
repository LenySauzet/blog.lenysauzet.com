import {
    ArrowRight02Icon,
    ArrowUp01Icon,
    BlueskyIcon,
    Calendar01Icon,
    Coffee01Icon,
    ColorsIcon,
    Copy01Icon,
    CopyLinkIcon,
    Download01Icon,
    ExternalLinkIcon,
    Github01Icon,
    Linkedin01Icon,
    Mail01Icon,
    Moon02Icon,
    NewTwitterIcon,
    PaintBoardIcon,
    SearchIcon,
    ShuffleIcon,
} from '@hugeicons/core-free-icons'

import { announce } from '@/app/_components/DynamicIsland'
import siteConfig from '@/config/site'
import { prefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import { pickAnother } from '@/lib/search/random'
import { openBooking } from '@/lib/services/booking'
import { withThemeTransition } from '@/lib/theme/theme-transition'

import type { Command, CommandContext } from './types'

const { social, email } = siteConfig

const openExternally = (url: string) => () => {
    window.open(url, '_blank', 'noopener,noreferrer')
}

/** Same origin, so `download` is honoured and the page is never left behind. */
const RESUME_ROUTE = '/resume'

const slugOf = ({ pathname }: CommandContext) =>
    pathname.split('/').filter(Boolean).pop()

// A post that exists: a 404 under /posts/ has no room to scroll and would read as finished.
const onAPost = (context: CommandContext) =>
    context.pathname.startsWith('/posts/') && context.slugs.includes(slugOf(context) ?? '')

const onTheIndex = ({ pathname }: CommandContext) => pathname === '/'

const whileReading = (context: CommandContext) =>
    onAPost(context) && !context.atTop && !context.finished

const atTheEnd = (context: CommandContext) => onAPost(context) && context.finished

const underway = (context: CommandContext) =>
    whileReading(context) || atTheEnd(context)

export const commands: Command[] = [
    {
        id: 'search-posts',
        label: 'Search blog posts',
        icon: SearchIcon,
        group: 'Tools',
        keywords: ['find', 'articles', 'writing'],
        recommend: (context) => whileReading(context) || onTheIndex(context),
        opens: 'search',
    },
    {
        id: 'toggle-theme',
        label: 'Toggle theme',
        icon: Moon02Icon,
        group: 'Tools',
        keywords: ['dark', 'light', 'appearance'],
        shortcut: 'd',
        run: ({ setTheme, resolvedTheme }) =>
            withThemeTransition(() =>
                setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
            ),
    },
    {
        id: 'accent',
        label: 'Change the accent',
        icon: ColorsIcon,
        group: 'Tools',
        keywords: ['hue', 'colour', 'color', 'tint', 'palette', 'theme'],
        opens: 'accent',
    },
    {
        id: 'copy-link',
        label: 'Copy link to clipboard',
        icon: CopyLinkIcon,
        group: 'Tools',
        keywords: ['url', 'share'],
        shortcut: 'l',
        when: onAPost,
        recommend: underway,
        run: async () => {
            try {
                await navigator.clipboard.writeText(window.location.href)
                announce('Link copied', CopyLinkIcon)
            } catch {
                announce(window.location.href, CopyLinkIcon)
            }
        },
    },
    {
        id: 'go-to-top',
        label: 'Go to top',
        icon: ArrowUp01Icon,
        group: 'Tools',
        keywords: ['scroll', 'beginning'],
        shortcut: 'ArrowUp',
        when: (context) => onAPost(context) && !context.atTop,
        recommend: underway,
        run: () =>
            window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' }),
    },
    {
        id: 'home',
        label: 'Home',
        icon: ArrowRight02Icon,
        group: 'Navigation',
        keywords: ['index', 'posts'],
        recommend: underway,
        run: ({ router }) => router.push('/'),
    },
    {
        id: 'random-post',
        label: 'Read a random post',
        icon: ShuffleIcon,
        group: 'Tools',
        keywords: ['random', 'surprise', 'discover', 'something else'],
        recommend: (context) => onTheIndex(context) || atTheEnd(context),
        run: (context) => {
            const next = pickAnother(context.slugs, slugOf(context))
            if (next) context.router.push(`/posts/${next}`)
        },
    },
    {
        id: 'design-system',
        label: 'The Component Showcase',
        icon: ArrowRight02Icon,
        group: 'Navigation',
        keywords: ['components', 'reference', 'design system'],
        run: ({ router }) => router.push('/posts/design-system'),
    },
    {
        id: 'glossary',
        label: 'Glossary',
        icon: ArrowRight02Icon,
        group: 'Navigation',
        keywords: ['terms', 'definitions'],
        disabled: true,
        run: ({ router }) => router.push('/glossary'),
    },
    {
        id: 'rss',
        label: 'RSS',
        icon: ArrowRight02Icon,
        group: 'Navigation',
        keywords: ['feed', 'subscribe'],
        run: ({ router }) => router.push('/rss'),
    },
    {
        id: 'book-a-call',
        label: 'Book a call',
        icon: Calendar01Icon,
        group: 'Contact',
        keywords: ['meeting', 'calendar', 'schedule', 'talk', 'cal.com'],
        run: ({ resolvedTheme }) => {
            void openBooking(resolvedTheme)
        },
    },
    {
        id: 'write-me',
        label: 'Write me',
        icon: Mail01Icon,
        group: 'Contact',
        keywords: ['email', 'mail', 'contact', 'hire'],
        hint: email,
        run: () => {
            window.location.href = social.contact
        },
    },
    {
        id: 'copy-email',
        label: 'Copy email',
        icon: Copy01Icon,
        group: 'Contact',
        keywords: ['email', 'mail', 'address', 'contact'],
        run: async () => {
            try {
                await navigator.clipboard.writeText(email)
                announce('Email copied', Copy01Icon)
            } catch {
                announce(email, Copy01Icon)
            }
        },
    },
    {
        id: 'resume',
        label: 'Download resume',
        icon: Download01Icon,
        group: 'Contact',
        keywords: ['cv', 'hire', 'pdf'],
        shortcut: 's',
        run: () => {
            const link = document.createElement('a')
            link.href = RESUME_ROUTE
            link.download = ''
            link.click()
            announce('Downloading my resume', Download01Icon)
        },
    },
    {
        id: 'work',
        label: 'Work',
        icon: ExternalLinkIcon,
        group: 'Links',
        keywords: ['portfolio', 'site'],
        hint: 'lenysauzet.com',
        run: openExternally(social.work),
    },
    {
        id: 'github',
        label: 'GitHub',
        icon: Github01Icon,
        group: 'Links',
        keywords: ['code', 'source'],
        hint: 'github.com/LenySauzet',
        run: openExternally(social.github),
    },
    {
        id: 'x',
        label: 'X',
        icon: NewTwitterIcon,
        group: 'Links',
        keywords: ['twitter', 'social'],
        hint: 'x.com/LenySauzet',
        run: openExternally(social.x),
    },
    {
        id: 'bluesky',
        label: 'Bluesky',
        icon: BlueskyIcon,
        group: 'Links',
        keywords: ['social', 'bsky'],
        hint: 'lenysauzet.bsky.social',
        run: openExternally(social.bluesky),
    },
    {
        id: 'linkedin',
        label: 'LinkedIn',
        icon: Linkedin01Icon,
        group: 'Links',
        keywords: ['social', 'work'],
        hint: 'linkedin.com/in/lenysauzet',
        run: openExternally(social.linkedin),
    },
    {
        id: 'roadmap',
        label: 'Roadmap',
        icon: PaintBoardIcon,
        group: 'Links',
        keywords: ['figma', 'plans', 'next'],
        hint: 'figma.com',
        run: openExternally(social.roadmap),
    },
    {
        id: 'support',
        label: 'Support me',
        icon: Coffee01Icon,
        group: 'Links',
        keywords: ['donate', 'coffee', 'sponsor'],
        hint: 'buymeacoffee.com/lenysauzet',
        recommend: underway,
        run: openExternally(social.support),
    },
]
