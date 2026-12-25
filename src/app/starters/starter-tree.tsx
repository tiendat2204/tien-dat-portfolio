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

// One icon per kind of file, all in the muted tone, so the shape tells them apart without extra colour.
function fileIcon (name: string) {
  const base = name.split('/').pop() ?? name
  const cls = 'size-4 shrink-0'
  if (/\.(test|spec)\.tsx?$/.test(base)) return <FlaskConicalIcon className={`${cls} text-muted-foreground`} />
  if (base.startsWith('.env')) return <KeyRoundIcon className={`${cls} text-muted-foreground`} />
  if (base === 'Dockerfile' || base.startsWith('docker-compose') || base === 'nginx.conf') return <ContainerIcon className={`${cls} text-muted-foreground`} />
  if (/\.ya?ml$/.test(base)) return <WorkflowIcon className={`${cls} text-muted-foreground`} />
  if (/\.json$/.test(base)) return <BracesIcon className={`${cls} text-muted-foreground`} />
  if (/\.css$/.test(base)) return <PaletteIcon className={`${cls} text-muted-foreground`} />
  if (/\.config\.|\.mjs$/.test(base)) return <SettingsIcon className={`${cls} text-muted-foreground`} />
  if (/\.tsx?$/.test(base)) return <FileCode2Icon className={`${cls} text-muted-foreground`} />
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
      <Folder key={node.id} value={node.id} className='min-h-6' element={<Label name={`${node.name}/`} note={node.note} />}>
        {renderNodes(node.children)}
      </Folder>
      )
    : (
      <File key={node.id} value={node.id} fileIcon={fileIcon(node.name)} className='min-h-6 max-w-full'>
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
        className='absolute right-3 top-2 z-10 inline-flex items-center gap-1 min-h-6 rounded-full border bg-background px-2.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground'
      >
        {expandAll ? <ChevronsDownUpIcon className='size-3' /> : <ChevronsUpDownIcon className='size-3' />}
        {expandAll ? 'collapse' : 'expand all'}
      </button>
      {/* key remounts the tree so the expanded set resets when toggled. */}
      <Tree
        key={String(expandAll)}
        initialExpandedItems={expanded}
        sort='none'
        openIcon={<FolderOpenIcon className='size-4 shrink-0 text-muted-foreground' />}
        closeIcon={<FolderIcon className='size-4 shrink-0 text-muted-foreground' />}
        aria-label='Project structure'
      >
        {renderNodes(nodes)}
      </Tree>
    </div>
  )
}
