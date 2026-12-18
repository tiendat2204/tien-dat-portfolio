'use client'

import { useMemo, useState } from 'react'
import {
  BracesIcon,
  ChevronsDownUpIcon,
  ChevronsUpDownIcon,
  ContainerIcon,
  FileCode2Icon,
  FileIcon,
  FileTextIcon,
  FlaskConicalIcon,
  FolderIcon,
  FolderOpenIcon,
  KeyRoundIcon,
  PaletteIcon,
  SettingsIcon,
  WorkflowIcon,
} from 'lucide-react'

import { File, Folder, Tree } from '@/components/magicui/file-tree'
import { parseFileOutline, type FileNode } from '@/data/starters'

// One icon and colour per kind of file, so the tree reads at a glance.
function fileIcon (name: string) {
  const base = name.split('/').pop() ?? name
  const cls = 'size-4 shrink-0'
  if (/\.(test|spec)\.tsx?$/.test(base)) return <FlaskConicalIcon className={`${cls} text-lime-600 dark:text-lime-400`} />
  if (base.startsWith('.env')) return <KeyRoundIcon className={`${cls} text-amber-600 dark:text-amber-400`} />
  if (base === 'Dockerfile' || base.startsWith('docker-compose') || base === 'nginx.conf') return <ContainerIcon className={`${cls} text-sky-600 dark:text-sky-400`} />
  if (/\.ya?ml$/.test(base)) return <WorkflowIcon className={`${cls} text-rose-600 dark:text-rose-400`} />
  if (/\.json$/.test(base)) return <BracesIcon className={`${cls} text-yellow-600 dark:text-yellow-400`} />
  if (/\.css$/.test(base)) return <PaletteIcon className={`${cls} text-pink-600 dark:text-pink-400`} />
  if (/\.config\.|\.mjs$/.test(base)) return <SettingsIcon className={`${cls} text-violet-600 dark:text-violet-400`} />
  if (/\.tsx?$/.test(base)) return <FileCode2Icon className={`${cls} text-blue-600 dark:text-blue-400`} />
  if (/\.md$/.test(base)) return <FileTextIcon className={`${cls} text-muted-foreground`} />
  return <FileIcon className={`${cls} text-muted-foreground`} />
}

function Label ({ name, note }: { name: string; note?: string }) {
  return (
    <span className='flex min-w-0 items-baseline gap-2 text-left'>
      <span className='shrink-0'>{name}</span>
      {note && <span className='truncate text-xs text-muted-foreground'>{note}</span>}
    </span>
  )
}

function renderNodes (nodes: FileNode[]) {
  return nodes.map((node) => node.folder
    ? (
      <Folder key={node.id} value={node.id} element={<Label name={`${node.name}/`} note={node.note} />}>
        {renderNodes(node.children)}
      </Folder>
      )
    : (
      <File key={node.id} value={node.id} fileIcon={fileIcon(node.name)} className='max-w-full'>
        <Label name={node.name} note={node.note} />
      </File>
      ))
}

function folderIds (nodes: FileNode[]): string[] {
  return nodes.flatMap((n) => (n.folder ? [n.id, ...folderIds(n.children)] : []))
}

export function StarterTree ({ files }: { files: string }) {
  const nodes = useMemo(() => parseFileOutline(files), [files])
  const [expandAll, setExpandAll] = useState(false)
  // Collapsed view opens the top-level folders and src/ one level down.
  const expanded = expandAll
    ? folderIds(nodes)
    : nodes.filter((n) => n.folder && n.id === 'src').map((n) => n.id)

  return (
    <div className='relative px-2 py-3 text-sm'>
      <button
        type='button'
        onClick={() => setExpandAll((v) => !v)}
        className='absolute right-3 top-2 z-10 inline-flex items-center gap-1 border bg-background px-2 py-0.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground'
      >
        {expandAll ? <ChevronsDownUpIcon className='size-3' /> : <ChevronsUpDownIcon className='size-3' />}
        {expandAll ? 'collapse' : 'expand all'}
      </button>
      {/* key remounts the tree so the expanded set resets when toggled. */}
      <Tree
        key={String(expandAll)}
        initialExpandedItems={expanded}
        sort='none'
        openIcon={<FolderOpenIcon className='size-4 shrink-0 text-amber-500' />}
        closeIcon={<FolderIcon className='size-4 shrink-0 text-amber-500' />}
        aria-label='Project structure'
      >
        {renderNodes(nodes)}
      </Tree>
    </div>
  )
}
