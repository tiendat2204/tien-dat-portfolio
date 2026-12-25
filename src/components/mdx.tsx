import type { MDXRemoteProps } from 'next-mdx-remote/rsc'
import { MDXRemote } from 'next-mdx-remote/rsc'
import rehypeExternalLinks from 'rehype-external-links'
import type { LineElement } from 'rehype-pretty-code'
import rehypePrettyCode from 'rehype-pretty-code'
import rehypeSlug from 'rehype-slug'
import remarkGfm from 'remark-gfm'
import { visit } from 'unist-util-visit'

import { ComponentPreview } from '@/components/component-preview'
import { ComponentSource } from '@/components/component-source'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Code, Heading } from '@/components/ui/typography'
import { rehypeAddQueryParams } from '@/lib/rehype-add-query-params'
import { rehypeComponent } from '@/lib/rehype-component'
import { rehypeNpmCommand } from '@/lib/rehype-npm-command'
import { remarkCodeImport } from '@/lib/remark-code-import'
import { cn } from '@/lib/utils'
import type { NpmCommands } from '@/types/unist'

import { CodeBlockCommand } from './code-block-command'
import { CodeTabs } from './code-tabs'
import { CopyButton } from './copy-button'
import { getIconForLanguageExtension, Icons } from './icons'
import { UTM_PARAMS } from '@/data/config'
import { ImageZoom } from './zoomable-image'

const components: MDXRemoteProps['components'] = {
  // The page already renders the post title as its <h1>; a `# Title` in the MDX body becomes an h2 so a page has one h1.
  h1: (props: React.ComponentProps<'h1'>) => <Heading as='h2' {...(props as React.ComponentProps<'h2'>)} />,
  h2: (props: React.ComponentProps<'h2'>) => <Heading as='h2' {...props} />,
  h3: (props: React.ComponentProps<'h3'>) => <Heading as='h3' {...props} />,
  h4: (props: React.ComponentProps<'h4'>) => <Heading as='h4' {...props} />,
  h5: (props: React.ComponentProps<'h5'>) => <Heading as='h5' {...props} />,
  h6: (props: React.ComponentProps<'h6'>) => <Heading as='h6' {...props} />,
  table: Table,
  thead: TableHeader,
  tbody: TableBody,
  tr: TableRow,
  th: TableHead,
  td: TableCell,
  img: ({ src, alt, className, width, height, ...props }: React.ComponentProps<'img'>) => {
    // src and alt are already destructured, so the old <img {...props} /> fallback rendered an empty image.
    if (!src || typeof src !== 'string') return null

    return (
      <ImageZoom
        src={src}
        alt={alt || ''}
        className={cn(
          'rounded-xl border shadow-sm transition-all duration-200 hover:shadow-md',
          className
        )}
        width={typeof width === 'string' ? parseInt(width) || 800 : width || 800}
        height={typeof height === 'string' ? parseInt(height) || 600 : height || 600}
        sizes='(max-width: 768px) 100vw, 736px'
        {...props}
      />
    )
  },
  // Used as <Video> in MDX: a lowercase <video> there is raw JSX and skips this map.
  // width/height only set the aspect ratio, so the box is reserved before the poster arrives.
  // preload='none' keeps the file off the wire until the reader presses play.
  Video: ({ className, width, height, style, ...props }: React.ComponentProps<'video'>) => (
    <video
      preload='none'
      playsInline
      className={cn('mx-auto w-full max-w-sm rounded-xl border bg-muted object-cover', className)}
      style={{ aspectRatio: width && height ? `${width} / ${height}` : undefined, ...style }}
      {...props}
    />
  ),
  figure ({ className, ...props }: React.ComponentProps<'figure'>) {
    const hasPrettyCode = 'data-rehype-pretty-code-figure' in props

    return (
      <figure
        className={cn(hasPrettyCode && 'not-prose', className)}
        {...props}
      />
    )
  },
  figcaption: ({ children, ...props }: React.ComponentProps<'figcaption'>) => {
    const iconExtension =
        'data-language' in props && typeof props['data-language'] === 'string'
          ? getIconForLanguageExtension(props['data-language'])
          : null

    return (
      <figcaption {...props}>
        {iconExtension}
        {children}
      </figcaption>
    )
  },
  pre ({
    __withMeta__,
    __rawString__,
    __pnpm__,
    __yarn__,
    __npm__,
    __bun__,

    ...props
  }: React.ComponentProps<'pre'> & {
    __withMeta__?: boolean;
    __rawString__?: string;
  } & NpmCommands) {
    const isNpmCommand = __pnpm__ && __yarn__ && __npm__ && __bun__

    if (isNpmCommand) {
      return (
        <CodeBlockCommand
          __pnpm__={__pnpm__}
          __yarn__={__yarn__}
          __npm__={__npm__}
          __bun__={__bun__}
        />
      )
    }

    return (
      <>
        <pre {...props} />

        {__rawString__ && (
          <CopyButton
            className='absolute top-2 right-2'
            value={__rawString__}
          />
        )}
      </>
    )
  },
  code: Code,
  ComponentPreview,
  ComponentSource,
  CodeTabs,
  Steps: (props) => (
    <div
      className=' prose-h3:text-wrap'
      {...props}
    />
  ),
  Step: ({ className, ...props }: React.ComponentProps<'h3'>) => (
    <h3 className={cn('step', className)} {...props} />
  ),
  Tabs,
  // Same underlined tabs as ComponentPreview's Preview/Code.
  TabsList: ({ className, ...props }: React.ComponentProps<typeof TabsList>) => (
    <TabsList variant='line' className={cn('mb-2 font-ibm', className)} {...props} />
  ),
  TabsTrigger: ({ className, ...props }: React.ComponentProps<typeof TabsTrigger>) => (
    <TabsTrigger className={cn('px-2 text-sm', className)} {...props} />
  ),
  TabsContent,
  TabsTriggerShadcnCLI: () => (
    <TabsTrigger value='cli' className='px-2 text-sm'>
      <Icons.ShadcnUI className='fill-current' />
      shadcn CLI
    </TabsTrigger>
  ),
}

