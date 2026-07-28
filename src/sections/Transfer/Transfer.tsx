import type { WeddingContent } from '../../content'
import busIcon from '../../assets/images/transfer/bus_32px.svg'
import cityIcon from '../../assets/images/transfer/city_32px.svg'
import treesIcon from '../../assets/images/transfer/trees_32px.svg'
import { Container, PaperSection } from '../../shared/layout'
import { HandwrittenNote } from '../../shared/ui'
import styles from './Transfer.module.css'

type TransferProps = {
  content: WeddingContent['transfer']
}

export function Transfer({ content }: TransferProps) {
  const routePoints = [
    {
      id: 'from',
      icon: cityIcon,
      label: content.route.from,
    },
    {
      id: 'via',
      icon: treesIcon,
      label: content.route.via,
      isAccent: true,
    },
    {
      id: 'to',
      icon: cityIcon,
      label: content.route.to,
    },
  ]

  return (
    <PaperSection className={styles.section} size="info" tone="cotton">
      <Container>
        <div className={styles.layout}>
          <div className={styles.header}>
            <h2 className={styles.title}>{content.title}</h2>

            <div className={styles.primaryDescription}>
              <p className={styles.details}>{content.description.details}</p>
              <p className={styles.noteText}>{content.description.note}</p>
            </div>
          </div>

          <div className={styles.routeVisual}>
            <div aria-hidden="true" className={styles.placesRow}>
              {routePoints.map((point) => (
                <div className={styles.place} key={`${point.id}-icon`}>
                  <div className={styles.placeIconSlot}>
                    <img
                      alt=""
                      aria-hidden="true"
                      className={styles.placeIcon}
                      src={point.icon}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div aria-hidden="true" className={styles.routeTrack}>
              <svg
                className={styles.routeLine}
                preserveAspectRatio="none"
                viewBox="0 0 1000 120"
              >
                <path
                  className={styles.desktopPath}
                  d="M 0 60 C 96 42, 170 78, 250 60 S 410 42, 500 60 S 670 78, 750 60 S 904 42, 1000 60"
                />
                <path
                  className={styles.mobilePath}
                  d="M 0 60 C 96 48, 164 72, 250 60 S 412 48, 500 60 S 664 72, 750 60 S 904 48, 1000 60"
                />
              </svg>

              <span className={`${styles.marker} ${styles.markerFrom}`} />
              <span className={`${styles.marker} ${styles.markerVia}`} />
              <span className={`${styles.marker} ${styles.markerTo}`} />
              <span className={`${styles.busPosition} ${styles.busOutbound}`}>
                <img alt="" className={styles.busIcon} src={busIcon} />
              </span>
              <span className={`${styles.busPosition} ${styles.busReturn}`}>
                <img
                  alt=""
                  className={`${styles.busIcon} ${styles.busReturnIcon}`}
                  src={busIcon}
                />
              </span>
            </div>

            <ol className={styles.labelsRow}>
              {routePoints.map((point) => (
                <li className={styles.labelItem} key={`${point.id}-label`}>
                  <span className={point.isAccent ? styles.accentLabel : styles.routeLabel}>
                    {point.label}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className={styles.afterRoute}>
            <HandwrittenNote className={styles.handwritten} rotation="positive" size="default">
              {content.handwritten}
            </HandwrittenNote>
          </div>
        </div>
      </Container>
    </PaperSection>
  )
}
