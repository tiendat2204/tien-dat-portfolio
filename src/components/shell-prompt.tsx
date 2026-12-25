import type { CSSProperties, ReactNode } from 'react'

type ShellPromptProps = {
  command: string
  dir?: string
  // The command's output: shown once the command has been typed and "run".
  children?: ReactNode
  // Milliseconds per typed character.
  speed?: number
  className?: string
}

// A zsh prompt in the oh-my-zsh "robbyrussell" look (green arrow, cyan directory) that types its command, then
// prints the output below it and leaves a fresh prompt with a blinking block cursor.
//
// The typing is pure CSS (globals.css, .shell-*), so it starts at first paint instead of after hydration. The output
// is usually the page's largest text block, so waiting for JS used to push LCP past 7s on a slow phone. With reduced
// motion the finished state is what a reader gets.
export function ShellPrompt ({ command, dir = '~', children, speed = 25, className }: ShellPromptProps) {
  const style = {
    '--shell-n': command.length,
    '--shell-type': `${command.length * speed}ms`,
  } as CSSProperties

  const prompt = (
    <>
      <span className='text-emerald-600 dark:text-emerald-400'>➜</span>
      <span className='ml-2 text-cyan-600 dark:text-cyan-400'>{dir}</span>
    </>
  )
  const cursor = 'ml-px inline-block h-[1.05em] w-[0.55em] translate-y-[0.15em] bg-foreground motion-safe:animate-pulse'

  return (
    <div className={`font-ibm ${className ?? ''}`} style={style}>
      <p data-jsx={`<ShellPrompt command="${command}">`} className='whitespace-nowrap text-xs sm:text-sm'>
        {prompt}
        <span className='shell-typed ml-2'>{command}</span>
        {/* Hidden once the command is typed, so one pulse is enough. */}
        <span aria-hidden='true' className='shell-typing-cursor'><span className={`${cursor} [animation-iteration-count:1]!`} /></span>
      </p>
      <div className='shell-output'>
        {children}
        <p data-jsx='</ShellPrompt>' className='whitespace-nowrap text-xs sm:text-sm'>
          {prompt}
          <span aria-hidden='true'><span className={cursor} /></span>
        </p>
      </div>
    </div>
  )
}
