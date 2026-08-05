import { useEffect, useMemo, useState } from 'react'
import { useSubmit } from '@formspree/react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm as useReactHookForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import heartIconMarkup from '../../assets/graphics/heart-thread-outline.svg?raw'
import catImage from '../../assets/images/rsvp/cat-480.webp'
import type { WeddingContent } from '../../content'
import type { Guest, Invitation } from '../../invitations/model'
import { Container, PaperSection } from '../../shared/layout'
import { Button, HandwrittenNote } from '../../shared/ui'
import styles from './RSVP.module.css'

const FORMSPREE_FORM_ID = 'xeeynzdg'
const FORMSPREE_ORIGIN = 'https://formspree.io'
const NO_ALCOHOL_OPTION = 'Без алкоголя'

type RsvpProps = {
  content: WeddingContent['rsvp']
  successContent: WeddingContent['success']
  invitation: Invitation | null
}

type TransferValue = 'required' | 'notRequired'
type ResponseType = 'attending' | 'declined'

type RsvpFormValues = {
  guests: Array<{
    id: string
    attending: boolean | null
    alcohol: string[]
  }>
  transfer: TransferValue | null
  dietaryRestrictions: string
  additionalInfo: string
}

type PayloadArgs = {
  values: RsvpFormValues
  invitation: Invitation
  transferOptions: WeddingContent['rsvp']['transferOptions']
}

function createDefaultValues(invitation: Invitation): RsvpFormValues {
  const isSingleGuestInvitation = invitation.guests.length === 1

  return {
    guests: invitation.guests.map((guest, index) => ({
      id: guest.id,
      attending: isSingleGuestInvitation && index === 0 ? null : false,
      alcohol: [],
    })),
    transfer: null,
    dietaryRestrictions: '',
    additionalInfo: '',
  }
}

function getInvitationName(invitation: Invitation) {
  return invitation.guests.map((guest) => guest.firstName).join(', ')
}

function getResponseType(values: RsvpFormValues): ResponseType {
  return values.guests.some((guest) => guest.attending === true) ? 'attending' : 'declined'
}

function createRsvpSchema(
  invitation: Invitation,
  alcoholOptions: string[],
  singleAttendanceError: string,
) {
  const guestIds = new Set(invitation.guests.map((guest) => guest.id))
  const adultGuestIds = new Set(
    invitation.guests.filter((guest) => guest.isAdult).map((guest) => guest.id),
  )
  const isSingleGuestInvitation = invitation.guests.length === 1

  return z
    .object({
      guests: z.array(
        z.object({
          id: z.string(),
          attending: z.boolean().nullable(),
          alcohol: z.array(z.enum(alcoholOptions as [string, ...string[]])),
        }),
      ),
      transfer: z.enum(['required', 'notRequired']).nullable(),
      dietaryRestrictions: z.string(),
      additionalInfo: z.string(),
    })
    .superRefine((values, context) => {
      const submittedGuestIds = values.guests.map((guest) => guest.id)
      const hasUnknownGuest = submittedGuestIds.some((id) => !guestIds.has(id))
      const hasMissingGuest = invitation.guests.some(
        (guest) => !submittedGuestIds.includes(guest.id),
      )

      if (hasUnknownGuest || hasMissingGuest || submittedGuestIds.length !== guestIds.size) {
        context.addIssue({
          code: 'custom',
          message: 'Некорректный состав гостей.',
          path: ['guests'],
        })
      }

      if (isSingleGuestInvitation && values.guests[0]?.attending === null) {
        context.addIssue({
          code: 'custom',
          message: singleAttendanceError,
          path: ['guests', 0, 'attending'],
        })
      }

      const hasAttendingGuest = values.guests.some((guest) => guest.attending === true)

      if (hasAttendingGuest && values.transfer === null) {
        context.addIssue({
          code: 'custom',
          message: 'Выберите вариант трансфера.',
          path: ['transfer'],
        })
      }

      if (!hasAttendingGuest && values.transfer !== null) {
        context.addIssue({
          code: 'custom',
          message: 'Трансфер доступен только для присутствующих гостей.',
          path: ['transfer'],
        })
      }

      values.guests.forEach((guest, index) => {
        const isAdult = adultGuestIds.has(guest.id)

        if ((!guest.attending || !isAdult) && guest.alcohol.length > 0) {
          context.addIssue({
            code: 'custom',
            message: 'Алкогольные предпочтения доступны только выбранным взрослым гостям.',
            path: ['guests', index, 'alcohol'],
          })
        }

        if (guest.alcohol.includes(NO_ALCOHOL_OPTION) && guest.alcohol.length > 1) {
          context.addIssue({
            code: 'custom',
            message: 'Вариант «Без алкоголя» нельзя сочетать с другими напитками.',
            path: ['guests', index, 'alcohol'],
          })
        }
      })
    })
}

