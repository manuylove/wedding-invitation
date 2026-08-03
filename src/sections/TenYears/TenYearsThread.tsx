import clsx from 'clsx'
import threadSvgMarkup from '../../assets/images/tenYears/ten-years-thread.svg?raw'
import styles from './TenYearsThread.module.css'

type TenYearsThreadProps = {
  className?: string
}

function getPathDataFromSvg(markup: string, id: string) {
  const pathTag = markup.match(new RegExp(`<path\\b(?=[^>]*\\bid="${id}")[^>]*>`, 'm'))?.[0]
  const pathData = pathTag?.match(/\bd="([^"]+)"/)?.[1]

  return pathData?.replace(/\s+/g, ' ').trim() ?? ''
}

const desktopPathData = getPathDataFromSvg(threadSvgMarkup, 'ten-years-thread-desktop')
const mobilePathData = getPathDataFromSvg(threadSvgMarkup, 'ten-years-thread-mobile')

export function TenYearsThread({ className }: TenYearsThreadProps) {
  return (
    <div className={clsx(styles.threadLayer, className)} aria-hidden="true">
      <svg
        className={styles.desktopSvg}
        viewBox="0 0 1200 760"
        preserveAspectRatio="none"
        focusable="false"
      >
        <path
          d={desktopPathData}
          className={styles.threadPath}
        />
      </svg>

      <svg
        className={styles.mobileSvg}
        viewBox="0 0 390 860"
        preserveAspectRatio="none"
        focusable="false"
      >
        <path
          d={mobilePathData}
          className={styles.threadPath}
        />
      </svg>
    </div>
  )
}
