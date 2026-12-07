# Ticketing System - Frontend

React frontend for a seat-based event ticketing platform. Customers browse events, pick exact seats, pay (demo) and get QR-code tickets. Staff use a separate admin panel to manage events and seating and to validate tickets at the gate.

Companion API: [ticke8s-backend](https://github.com/iminyibrooks-bot/ticke8s-backend)

## Features

**Customer site**
- Event list as ticket-stub cards with the starting price
- Seat picker: a grid per section, taken seats greyed out, a running summary of chosen seats and the total
- Reserve seats, then a demo payment step
- Ticket boxes with a QR code, shown once the order is paid; used tickets are stamped; printable layout

**Admin panel** (separate login at `/admin/login`, own navigation)
- Dashboard with sales numbers
- Events: create, edit and delete
- Seating: add, edit and delete sections per event, with sold and free counts
- Validate tickets: scan a QR code with the camera, or type the code as a fallback

## Tech stack

React, TypeScript, Vite, React Router, `qrcode.react` (QR generation) and `html5-qrcode` (camera scanning). Styling is plain CSS with no UI library: square corners, system fonts, one green accent.

## Getting started

Requirements: Node 22+ and the [backend](https://github.com/iminyibrooks-bot/ticke8s-backend) running locally.

Install and start:

    npm install
    npm run dev

The app runs at http://localhost:5173 and talks to the API at http://localhost:3000. The API address is set at the top of `src/api.ts`.

## Routes

| Route | Who | Page |
| --- | --- | --- |
| / | everyone | Event list |
| /events/:id | everyone | Seat picker (login needed to reserve) |
| /login, /register | everyone | Customer sign in and sign up |
| /tickets | customers | Orders, demo payment and QR tickets |
| /admin/login | staff | Admin sign in (rejects non-admin accounts) |
| /admin | admin | Dashboard |
| /admin/events | admin | Manage events |
| /admin/seating | admin | Manage sections and seats |
| /admin/validate | admin | Validate tickets at the gate |

To make an admin account, see the backend README.

## Notes

- Login tokens are stored in the browser's `localStorage` and are dropped automatically once they expire.
- Browsers only allow camera access on `localhost` or HTTPS, so the QR scanner needs a deployed HTTPS site to work from a phone.
- Real access control happens on the backend. The admin panel hides things in the interface, but the API checks roles on every request.

## Roadmap

- Read the API address from an environment variable instead of the hard-coded URL
- Guest checkout, so buyers do not need an account
- Real M-Pesa payments instead of the demo payment
- Multiple organizers, each managing their own events
- Deployment (frontend and backend) so phone camera scanning can be tested over HTTPS
