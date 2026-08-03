import clsx from 'clsx'
import threadSvgMarkup from '../../assets/images/personalMessage/personal-message-thread.svg?raw'
import styles from './PersonalMessageThread.module.css'

type PersonalMessageThreadProps = {
  className?: string
}

function getPathDataFromSvg(markup: string, id: string) {
  const pathTag = markup.match(new RegExp(`<path\\b(?=[^>]*\\bid="${id}")[^>]*>`, 'm'))?.[0]
  const pathData = pathTag?.match(/\bd="([^"]+)"/)?.[1]

  return pathData?.replace(/\s+/g, ' ').trim() ?? ''
}

const desktopPathData = getPathDataFromSvg(threadSvgMarkup, 'personal-message-thread-desktop')
const mobilePathData = getPathDataFromSvg(threadSvgMarkup, 'personal-message-thread-mobile')

export function PersonalMessageThread({ className }: PersonalMessageThreadProps) {
  return (
    <div className={clsx(styles.threadLayer, className)} aria-hidden="true">
      <svg
        className={styles.desktopSvg}
        viewBox="0 0 1200 620"
        preserveAspectRatio="none"
        focusable="false"
      >
        <path d={desktopPathData} className={styles.threadPath} />
      </svg>

      <svg
        className={styles.mobileSvg}
        viewBox="0 0 390 700"
        preserveAspectRatio="none"
        focusable="false"
      >
        <path d={mobilePathData} className={styles.threadPath} />
      </svg>
    </div>
  )
}
