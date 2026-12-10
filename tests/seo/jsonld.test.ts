import assert from 'node:assert/strict'
import test from 'node:test'

import {
  buildBlogPostingJsonLd,
  buildBreadcrumbJsonLd,
  buildComponentJsonLd,
  buildProfilePageJsonLd,
  buildProjectsCollectionJsonLd,
  buildSoftwareApplicationJsonLd,
  buildWebSiteJsonLd,
} from '../../src/lib/seo/jsonld'

test('buildBlogPostingJsonLd uses absolute image URL when image is omitted', () => {
  const result = buildBlogPostingJsonLd({
    slug: 'hello-world',
    title: 'Hello World',
    description: 'My first blog post',
    publishedAt: '2024-06-01',
    siteUrl: 'https://tiendatdev.me',
  })

  assert.equal(result.image, 'https://tiendatdev.me/og/simple/?title=Hello%20World')
})

test('buildBlogPostingJsonLd normalizes trailing slash in site URL', () => {
  const result = buildBlogPostingJsonLd({
    slug: 'hello-world',
    title: 'Hello World',
    description: 'My first blog post',
    publishedAt: '2024-06-01',
    siteUrl: 'https://tiendatdev.me/',
  })

  assert.equal(result.image, 'https://tiendatdev.me/og/simple/?title=Hello%20World')
})

test('buildBlogPostingJsonLd keeps explicit absolute image input', () => {
  const result = buildBlogPostingJsonLd({
    slug: 'hello-world',
    title: 'Hello World',
    description: 'My first blog post',
    image: 'https://cdn.tiendatdev.me/hello-world.webp',
    publishedAt: '2024-06-01',
    siteUrl: 'https://tiendatdev.me',
  })

  assert.equal(result.image, 'https://cdn.tiendatdev.me/hello-world.webp')
})

test('buildBlogPostingJsonLd converts explicit image path to absolute URL', () => {
  const result = buildBlogPostingJsonLd({
    slug: 'hello-world',
    title: 'Hello World',
    description: 'My first blog post',
    image: '/images/hello-world.webp',
    publishedAt: '2024-06-01',
    siteUrl: 'https://tiendatdev.me',
  })

  assert.equal(result.image, 'https://tiendatdev.me/images/hello-world.webp')
})

test('buildBlogPostingJsonLd builds schema.org BlogPosting payload', () => {
  const result = buildBlogPostingJsonLd({
    slug: 'hello-world',
    title: 'Hello World',
    description: 'My first blog post',
    publishedAt: '2024-06-01',
    siteUrl: 'https://tiendatdev.me/',
  })

  assert.equal(result['@context'], 'https://schema.org')
  assert.equal(result['@type'], 'BlogPosting')
  assert.equal(result.headline, 'Hello World')
  assert.equal(result.description, 'My first blog post')
  assert.equal(result.image, 'https://tiendatdev.me/og/simple/?title=Hello%20World')
  assert.equal(result.url, 'https://tiendatdev.me/blog/hello-world/')
  assert.equal(result.datePublished, '2024-06-01T00:00:00.000Z')
  assert.equal(result.dateModified, '2024-06-01T00:00:00.000Z')
  assert.deepEqual(result.author, { '@id': 'https://tiendatdev.me/#person' })
})

test('buildBlogPostingJsonLd does not throw on invalid publishedAt input', () => {
  let result: ReturnType<typeof buildBlogPostingJsonLd> | undefined

  assert.doesNotThrow(() => {
    result = buildBlogPostingJsonLd({
      slug: 'hello-world',
      title: 'Hello World',
      description: 'My first blog post',
      publishedAt: 'not-a-date',
      siteUrl: 'https://tiendatdev.me',
    })
  })

  assert.equal(result?.datePublished, undefined)
  assert.equal(result?.dateModified, undefined)
})

test('buildBlogPostingJsonLd falls back to safe URLs when siteUrl is malformed', () => {
  let result: ReturnType<typeof buildBlogPostingJsonLd> | undefined

  assert.doesNotThrow(() => {
    result = buildBlogPostingJsonLd({
      slug: 'hello-world',
      title: 'Hello World',
      description: 'My first blog post',
      image: '/images/hello-world.webp',
      publishedAt: '2024-06-01',
      siteUrl: 'not-a-valid-url',
    })
  })

  assert.equal(result?.image, 'https://example.com/images/hello-world.webp')
  assert.equal(result?.url, 'https://example.com/blog/hello-world/')
})

const validInput = {
  slug: 'hello-world',
  title: 'Hello World',
  description: 'My first blog post',
  publishedAt: '2024-06-01',
  siteUrl: 'https://tiendatdev.me',
}

test('buildBlogPostingJsonLd links to blog and person', () => {
  const r = buildBlogPostingJsonLd({ ...validInput })
  assert.equal(r['@id'], 'https://tiendatdev.me/blog/hello-world/')
  assert.equal(r.mainEntityOfPage, 'https://tiendatdev.me/blog/hello-world/')
  assert.equal((r.isPartOf as any)['@id'], 'https://tiendatdev.me/blog/')
})