function createFormspreePayload({ values, invitation, transferOptions }: PayloadArgs) {
  const responseType = getResponseType(values)
  const invitationName = getInvitationName(invitation)
  const guestById = new Map(invitation.guests.map((guest) => [guest.id, guest]))
  const attendingGuests = values.guests
    .filter((guest) => guest.attending === true)
    .map((guest) => guestById.get(guest.id))
    .filter((guest): guest is Guest => Boolean(guest))
  const alcoholLines = values.guests
    .filter((guest) => guest.attending === true && guest.alcohol.length > 0)
    .map((guest) => {
      const guestName = guestById.get(guest.id)?.firstName ?? guest.id

      return `${guestName} — ${guest.alcohol.join(', ')}`
    })

  const formData = new FormData()
  formData.set(
    '_subject',
    `RSVP: ${invitationName} — ${responseType === 'attending' ? 'будут' : 'не смогут'}`,
  )
  formData.set('_source', 'wedding-invitation')
  formData.set('_invite', invitation.slug)
  formData.set('invitation', invitationName)
  formData.set(
    'attendance',
    attendingGuests.length > 0
      ? attendingGuests.map((guest) => guest.firstName).join(', ')
      : 'Никто',
  )
  formData.set('transfer', values.transfer ? transferOptions[values.transfer] : '—')
  formData.set('alcohol', alcoholLines.length > 0 ? alcoholLines.join('\n') : '—')
  formData.set('dietaryRestrictions', values.dietaryRestrictions.trim() || '—')
  formData.set('additionalInfo', values.additionalInfo.trim() || '—')
  formData.set('responseType', responseType)

  return formData
}

