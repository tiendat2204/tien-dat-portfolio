import { TooltipProvider } from '@/components/ui/tooltip'
import { DATA, META_THEME_COLORS } from '@/data/resume'
import { cn } from '@/lib/utils'
import type { Metadata, Viewport } from 'next'
import './globals.css'
import { Footer } from '@/components/footer'
import { Providers } from '@/components/Providers'
import { Header } from '@/components/Header'
import { buildWebSiteJsonLd } from '@/lib/seo/jsonld'
import { SITE_INFO, UMAMI_WEBSITE_ID } from '@/data/config'
import { SEO_PROFILE } from '@/data/seo'
import Script from 'next/script'
import { CommandMenuLazy } from '@/components/command-menu-lazy'
import { SmoothScroll, UiEffects } from '@/components/ui-effects'
import { KeyboardShortcuts } from '@/components/keyboard-shortcuts'
import { Ground } from '@/components/ground'
import { HomePanel } from '@/components/home-panel'
import { PageFrame } from '@/components/page-frame'
import { TabBar } from '@/components/tab-bar'
import { getAllComponents, getAllPosts } from '@/data/blog'
import { getGitHubStars } from '@/data/github-stars'
import { Caveat, Doto, IBM_Plex_Mono as IbmPlexMono } from 'next/font/google'

// Only the home greeting uses Caveat (75 KB), so it is not preloaded on every page.
const caveat = Caveat({ subsets: ['latin'], variable: '--font-caveat', display: 'swap', preload: false })
// Self-hosted by next/font: no render-blocking request to fonts.googleapis.com. The latin-ext and
// Vietnamese faces stay in the CSS and load by unicode-range when a blog post needs them. The fallback is a monospace font:
// next/font's default fallback is Arial, whose proportional widths re-wrapped the About text when
// Plex swapped in (CLS ~0.04 on desktop).
const plexMono = IbmPlexMono({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-plex-mono',
  display: 'swap',
  adjustFontFallback: false,
  fallback: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
  // With a monospace fallback the swap no longer re-wraps text, so the five weights need not be preloaded.
  preload: false,
})
const doto = Doto({ subsets: ['latin'], variable: '--font-doto-face', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(SITE_INFO.url),
  title: {
    default: SEO_PROFILE.homeTitle,
    template: '%s – Tien Dat',
  },
  description: SEO_PROFILE.description,
  keywords: [...SEO_PROFILE.keywords],
  authors: [{ name: SEO_PROFILE.name, url: SITE_INFO.url }],
  creator: SEO_PROFILE.name,
  // Google Search Console checks this again from time to time: without it the site loses its verified owner.
  verification: { google: 'DN5dmxxj21uQZivztIY-2ByioPcBhu3zOI-AwjIibEE' },
  icons: {
    icon: [
      {
        url: '/favicon.ico',
        sizes: 'any',
      },
      {
        url: '/logo.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: {
      url: '/logo.svg',
      sizes: '180x180',
    },
  },
  openGraph: {
    siteName: SEO_PROFILE.name,
    locale: 'en_US',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  twitter: {
    card: 'summary_large_image',
  },
}
const SAME_AS_NAMES = ['GitHub', 'LinkedIn', 'Facebook']
function getWebSiteJsonLd () {
  return buildWebSiteJsonLd({
    siteUrl: SITE_INFO.url,
    name: SEO_PROFILE.name,
    alternateName: [...SEO_PROFILE.alternateNames],
    jobTitle: SEO_PROFILE.jobTitle,
    image: SEO_PROFILE.image,
    sameAs: Object.values(DATA.contact.social)
      .filter((social) => SAME_AS_NAMES.includes(social.name))
      .map((social) => social.url),
  })
}
const darkModeScript = String.raw`
  try {
    if (localStorage.theme === 'dark' || ((!('theme' in localStorage) || localStorage.theme === 'system') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.querySelector('meta[name="theme-color"]').setAttribute('content', '${META_THEME_COLORS.dark}')
    }
  } catch (_) {}

  try {
    if (/(Mac|iPhone|iPod|iPad)/i.test(navigator.platform)) {
      document.documentElement.classList.add('os-macos')
    }
  } catch (_) {}
`
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: META_THEME_COLORS.light,
}
export default async function RootLayout ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const stars = await getGitHubStars()

  return (
    <html lang='en' className={cn(caveat.variable, plexMono.variable, doto.variable)} suppressHydrationWarning>
      <head>
        <script
          type='text/javascript'
          dangerouslySetInnerHTML={{ __html: darkModeScript }}
        />
        {/*
          Thanks @tailwindcss. We inject the script via the `<Script/>` tag again,
          since we found the regular `<script>` tag to not execute when rendering a not-found page.
         */}
        <Script src={`data:text/javascript;base64,${btoa(darkModeScript)}`} />
        <script
          type='application/ld+json'
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(getWebSiteJsonLd()).replace(/</g, '\\u003c'),
          }}
        />
        {/* Umami's script sends events to gateway.umami.is; open that connection early. */}
        {UMAMI_WEBSITE_ID && <link rel='preconnect' href='https://gateway.umami.is' crossOrigin='anonymous' />}
      </head>

      <body
        className={cn(
          'min-h-screen bg-background font-ibm antialiased mt-2 md:mt-0 overflow-x-hidden px-4'
        )}
        suppressHydrationWarning
      >
        <Ground />
        <div id='hero' className='relative w-full overflow-x-clip'>

          <SmoothScroll />
          <TooltipProvider delayDuration={0}>

            <Providers>
              <Header stars={stars} />

              <PageFrame panel={<HomePanel />}>{children}</PageFrame>
              <Footer />
              <TabBar />
              <CommandMenuLazy
                posts={getAllPosts().map((p) => ({ slug: p.slug, title: p.metadata.title }))}
                components={getAllComponents().map((c) => ({ slug: c.slug, title: c.metadata.title }))}
              />
              <UiEffects />
              <KeyboardShortcuts />
            </Providers>
          </TooltipProvider>

        </div>
        {UMAMI_WEBSITE_ID && (
          <Script
            src='https://cloud.umami.is/script.js'
            data-website-id={UMAMI_WEBSITE_ID}
            data-domains={new URL(SITE_INFO.url).host}
            strategy='afterInteractive'
          />
        )}
      </body>
    </html>
  )
}
