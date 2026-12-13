# Spoke & Chain — bike repair and hire workshop (sample site)

A one-page website for an imaginary London bike workshop that repairs and hires
bikes, from vintage classics to electric ones. It is a portfolio sample.

- Plain **HTML + CSS + JavaScript**. No framework, no build step, no libraries.
- Open `index.html` in a browser and it works.
- Live copy: https://spoke-and-chain-workshop.netlify.app (may lag behind this repo).

Addresses, phone and e-mail on the page are **samples** (`020 7946 0123` is a number
reserved for drama and examples; `.example` domains do not exist).

---

## 1. Files

| File | What it holds |
|---|---|
| `index.html` | All the content: header, top video strip, sections, footer. |
| `styles.css` | All the looks: colours, layout, light and dark theme, animations. |
| `script.js` | All the behaviour: menu, theme switch, price calculator, form check, videos, sound. |
| `media/` | Background films (`.mp4`), still pictures shown before a film loads (`poster-*.jpg`), music (`.mp3`). |
| `favicon.*` | The small icon in the browser tab. |
| `portfolio/` | Screenshots for a portfolio. |

---

## 2. How the page is built (read `index.html` top to bottom)

1. `<header class="site-header">` — logo, menu, **Book a repair** button, theme switch (Light / Dark / System).
2. `<section class="hero has-video">` — the full-width top strip with a video behind the text.
3. `<div class="with-sides">` — **the main idea of the layout**: three columns.
   - left `<div class="side">` — small videos and small price adverts,
   - middle `<div class="mid">` — the important content (services, prices, about, steps) with slogans between,
   - right `<div class="side">` — more small videos and adverts.
4. `<div class="with-info">` — the same three-column idea, but the sides hold addresses, phone, e-mail and adverts. The middle holds **Watch and listen** and the **Price estimate**.
5. `<section id="book">` — the booking form in the middle, videos and adverts on both sides.
6. `<footer>` — contacts.

The middle is always the main thing; the sides are secondary.

---

## 3. CSS lessons in this project (find them in `styles.css`)

### 3.1 Colours in one place: CSS variables
At the top of `styles.css`:

```css
:root { --teal: #0b4f4a; --yellow: #ffc531; --page: var(--mist); --text: var(--ink); }
:root[data-theme="dark"] { --page: #0b1215; --text: #e9f2ef; }
```

Every rule uses `var(--text)`, `var(--page)` and so on. To switch the theme,
JavaScript only changes `data-theme` on `<html>`, and all colours change at once.

### 3.2 The three-column layout: CSS Grid

```css
.with-sides { display: grid;
  grid-template-columns: minmax(0, 230px) minmax(0, 1280px) minmax(0, 230px);
  justify-content: center; column-gap: 40px; }
```

Three columns: narrow, wide, narrow. `minmax(0, 230px)` means "up to 230px, can shrink".
On a phone (`@media (max-width: 900px)`) it becomes one column: `grid-template-columns: 1fr`.

### 3.3 A video behind everything, with a see-through mesh in front
One long film (`media/bg-london.mp4`) is fixed behind the whole site
(`.bg-video.site-bg`, `position: fixed`). In front of it lies a colour with a fine grid:

```css
background-color: var(--veil);   /* semi-transparent green */
background-image: linear-gradient(var(--mesh) 1px, transparent 1px),
                  linear-gradient(90deg, var(--mesh) 1px, transparent 1px);
background-size: 5px 5px;        /* one line every 5 pixels in both directions */
```

`rgba(r, g, b, 0.34)` — the last number is transparency: 0 = invisible, 1 = solid.

### 3.4 Cards in three colours, taking turns
Near the end of `styles.css`:

```css
.cards > .card:nth-child(3n+1) { background: #6fcfbd; } /* aquamarine: 1st, 4th, 7th... */
.cards > .card:nth-child(3n+2) { background: #f2bb33; } /* yellow:     2nd, 5th, 8th... */
.cards > .card:nth-child(3n)   { background: #06312e; } /* deep teal:  3rd, 6th, 9th... */
```

`:nth-child(3n+1)` is a selector lesson: it picks every third element, starting from the first.

### 3.5 Read the file as a history
The bottom of `styles.css` is a series of blocks, each with a comment like
`/* The middle is the main thing: wide centre, narrow films at the sides. */`.
Each block was one change asked for while building. A later rule with the same
selector wins over an earlier one (the **cascade**). Good exercise: merge those
blocks into the earlier rules and check that the page still looks the same.

---

## 4. JavaScript lessons (read `script.js`, sections are numbered)

| No. | Feature | What to learn |
|---|---|---|
| 1 | Mobile menu | `classList.toggle`, `aria-expanded` for screen readers |
| 2 | "Open now" badge | `Date`, `getDay()`, opening hours kept as minutes after midnight |
| 3 | 3D tilt of cards | `pointermove`, `getBoundingClientRect`, CSS custom properties set from JS |
| 5 | Fade-in on scroll | `IntersectionObserver` |
| 6 | Price estimate | `reduce()` adds the job price and the ticked extras |
| 7 | Booking form check | a regular expression for e-mail, `preventDefault()`, error messages |
| 8 | Videos load only when near the screen | `IntersectionObserver`, `data-src`, saving the choice in `localStorage` |
| 9 | Sound and music | `Audio`, fading the volume ten times a second with `setInterval` |
| 10 | Light / Dark / System theme | `matchMedia("(prefers-color-scheme: dark)")`, `localStorage` |
| 11 | Large video player | `<dialog>` with `showModal()` |

Self-check: open the page, press **F12**, choose **Console**, type `runChecks()`
and press Enter. No red messages means the logic works.

---

## 5. Prices on the page come from real published lists (December 2026)

- Repairs: The London Bicycle Repair Shop (labour price list).
- Full services Bronze / Silver / Gold / Platinum: Halfords.
- Vintage bike service: Southwest Bicycle Works.
- Hire, hybrid and electric: Unlimited Biking (London). Vintage hire: Bainton Bikes 2026 price list.
- "Collection from your door, £10" is a made-up sample price.

## 6. Media

Video clips are a mix of free clips from Pexels (Pexels licence) and clips and
music generated for this sample with Higgsfield. The London background film is
large (about 45 MB), so the first visit loads slowly on a weak connection.

## 7. Practice tasks

1. Change `--yellow` at the top of `styles.css` and watch every yellow button change.
2. Add a fourth colour to the cards with `:nth-child(4n)`.
3. Add a new price row to the **Repair prices** table in `index.html`.
4. Add a new job to the price estimate `<select>` and check that the total updates.
5. Make the side columns wider (`230px` → `280px`) and see what happens to the middle.