export function RSVP({ content, successContent, invitation }: RsvpProps) {
  const submitFormspree = useSubmit(FORMSPREE_FORM_ID, {
    origin: FORMSPREE_ORIGIN,
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [hasSubmitError, setHasSubmitError] = useState(false)
  const [hasSucceeded, setHasSucceeded] = useState(false)
  const [submittedResponseType, setSubmittedResponseType] = useState<ResponseType | null>(null)
  const schema = useMemo(
    () =>
      invitation
        ? createRsvpSchema(invitation, content.alcoholOptions, content.singleAttendanceError)
        : null,
    [content.alcoholOptions, content.singleAttendanceError, invitation],
  )
  const defaultValues = useMemo(
    () => (invitation ? createDefaultValues(invitation) : undefined),
    [invitation],
  )
  const form = useReactHookForm<RsvpFormValues>({
    resolver: schema ? zodResolver(schema) : undefined,
    defaultValues,
    mode: 'onSubmit',
  })
  const watchedGuests = useWatch({
    control: form.control,
    name: 'guests',
  })
  const isSingleGuestInvitation = invitation?.guests.length === 1
  const hasAttendingGuest = watchedGuests?.some((guest) => guest.attending === true) ?? false
  const attendingAdultGuests = useMemo(() => {
    if (!invitation || !watchedGuests) {
      return []
    }

    return invitation.guests
      .map((guest, formIndex) => ({
        guest,
        formGuest: watchedGuests[formIndex],
        formIndex,
      }))
      .filter(({ guest, formGuest }) => guest.isAdult && formGuest?.attending === true)
  }, [invitation, watchedGuests])
  const hasMultipleAttendingAdults = attendingAdultGuests.length > 1
  const success = submittedResponseType ? successContent[submittedResponseType] : null

  useEffect(() => {
    if (!invitation || !watchedGuests) {
      return
    }

    watchedGuests.forEach((guest, index) => {
      const invitationGuest = invitation.guests[index]

      if ((!guest.attending || !invitationGuest?.isAdult) && guest.alcohol.length > 0) {
        form.setValue(`guests.${index}.alcohol`, [], {
          shouldDirty: true,
          shouldValidate: true,
        })
      }
    })

    if (!hasAttendingGuest) {
      if (form.getValues('transfer') !== null) {
        form.setValue('transfer', null, {
          shouldDirty: true,
          shouldValidate: true,
        })
      }

      if (form.getValues('dietaryRestrictions')) {
        form.setValue('dietaryRestrictions', '', {
          shouldDirty: true,
          shouldValidate: true,
        })
      }
    }
  }, [form, hasAttendingGuest, invitation, watchedGuests])

  if (!invitation || !defaultValues || invitation.guests.length === 0) {
    return (
      <PaperSection className={styles.section} size="info" tone="wine">
        <Container>
          <div className={styles.layout}>
            <header className={styles.header}>
              <h2 className={styles.title}>{content.invitationMissingTitle}</h2>
              <p className={styles.description}>{content.invitationMissingDescription}</p>
            </header>
          </div>
        </Container>
      </PaperSection>
    )
  }

  if (hasSucceeded && success) {
    return (
      <PaperSection className={styles.section} size="info" tone="wine">
        <Container>
          <div className={styles.success}>
            <div className={styles.successGrid}>
              <div className={styles.textColumn}>
                <h2 className={styles.title}>
                  <span>{success.title}</span>
                  <span
                    aria-hidden="true"
                    className={styles.heart}
                    dangerouslySetInnerHTML={{ __html: heartIconMarkup }}
                  />
                </h2>
                <p className={styles.description}>{success.description}</p>

                <HandwrittenNote className={styles.successNote} rotation="none" size="default">
                  {successContent.handwritten}
                </HandwrittenNote>
              </div>

              <div className={styles.imageColumn}>
                <img
                  alt="Миша"
                  className={styles.misha}
                  decoding="async"
                  height="480"
                  src={catImage}
                  width="480"
                />
              </div>
            </div>
          </div>
        </Container>
      </PaperSection>
    )
  }

  const onValidSubmit = async (values: RsvpFormValues) => {
    const responseType = getResponseType(values)
    const formData = createFormspreePayload({
      values,
      invitation,
      transferOptions: content.transferOptions,
    })

    setIsSubmitting(true)
    setHasSubmitError(false)

    try {
      const result = await submitFormspree(formData)

      if (result.kind === 'success') {
        setSubmittedResponseType(responseType)
        setHasSucceeded(true)
        return
      }

      setHasSubmitError(true)
    } catch {
      setHasSubmitError(true)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleAlcoholChange = (guestIndex: number, option: string, checked: boolean) => {
    const currentAlcohol = form.getValues(`guests.${guestIndex}.alcohol`)
    let nextAlcohol: string[]

    if (checked && option === NO_ALCOHOL_OPTION) {
      nextAlcohol = [NO_ALCOHOL_OPTION]
    } else if (checked) {
      nextAlcohol = [...currentAlcohol.filter((value) => value !== NO_ALCOHOL_OPTION), option]
    } else {
      nextAlcohol = currentAlcohol.filter((value) => value !== option)
    }

    form.setValue(`guests.${guestIndex}.alcohol`, nextAlcohol, {
      shouldDirty: true,
      shouldValidate: true,
    })
  }

  return (
    <PaperSection className={styles.section} size="info" tone="wine">
      <Container>
        <div className={styles.layout}>
          <header className={styles.header}>
            <h2 className={styles.title}>{content.title}</h2>
            <p className={styles.description}>{content.description}</p>
          </header>

          <form
            aria-busy={isSubmitting}
            className={styles.form}
            noValidate
            onSubmit={form.handleSubmit(onValidSubmit)}
          >
            {isSingleGuestInvitation ? (
              <fieldset
                aria-describedby={
                  form.formState.errors.guests?.[0]?.attending?.message
                    ? 'single-attendance-error'
                    : undefined
                }
                className={styles.fieldset}
              >
                <legend className={styles.legend}>{content.singleAttendanceLabel}</legend>

                <div className={styles.optionList}>
                  <label className={styles.choice}>
                    <input
                      checked={watchedGuests?.[0]?.attending === true}
                      className={styles.control}
                      name="single-attendance"
                      onChange={() => {
                        form.setValue('guests.0.attending', true, {
                          shouldDirty: true,
                          shouldTouch: true,
                          shouldValidate: true,
                        })
                      }}
                      type="radio"
                      value="attending"
                    />
                    <span className={styles.visualControl} aria-hidden="true" />
                    <span className={styles.choiceText}>
                      {content.singleAttendanceOptions.attending}
                    </span>
                  </label>
                  <label className={styles.choice}>
                    <input
                      checked={watchedGuests?.[0]?.attending === false}
                      className={styles.control}
                      name="single-attendance"
                      onChange={() => {
                        form.setValue('guests.0.attending', false, {
                          shouldDirty: true,
                          shouldTouch: true,
                          shouldValidate: true,
                        })
                      }}
                      type="radio"
                      value="declined"
                    />
                    <span className={styles.visualControl} aria-hidden="true" />
                    <span className={styles.choiceText}>
                      {content.singleAttendanceOptions.declined}
                    </span>
                  </label>
                </div>
                {form.formState.errors.guests?.[0]?.attending?.message && (
                  <p className={styles.error} id="single-attendance-error">
                    {form.formState.errors.guests[0]?.attending?.message}
                  </p>
                )}
              </fieldset>
            ) : (
              <fieldset className={styles.fieldset}>
                <legend className={styles.legend}>{content.attendanceLabel}</legend>
                <p className={styles.hint}>{content.attendanceHint}</p>

                <div className={styles.optionList}>
                  {invitation.guests.map((guest, index) => (
                    <label className={styles.choice} key={guest.id}>
                      <input
                        className={styles.control}
                        type="checkbox"
                        {...form.register(`guests.${index}.attending`)}
                      />
                      <span className={styles.visualControl} aria-hidden="true" />
                      <span className={styles.choiceText}>{guest.firstName}</span>
                    </label>
                  ))}
                </div>
                {form.formState.errors.guests?.message && (
                  <p className={styles.error}>{form.formState.errors.guests.message}</p>
                )}
              </fieldset>
            )}

            {hasAttendingGuest && (
              <>
                <fieldset className={styles.fieldset}>
                  <legend className={styles.legend}>{content.transferLabel}</legend>
                  <div className={styles.optionList}>
                    <label className={styles.choice}>
                      <input
                        className={styles.control}
                        type="radio"
                        value="required"
                        {...form.register('transfer')}
                      />
                      <span className={styles.visualControl} aria-hidden="true" />
                      <span className={styles.choiceText}>{content.transferOptions.required}</span>
                    </label>
                    <label className={styles.choice}>
                      <input
                        className={styles.control}
                        type="radio"
                        value="notRequired"
                        {...form.register('transfer')}
                      />
                      <span className={styles.visualControl} aria-hidden="true" />
                      <span className={styles.choiceText}>
                        {content.transferOptions.notRequired}
                      </span>
                    </label>
                  </div>
                  {form.formState.errors.transfer?.message && (
                    <p className={styles.error}>{form.formState.errors.transfer.message}</p>
                  )}
                </fieldset>

                {attendingAdultGuests.length > 0 && (
                  <fieldset className={styles.fieldset}>
                    <legend className={styles.legend}>{content.alcoholLabel}</legend>

                    <div className={styles.alcoholGuests}>
                      {attendingAdultGuests.map(({ guest, formIndex, formGuest }) => {
                        const selectedAlcohol = formGuest?.alcohol ?? []

                        return (
                          <div className={styles.guestAlcoholGroup} key={guest.id}>
                            {hasMultipleAttendingAdults && (
                              <p className={styles.guestName}>{guest.firstName}</p>
                            )}

                            <div className={styles.alcoholGrid}>
                              {content.alcoholOptions.map((option) => (
                                <label className={styles.choice} key={`${guest.id}-${option}`}>
                                  <input
                                    checked={selectedAlcohol.includes(option)}
                                    className={styles.control}
                                    onChange={(event) => {
                                      handleAlcoholChange(formIndex, option, event.target.checked)
                                    }}
                                    type="checkbox"
                                  />
                                  <span className={styles.visualControl} aria-hidden="true" />
                                  <span className={styles.choiceText}>{option}</span>
                                </label>
                              ))}
                            </div>
                            {form.formState.errors.guests?.[formIndex]?.alcohol?.message && (
                              <p className={styles.error}>
                                {form.formState.errors.guests[formIndex]?.alcohol?.message}
                              </p>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </fieldset>
                )}

                <div className={styles.field}>
                  <label className={styles.label} htmlFor="dietaryRestrictions">
                    {content.dietaryRestrictionsLabel}
                  </label>
                  <textarea
                    className={styles.textarea}
                    id="dietaryRestrictions"
                    placeholder={content.dietaryRestrictionsPlaceholder}
                    rows={4}
                    {...form.register('dietaryRestrictions')}
                  />
                </div>
              </>
            )}

            <div className={styles.field}>
              <label className={styles.label} htmlFor="additionalInfo">
                {content.additionalInfoLabel}
              </label>
              <textarea
                className={styles.textarea}
                id="additionalInfo"
                placeholder={content.additionalInfoPlaceholder}
                rows={4}
                {...form.register('additionalInfo')}
              />
            </div>

            {hasSubmitError && <p className={styles.error}>{content.submitError}</p>}

            <Button className={styles.submit} disabled={isSubmitting} type="submit">
              {isSubmitting ? content.submittingLabel : content.submitLabel}
            </Button>
          </form>
        </div>
      </Container>
    </PaperSection>
  )
}
