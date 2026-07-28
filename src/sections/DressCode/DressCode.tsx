import type { CSSProperties } from 'react'
import type { WeddingContent } from '../../content'
import { Container, PaperSection } from '../../shared/layout'
import { HandwrittenNote } from '../../shared/ui'
import styles from './DressCode.module.css'

type DressCodeProps = {
  content: WeddingContent['dressCode']
}

const paletteColors = {
  Молочный: {
    value: '#e9dec8',
    edge: 'rgb(111 105 99 / 24%)',
  },
  Бежевый: {
    value: '#c9ad87',
    edge: 'rgb(111 105 99 / 18%)',
  },
  Оливковый: {
    value: '#7d8061',
    edge: 'rgb(41 39 37 / 18%)',
  },
  Голубой: {
    value: '#8fa8b2',
    edge: 'rgb(41 39 37 / 16%)',
  },
  Графитовый: {
    value: '#484949',
    edge: 'rgb(41 39 37 / 18%)',
  },
  Шоколадный: {
    value: '#5f4333',
    edge: 'rgb(41 39 37 / 18%)',
  },
  Бордовый: {
    value: '#66232b',
    edge: 'rgb(41 39 37 / 16%)',
  },
} as const

type PaletteName = keyof typeof paletteColors

function getPaletteColor(name: string) {
  if (name in paletteColors) {
    return paletteColors[name as PaletteName]
  }

  return {
    value: 'var(--color-linen)',
    edge: 'var(--color-border)',
  }
}

export function DressCode({ content }: DressCodeProps) {
  return (
    <PaperSection className={styles.section} size="info" tone="paper">
      <Container>
        <div className={styles.layout}>
          <header className={styles.header}>
            <h2 className={styles.title}>{content.title}</h2>
            <p className={styles.description}>{content.description}</p>
            <div className={styles.noteWrapper}>
              <HandwrittenNote className={styles.note} rotation="none" size="small">
                {content.note}
              </HandwrittenNote>
            </div>
          </header>

          <ul className={styles.palette}>
            {content.palette.map((name) => {
              const color = getPaletteColor(name)
              const style = {
                '--swatch-color': color.value,
                '--swatch-edge': color.edge,
              } as CSSProperties

              return (
                <li className={styles.paletteItem} key={name} style={style}>
                  <span aria-hidden="true" className={styles.swatch} />
                  <span className={styles.paletteName}>{name}</span>
                </li>
              )
            })}
          </ul>
        </div>
      </Container>
    </PaperSection>
  )
}
