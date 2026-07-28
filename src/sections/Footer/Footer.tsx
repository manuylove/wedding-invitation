import type { WeddingContent } from '../../content'
import { Container } from '../../shared/layout'
import styles from './Footer.module.css'

type FooterProps = {
  content: WeddingContent['footer']
}

type MetaGroupProps = {
  label: string
  value: string
}

function getDateTime(date: string) {
  const [day, month, year] = date.split('.')

  if (!day || !month || !year) {
    return undefined
  }

  return `${year}-${month}-${day}`
}

function MetaGroup({ label, value }: MetaGroupProps) {
  return (
    <div className={styles.metaGroup}>
      <span className={styles.label}>{label}</span>
      <span className={styles.value}>{value}</span>
    </div>
  )
}

export function Footer({ content }: FooterProps) {
  return (
    <footer className={styles.footer}>
      <Container>
        <div className={styles.footerGrid}>
          <div className={styles.identity}>
            <p className={styles.couple}>{content.couple}</p>
            <time className={styles.identityMeta} dateTime={getDateTime(content.date)}>
              {content.date}
            </time>
            <p className={styles.identityMeta}>{content.city}</p>
          </div>

          <MetaGroup label={content.project.label} value={content.project.value} />
          <MetaGroup label={content.status.label} value={content.status.value} />
          <MetaGroup label={content.version.label} value={content.version.value} />

          <div className={styles.madeBy}>
            <span className={styles.label}>{content.madeBy.label}</span>
            <div className={styles.roles}>
              <span>{content.madeBy.firstRole}</span>
              <span aria-hidden="true" className={styles.connector}>
                {content.madeBy.connector}
              </span>
              <span>{content.madeBy.secondRole}</span>
            </div>
          </div>
        </div>
      </Container>
    </footer>
  )
}
