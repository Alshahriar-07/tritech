<div align="center">

<img src="assets/images/logo.svg" alt="Tritech Computers & Engineers" width="360">

# Tritech Computers & Engineers

### Corporate IT solutions, engineered for confidence.

<p>
  <a href="https://www.tritechce.com/">Visit the live website</a>
  &nbsp;&middot;&nbsp;
  <a href="https://www.tritechce.com/contact.html">Request a consultation</a>
</p>

<p>
  <img src="https://img.shields.io/badge/HTML5-static%20site-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-responsive%20UI-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?style=for-the-badge&logo=javascript&logoColor=111827" alt="Vanilla JavaScript">
  <img src="https://img.shields.io/badge/Deploy-Vercel-111827?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel">
</p>

</div>

## ✦ About the project

This is the official marketing website for **Tritech Computers & Engineers**, a Dhaka-based corporate IT partner serving organizations across Bangladesh since 1997.

The site presents Tritech's services, product catalogue, company story, client focus, and contact channels through a polished, responsive experience designed for desktop and mobile.

## What you can explore

| Area | Highlights |
| --- | --- |
| **Solutions** | Hardware, software development, networking, printing, security, communication, maintenance, and consultancy |
| **Products** | Computing, infrastructure, CCTV, access control, fire alarm, GPS tracking, PABX, IP phones, and toner |
| **Experience** | Responsive layout, loading screen, page transitions, scroll reveal, accordions, sliders, and mobile navigation |
| **Accessibility** | Skip link, semantic landmarks, keyboard-friendly navigation, focus states, reduced-motion support, and form validation |
| **SEO foundation** | Canonical URLs, Open Graph metadata, Twitter cards, structured data, favicon, and descriptive page metadata |

## Pages

- [`index.html`](./index.html) — Homepage and company overview
- [`about.html`](./about.html) — History, mission, and team
- [`services.html`](./services.html) — Corporate IT services
- [`products.html`](./products.html) — Product catalogue with category filters
- [`clients.html`](./clients.html) — Client and sector overview
- [`membership.html`](./membership.html) — Membership and partnership information
- [`contact.html`](./contact.html) — Contact details and enquiry form
- [`privacy.html`](./privacy.html) — Privacy policy
- [`404.html`](./404.html) — Custom not-found page

## Quick start

This project has no build step and no package dependencies.

### Option 1: Open locally

Open [`index.html`](./index.html) directly in a browser.

### Option 2: Use a local server

A local server is recommended for reliable asset loading and navigation:

```bash
# Python 3
python -m http.server 8000
```

Then visit <http://localhost:8000>.

## Project structure

```text
.
├── assets/
│   ├── css/
│   │   ├── animations.css
│   │   ├── responsive.css
│   │   └── style.css
│   ├── images/
│   │   ├── favicon.svg
│   │   └── logo.svg
│   └── js/
│       ├── animations.js
│       ├── contact.js
│       ├── main.js
│       └── products.js
├── about.html
├── clients.html
├── contact.html
├── index.html
├── membership.html
├── privacy.html
├── products.html
├── services.html
├── 404.html
└── vercel.json
```

## Technical notes

- Built with semantic HTML, modern CSS, and dependency-free ES6 JavaScript.
- Google Fonts (`Inter` and `Poppins`) are loaded externally.
- `vercel.json` enables clean URLs and disables trailing slashes.
- The contact form validates and previews submissions in the browser. Set the `ENDPOINT` value in [`assets/js/contact.js`](./assets/js/contact.js) to connect a production form handler.
- The newsletter form follows the same front-end-only pattern until a service endpoint is configured.

## Contact

**Tritech Computers & Engineers**<br>
Sattara Center, Hotel Victory Building<br>
30/A VIP Road, Naya Paltan, Dhaka-1000, Bangladesh

- **Phone:** [+88-02-48311705](tel:+880248311705)
- **Email:** [info@tritechce.com](mailto:info@tritechce.com)
- **Website:** <https://www.tritechce.com/>

<div align="center">

---

<sub>Built for dependable technology. Designed for the people who run on it.</sub>

</div>