const options: MDXRemoteProps['options'] = {
  mdxOptions: {
    remarkPlugins: [remarkGfm, remarkCodeImport],
    rehypePlugins: [
      [
        rehypeExternalLinks,
        { target: '_blank', rel: 'nofollow noopener noreferrer' },
      ],
      rehypeSlug,
      rehypeComponent,
      () => (tree) => {
        visit(tree, (node) => {
          if (node?.type === 'element' && node?.tagName === 'pre') {
            const [codeEl] = node.children
            if (codeEl.tagName !== 'code') {
              return
            }

            node.__rawString__ = codeEl.children?.[0].value
          }
        })
      },
      [
        rehypePrettyCode,
        {
          theme: {
            dark: 'github-dark',
            light: 'github-light',
          },
          keepBackground: false,
          onVisitLine (node: LineElement) {
            // Prevent lines from collapsing in `display: grid` mode, and allow empty
            // lines to be copy/pasted
            if (node.children.length === 0) {
              node.children = [{ type: 'text', value: ' ' }]
            }
          },
        },
      ],
      () => (tree) => {
        visit(tree, (node) => {
          if (node?.type === 'element' && node?.tagName === 'figure') {
            if (!('data-rehype-pretty-code-figure' in node.properties)) {
              return
            }

            const preElement = node.children.at(-1)
            if (preElement.tagName !== 'pre') {
              return
            }

            preElement.properties['__withMeta__'] =
                node.children.at(0).tagName === 'figcaption'
            preElement.properties['__rawString__'] = node.__rawString__
          }
        })
      },
      rehypeNpmCommand,
      [rehypeAddQueryParams, UTM_PARAMS],
    ],
  },
}

export function MDX ({ code }: { code: string }) {
  return <MDXRemote source={code} components={components} options={options} />
}