test('buildWebSiteJsonLd embeds person with sameAs and absolute image', () => {
  const r = buildWebSiteJsonLd({ siteUrl: 'https://tiendat.work/', name: 'Tien Dat', alternateName: ['Triệu Tiến Đạt'], jobTitle: 'Fullstack Developer', image: '/me.jpg', sameAs: ['https://github.com/tiendat2204'] })
  assert.equal(r['@id'], 'https://tiendat.work/#website')
  assert.equal((r.author as any)['@id'], 'https://tiendat.work/#person')
  assert.equal((r.author as any).image, 'https://tiendat.work/me.jpg')
  assert.deepEqual((r.author as any).sameAs, ['https://github.com/tiendat2204'])
})

test('buildProfilePageJsonLd references person', () => {
  const r = buildProfilePageJsonLd({ siteUrl: 'https://tiendat.work', dateCreated: '2024-06-01', dateModified: '2026-10-21' })
  assert.deepEqual(r.mainEntity, { '@id': 'https://tiendat.work/#person' })
})

test('buildBreadcrumbJsonLd numbers items from 1 with canonical urls', () => {
  const r = buildBreadcrumbJsonLd('https://tiendat.work', [{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }])
  assert.equal((r.itemListElement as any)[1].position, 2)
  assert.equal((r.itemListElement as any)[1].item, 'https://tiendat.work/blog/')
})

test('buildComponentJsonLd describes a SoftwareSourceCode page under /components', () => {
  const r = buildComponentJsonLd({
    slug: 'sticker-animation',
    title: 'Sticker Animation',
    description: 'Animated stickers',
    image: '/blog/sticker-animation.png',
    publishedAt: '2024-12-06',
    siteUrl: 'https://tiendat.work/',
  })
  assert.equal(r['@type'], 'SoftwareSourceCode')
  assert.equal(r['@id'], 'https://tiendat.work/components/sticker-animation/')
  assert.equal(r.url, 'https://tiendat.work/components/sticker-animation/')
  assert.equal(r.image, 'https://tiendat.work/blog/sticker-animation.png')
  assert.equal(r.datePublished, '2024-12-06T00:00:00.000Z')
  assert.deepEqual(r.author, { '@id': 'https://tiendat.work/#person' })
  assert.equal(r.programmingLanguage, 'TypeScript')
})

test('buildProjectsCollectionJsonLd lists each project with its section anchor', () => {
  const result = buildProjectsCollectionJsonLd('https://tiendat.work', [
    { id: 'agrita', title: 'AgriTA', description: 'Agricultural SaaS' },
    { id: 'eoffice', title: 'E-Office', description: 'Approval workflow' },
  ])
  const items = (result.mainEntity as unknown as { itemListElement: { position: number; url: string }[] }).itemListElement

  assert.equal(result['@type'], 'CollectionPage')
  assert.deepEqual(items.map(item => item.position), [1, 2])
  assert.match(items[0].url, /\/projects\/?#agrita$/)
})

test('buildSoftwareApplicationJsonLd builds a free DeveloperApplication at the canonical page URL', () => {
  const result = buildSoftwareApplicationJsonLd({
    siteUrl: 'https://tiendat.work/',
    path: '/22nd',
    name: '22nd',
    description: 'Native workspace for coding agents',
    version: '0.1.0',
    datePublished: '2026-12-04',
    operatingSystem: 'macOS 13+, Windows 10 1809+',
    downloadUrl: 'https://github.com/tiendat2204/22nd/releases',
    license: 'MIT',
    sourceUrl: 'https://github.com/tiendat2204/22nd',
  })

  assert.equal(result['@type'], 'SoftwareApplication')
  assert.equal(result.url, 'https://tiendat.work/22nd/')
  assert.equal(result.softwareVersion, '0.1.0')
  assert.equal(result.datePublished, '2026-12-04T00:00:00.000Z')
  assert.deepEqual(result.offers, { '@type': 'Offer', price: '0', priceCurrency: 'USD' })
})

test('buildSoftwareApplicationJsonLd takes another application category', () => {
  const result = buildSoftwareApplicationJsonLd({
    siteUrl: 'https://tiendat.work/',
    path: '/22nd-dynamic',
    name: '22nd Dynamic',
    description: 'A native Dynamic Island for macOS and Windows',
    version: '0.2.0',
    datePublished: '2026-12-10',
    operatingSystem: 'macOS 14+, Windows 11',
    downloadUrl: 'https://github.com/tiendat2204/22nd-dynamic/releases',
    license: 'GPL-3.0',
    sourceUrl: 'https://github.com/tiendat2204/22nd-dynamic',
    applicationCategory: 'UtilitiesApplication',
  })

  assert.equal(result.url, 'https://tiendat.work/22nd-dynamic/')
  assert.equal(result.applicationCategory, 'UtilitiesApplication')
})
