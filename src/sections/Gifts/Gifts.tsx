import envelopeImage from '../../assets/images/gifts/gifts-envelope.webp'
import type { WeddingContent } from '../../content'
import { Container, PaperSection } from '../../shared/layout'
import { HandwrittenNote } from '../../shared/ui'
import styles from './Gifts.module.css'

type GiftsProps = {
  content: WeddingContent['gifts']
}

export function Gifts({ content }: GiftsProps) {
  return (
    <PaperSection className={styles.section} size="info" tone="linen">
      <Container>
        <div className={styles.content}>
          <div className={styles.copy}>
            <h2 className={styles.title}>{content.title}</h2>
            <p className={styles.description}>{content.description}</p>

            <HandwrittenNote className={styles.handwritten} size="default">
              {content.handwritten}
            </HandwrittenNote>
          </div>

          <div className={styles.visual}>
            <img
              alt=""
              aria-hidden="true"
              className={styles.envelope}
              decoding="async"
              height="1078"
              loading="lazy"
              src={envelopeImage}
              width="940"
            />
          </div>
        </div>
      </Container>
    </PaperSection>
  )
}
