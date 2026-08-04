# Wedding Invitation

A personal wedding invitation website for Egor & Polina.

The project is built as a custom one-page invitation with guest personalization, wedding day details, dress code, transfer information and RSVP.

## Live demo

https://manuylove.github.io/wedding-invitation/

## About

This project is a personal digital wedding invitation for Egor & Polina, designed as a modern one-page website with guest personalization and RSVP functionality.

The visual language combines editorial typography, paper-inspired textures, photography and subtle red-thread details used in selected sections of the invitation.

The site includes:

- personalized invitations via URL parameters
- wedding day timeline
- venue information
- organized transfer details
- dress code palette
- gift information
- RSVP form
- separate success states for attending and declined guests
- responsive layouts for desktop, tablet and mobile

## Tech stack

- React
- TypeScript
- Vite
- React Hook Form
- Zod
- Formspree
- CSS Modules
- ESLint
- Prettier
- GitHub Pages
- GitHub Actions

## Personalization

Invitations can be personalized using the `invite` query parameter.

Example:

```text
https://manuylove.github.io/wedding-invitation/?invite=ksenia
```

Guest data determines the personalized greeting and RSVP configuration.

## RSVP

The RSVP form supports predefined guests from an invitation and collects:

* attendance
* transfer requirements
* alcohol preferences
* dietary restrictions
* additional comments

Form submissions are handled through Formspree.

## Deployment

The site is deployed to GitHub Pages using GitHub Actions.

Production URL:

```text
https://manuylove.github.io/wedding-invitation/
```

## Authors

**Polina** — Frontend Developer

**Egor** — System Analyst

Made with ❤️ for 03.10.2026.
