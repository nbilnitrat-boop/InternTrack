/* =========================================================
   INTERNTRACK — COMPLETE DESIGN SYSTEM
   Organic Editorial / Modern SaaS
========================================================= */

/* 1. RESET & DESIGN TOKENS
========================================================= */

@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Manrope:wght@400;500;600;700;800&display=swap');

:root {
  --ink: #20352a;
  --deep: #1d4333;
  --green: #315c45;
  --sage: #829b78;
  --sage-light: #dce8d9;
  --cream: #f4f3eb;
  --paper: #fafaf5;
  --white: #fffef9;
  --muted: #818b81;
  --line: #e6e9df;
  --yellow: #e5d98f;

  --font-body: "DM Sans", sans-serif;
  --font-heading: "Manrope", sans-serif;

  --shadow-sm: 0 8px 24px rgba(32, 62, 43, .07);
  --shadow-md: 0 18px 45px rgba(32, 62, 43, .10);
  --shadow-lg: 0 30px 80px rgba(32, 62, 43, .13);

  --radius-sm: 12px;
  --radius-md: 20px;
  --radius-lg: 30px;
}

* {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
  scroll-padding-top: 110px;
}

body {
  margin: 0;
  min-width: 320px;
  overflow-x: hidden;
  background: var(--cream);
  color: var(--ink);
  font-family: var(--font-body);
  font-size: 15px;
  -webkit-font-smoothing: antialiased;
}

body,
button,
input,
select,
textarea {
  font-family: var(--font-body);
}

h1, h2, h3, h4, p {
  margin-top: 0;
}

h1, h2, h3, h4 {
  font-family: var(--font-heading);
  letter-spacing: -.045em;
}

h1 {
  font-size: clamp(42px, 5.2vw, 70px);
  line-height: 1.08;
  font-weight: 800;
}

h2 {
  font-size: clamp(28px, 3vw, 40px);
  line-height: 1.15;
  font-weight: 800;
}

h3 {
  font-size: 19px;
  line-height: 1.3;
  font-weight: 700;
}

p {
  line-height: 1.8;
}

a {
  color: inherit;
  text-decoration: none;
}

button,
a,
select {
  -webkit-tap-highlight-color: transparent;
}

button {
  cursor: pointer;
}

button:focus-visible,
a:focus-visible,
input:focus-visible,
select:focus-visible,
textarea:focus-visible {
  outline: 3px solid rgba(130, 155, 120, .35);
  outline-offset: 3px;
}

img {
  max-width: 100%;
}

.container {
  width: min(1160px, calc(100% - 48px));
  margin-inline: auto;
}

.hidden {
  display: none !important;
}

.muted {
  color: var(--muted);
}

.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  color: #788e75;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 2px;
  line-height: 1.5;
}

.eyebrow-dot {
  width: 8px;
  height: 8px;
  flex: 0 0 8px;
  border-radius: 50%;
  background: #91a77f;
  box-shadow: 0 0 0 5px rgba(145, 167, 127, .14);
}

.heading-dot {
  color: var(--sage);
}

/* 2. PAGE ROUTING
========================================================= */

.page {
  display: none;
  width: 100%;
  min-height: 60vh;
}

.page.active {
  display: block;
}

main {
  min-height: 70vh;
}

/* Auth pages use flex only when active */

.page.auth-page {
  display: none;
  min-height: 100vh;
  width: 100%;
}

.page.auth-page.active {
  display: flex;
}

/* 3. FLOATING GLASS PILL NAVBAR
========================================================= */

.site-header {
  position: fixed;
  top: 20px;
  left: 50%;
  z-index: 9999;

  width: min(1120px, calc(100% - 64px));
  min-height: 72px;
  padding: 10px 17px 10px 24px;

  display: flex;
  align-items: center;
  justify-content: space-between;

  transform: translateX(-50%);

  border: 1px solid rgba(255, 255, 255, .72);
  border-radius: 999px;

  background: rgba(250, 251, 246, .70);

  backdrop-filter: blur(24px) saturate(160%);
  -webkit-backdrop-filter: blur(24px) saturate(160%);

  box-shadow:
    0 8px 35px rgba(27, 57, 38, .09),
    inset 0 1px 0 rgba(255, 255, 255, .75);

  transition:
    width .45s cubic-bezier(.2,.8,.2,1),
    min-height .45s ease,
    padding .45s ease,
    top .45s ease,
    border-radius .45s ease,
    background .45s ease,
    box-shadow .45s ease;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  flex-shrink: 0;

  font-family: var(--font-heading);
  font-size: 19px;
  font-weight: 800;
  letter-spacing: -1px;
  color: var(--ink);
}

.brand-mark {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  flex: 0 0 42px;

  border-radius: 14px;
  background: var(--deep);
  color: var(--yellow);

  font-family: var(--font-heading);
  font-size: 24px;
  font-weight: 800;
}

.brand-period {
  color: var(--sage);
}

.main-nav {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 7px;
}

.main-nav a,
.text-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  padding: 11px 15px;
  border: 0;
  border-radius: 999px;

  background: transparent;
  color: #68766b;

  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;

  transition:
    color .25s ease,
    background .25s ease,
    transform .25s ease;
}

.main-nav a:hover,
.main-nav a.active {
  color: var(--deep);
  background: rgba(220, 232, 217, .75);
}

.main-nav .nav-cta {
  margin-left: 5px;
  padding: 14px 23px;
  background: var(--deep);
  color: white;
  box-shadow: 0 7px 20px rgba(29, 67, 51, .15);
}

.main-nav .nav-cta:hover {
  background: #37654a;
  color: white;
  transform: translateY(-2px);
}

.text-button {
  cursor: pointer;
}

.mobile-toggle {
  display: none;
  width: 40px;
  height: 40px;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 50%;
  background: rgba(220, 232, 217, .85);
  color: var(--deep);
  font-size: 20px;
}

/* Scroll state: reduce the navbar to the logo */

.site-header.is-scrolled {
  top: 14px;
  width: 70px;
  min-height: 70px;
  padding: 9px;
  justify-content: center;
  border-radius: 50%;
  background: rgba(250, 251, 246, .78);
  box-shadow: 0 10px 35px rgba(27, 57, 38, .15);
}

.site-header.is-scrolled .brand {
  justify-content: center;
}

.site-header.is-scrolled .brand > span:nth-child(2),
.site-header.is-scrolled .main-nav,
.site-header.is-scrolled .mobile-toggle {
  display: none !important;
}

.site-header.is-scrolled .brand-mark {
  margin: 0;
}

/* 4. BUTTON SYSTEM
========================================================= */

.btn {
  min-height: 49px;
  padding: 0 22px;

  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 11px;

  border: 1px solid transparent;
  border-radius: 999px;

  font-size: 12px;
  font-weight: 700;
  line-height: 1.2;
  text-decoration: none;

  transition:
    transform .25s ease,
    box-shadow .25s ease,
    background .25s ease,
    border-color .25s ease;
}

.btn:hover {
  transform: translateY(-3px);
}

.btn span {
  font-size: 16px;
}

.btn-dark,
.btn-primary {
  background: var(--deep);
  color: white;
  box-shadow: 0 8px 22px rgba(29, 67, 51, .15);
}

.btn-dark:hover,
.btn-primary:hover {
  background: #37654a;
  box-shadow: 0 12px 28px rgba(29, 67, 51, .2);
}

.btn-light {
  border-color: rgba(42, 75, 51, .09);
  background: rgba(255, 255, 255, .72);
  color: var(--deep);
}

.btn-light:hover {
  background: white;
}

.btn-white {
  background: white;
  color: var(--deep);
}

.btn-white:hover {
  background: #edf2e9;
}

.btn-full,
.full {
  width: 100%;
}

/* 5. HOME HERO
========================================================= */

#page-home {
  position: relative;
  overflow: hidden;
  isolation: isolate;
}

#page-home::before {
  content: "";
  position: absolute;
  z-index: -1;
  top: 40px;
  right: -190px;
  width: 570px;
  height: 570px;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(198, 216, 188, .42),
    transparent 70%
  );
  pointer-events: none;
}

#page-home::after {
  content: "";
  position: absolute;
  z-index: -1;
  left: -230px;
  top: 480px;
  width: 480px;
  height: 480px;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(229, 217, 143, .17),
    transparent 70%
  );
  pointer-events: none;
}

.hero {
  min-height: 730px;
  padding-top: 145px;
  padding-bottom: 100px;

  display: grid;
  grid-template-columns: 1.05fr .95fr;
  align-items: center;
  gap: 50px;
}

.hero-copy {
  position: relative;
  z-index: 2;
}

.hero-copy > * {
  animation: fadeUp .8s cubic-bezier(.2,.8,.2,1) both;
}

.hero-copy > :nth-child(1) { animation-delay: .08s; }
.hero-copy > :nth-child(2) { animation-delay: .18s; }
.hero-copy > :nth-child(3) { animation-delay: .32s; }
.hero-copy > :nth-child(4) { animation-delay: .44s; }
.hero-copy > :nth-child(5) { animation-delay: .56s; }

.hero-copy h1 {
  max-width: 670px;
  margin: 25px 0 22px;
  color: var(--ink);
  font-size: clamp(48px, 5.2vw, 76px);
  line-height: 1.055;
  letter-spacing: -4.6px;
  font-weight: 800;
}

.hero-copy h1 em,
.section-heading h2 em,
.about-copy h2 em,
.cta-inner h2 em {
  color: #819976;
  font-style: normal;
}

.lead {
  max-width: 560px;
  color: var(--muted);
  font-size: 15px;
  line-height: 1.9;
}

.hero-actions {
  margin-top: 30px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.hero-proof {
  margin-top: 36px;
  display: flex;
  align-items: center;
  gap: 13px;
  color: #899389;
  font-size: 11px;
}

.avatar-stack {
  display: flex;
  padding-left: 4px;
  flex-shrink: 0;
}

.avatar-stack span {
  width: 30px;
  height: 30px;
  margin-left: -5px;

  display: grid;
  place-items: center;

  border: 2px solid var(--cream);
  border-radius: 50%;
  background: #d9e4da;
  color: #415247;

  font-size: 9px;
  font-weight: 800;
}

.avatar-stack span:nth-child(2) {
  background: #e8ded3;
}

.avatar-stack span:nth-child(3) {
  background: #d9dfe7;
}

.avatar-stack span:nth-child(4) {
  background: var(--deep);
  color: white;
}

.hero-decoration {
  margin-top: 35px;
  display: flex;
  align-items: center;
  gap: 20px;
  color: #a0a99d;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1.5px;
}

.hero-decoration span:first-child {
  color: var(--sage);
  font-size: 15px;
}

/* 6. HERO DASHBOARD VISUAL
========================================================= */

.hero-visual {
  position: relative;
  min-width: 0;
  min-height: 480px;
  display: grid;
  place-items: center;
  animation: visualReveal 1s .18s both;
}

.visual-glow {
  position: absolute;
  width: 410px;
  height: 410px;
  max-width: 95%;
  border-radius: 50%;
  background: linear-gradient(145deg, #e6eddf, #cfdcc9);
  filter: blur(2px);
  animation: glowBreath 7s ease-in-out infinite;
}

.visual-orbit {
  position: absolute;
  width: 430px;
  height: 430px;
  max-width: 100%;
  border: 1px solid rgba(112, 145, 107, .18);
  border-radius: 50%;
  pointer-events: none;
}

.orbit-one {
  transform: rotate(35deg) scaleX(1.18);
  animation: orbitSlow 28s linear infinite;
}

.orbit-two {
  transform: rotate(-35deg) scaleX(.8);
  animation: orbitReverse 35s linear infinite;
}

.dashboard-card {
  position: relative;
  z-index: 2;

  width: min(440px, 100%);
  padding: 26px;

  border: 1px solid rgba(255,255,255,.9);
  border-radius: 26px;

  background: rgba(255,255,250,.90);

  box-shadow:
    0 30px 75px rgba(32, 62, 43, .13),
    0 8px 20px rgba(32, 62, 43, .05);

  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);

  animation: cardFloat 7s ease-in-out infinite;
  transition: box-shadow .4s ease;
}

.dashboard-card:hover {
  box-shadow: 0 38px 85px rgba(32, 62, 43, .18);
}

.dash-top,
.chart-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.dash-top small {
  color: #929e91;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1.3px;
}

.dash-top h3 {
  margin: 7px 0 0;
  color: var(--ink);
  font-size: 17px;
}

.live-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  flex-shrink: 0;
  padding: 8px 11px;
  border-radius: 999px;
  background: #ecf2e8;
  color: #66805f;
  font-size: 9px;
}

.live-pill > span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #82a56f;
  box-shadow: 0 0 0 4px rgba(130,165,111,.12);
}

.mini-stats {
  margin: 25px 0;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.mini-stats > div {
  padding: 16px;
  border: 1px solid #edf0e8;
  border-radius: 16px;
  background: #f8f9f4;
}

.mini-stats small {
  color: #929c91;
  font-size: 9px;
  font-weight: 700;
}

.mini-stats strong {
  display: block;
  margin: 8px 0 3px;
  color: var(--ink);
  font-family: var(--font-heading);
  font-size: 29px;
  font-weight: 800;
}

.mini-stats > div > span {
  color: #9ba399;
  font-size: 9px;
}

.chart-area {
  padding: 17px;
  border: 1px solid #edf0e8;
  border-radius: 17px;
  background: #f7f8f3;
}

.chart-label {
  color: #768477;
  font-size: 10px;
}

.chart-label b {
  color: #9aa398;
  font-size: 9px;
}

.bars {
  height: 100px;
  margin-top: 18px;
  padding: 5px 4px 0;

  display: flex;
  align-items: flex-end;
  gap: 10px;

  border-bottom: 1px solid #e6ebe2;
}

.bars i {
  display: block;
  flex: 1;
  min-width: 0;
  border-radius: 6px 6px 2px 2px;
  transform-origin: bottom;
  background: linear-gradient(180deg, #b5cba6, #698b69);
  animation: barGrow .9s cubic-bezier(.2,.8,.2,1) both;
}

.bars i:nth-child(2n) {
  background: linear-gradient(180deg, #e0dfad, #aab77d);
}

.bars i:nth-child(1) { animation-delay: .15s; }
.bars i:nth-child(2) { animation-delay: .23s; }
.bars i:nth-child(3) { animation-delay: .31s; }
.bars i:nth-child(4) { animation-delay: .39s; }
.bars i:nth-child(5) { animation-delay: .47s; }
.bars i:nth-child(6) { animation-delay: .55s; }
.bars i:nth-child(7) { animation-delay: .63s; }
.bars i:nth-child(8) { animation-delay: .71s; }

.chart-days {
  padding-top: 9px;
  display: flex;
  justify-content: space-between;
  color: #a0a99f;
  font-size: 8px;
}

.next-step {
  margin-top: 17px;
  padding: 13px;
  display: flex;
  align-items: center;
  gap: 11px;
  border-radius: 15px;
  background: #edf2e8;
}

.step-icon {
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
  display: grid;
  place-items: center;
  border-radius: 11px;
  background: white;
  color: #618364;
}

.next-step b,
.next-step small {
  display: block;
}

.next-step b {
  font-size: 10px;
}

.next-step small {
  margin-top: 4px;
  color: #879487;
  font-size: 9px;
  line-height: 1.5;
}

.next-step .arrow {
  margin-left: auto;
  color: #6d8a70;
}

.floating-note {
  position: absolute;
  z-index: 3;
  right: -12px;
  bottom: 30px;

  display: flex;
  align-items: center;
  gap: 11px;

  padding: 14px 17px;
  border: 1px solid rgba(255,255,255,.9);
  border-radius: 17px;

  background: rgba(255,255,250,.9);
  box-shadow: var(--shadow-md);

  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);

  animation: noteFloat 5s ease-in-out infinite;
}

.note-top {
  top: 32px;
  bottom: auto;
  left: -16px;
  right: auto;
  animation-delay: -2s;
}

.note-icon {
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  flex: 0 0 34px;
  border-radius: 11px;
  background: #e8efe2;
  color: #5b7b5c;
}

.floating-note b,
.floating-note small {
  display: block;
}

.floating-note b {
  font-size: 10px;
}

.floating-note small {
  margin-top: 4px;
  color: #919b90;
  font-size: 9px;
}

.visual-caption {
  position: absolute;
  right: 10px;
  bottom: -28px;
  color: #9ba797;
  font-size: 8px;
  font-weight: 800;
  letter-spacing: 2px;
}

/* 7. TRUST STRIP
========================================================= */

.trust-strip {
  border-block: 1px solid rgba(45, 72, 53, .08);
  background: rgba(255,255,255,.30);
}

.trust-inner {
  min-height: 82px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.trust-inner > span {
  color: #98a197;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1.5px;
}

.trust-inner b {
  color: #657b67;
  font-family: var(--font-heading);
  font-size: 13px;
  font-weight: 800;
}

/* 8. HOME FEATURES
========================================================= */

.section {
  padding-top: 100px;
  padding-bottom: 105px;
}

.section-heading {
  margin-bottom: 38px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 35px;
}

.section-heading h2 {
  max-width: 620px;
  margin: 13px 0 0;
  font-size: clamp(32px, 3.5vw, 45px);
}

.section-heading > p {
  max-width: 330px;
  margin-bottom: 5px;
  color: var(--muted);
  font-size: 13px;
  line-height: 1.8;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 17px;
}

.feature-card {
  min-height: 265px;
  position: relative;
  padding: 29px;

  border: 1px solid var(--line);
  border-radius: 22px;

  background: rgba(255,255,250,.88);

  transition:
    transform .35s ease,
    box-shadow .35s ease,
    border-color .35s ease;
}

.feature-card:hover {
  transform: translateY(-7px);
  border-color: #c9d7c2;
  box-shadow: var(--shadow-md);
}

.feature-card.featured {
  background: #e8eee3;
}

.feature-number {
  position: absolute;
  top: 27px;
  right: 27px;
  color: #9aa79a;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1px;
}

.feature-icon {
  width: 43px;
  height: 43px;
  margin-bottom: 25px;
  display: grid;
  place-items: center;
  border-radius: 14px;
  background: #edf2e9;
  color: #607c62;
  font-size: 21px;
}

.featured .feature-icon {
  background: #d5e2d0;
}

.feature-card h3 {
  margin-bottom: 10px;
  font-size: 17px;
}

.feature-card p {
  min-height: 50px;
  margin-bottom: 18px;
  color: #879187;
  font-size: 12px;
  line-height: 1.75;
}

.inline-link {
  color: #607c62;
  font-size: 11px;
  font-weight: 800;
}

.inline-link:hover {
  color: var(--deep);
}

/* 9. CTA BAND
========================================================= */

.cta-band {
  padding: 70px 0;
  background:
    radial-gradient(circle at 85% 10%, rgba(164,190,137,.16), transparent 32%),
    linear-gradient(120deg, #1d4333, #315e45);
  color: white;
}

.cta-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 30px;
}

.light-eyebrow {
  color: #c3d5b6;
}

.cta-inner h2 {
  margin: 14px 0 0;
  font-size: clamp(31px, 3.5vw, 44px);
}

.cta-inner h2 em {
  color: #d4dfa3;
}

/* 10. ABOUT PAGE
========================================================= */

.page-hero {
  padding-top: 120px;
  padding-bottom: 65px;
}

.page-hero h1 {
  max-width: 850px;
  margin: 22px 0;
  font-size: clamp(43px, 5vw, 65px);
}

.page-hero h1 em {
  color: var(--sage);
  font-style: normal;
}

.page-hero .lead {
  max-width: 640px;
}

.about-layout {
  padding-top: 25px;
  padding-bottom: 100px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: center;
  gap: 70px;
}

.about-image {
  min-height: 440px;
  padding: 27px;
  display: flex;
  align-items: flex-end;
  border-radius: 26px;
  background: #e2eade;
}

.about-image-inner {
  width: 100%;
  min-height: 350px;
  padding: 30px;
  position: relative;
  overflow: hidden;

  display: flex;
  flex-direction: column;
  justify-content: flex-end;

  border-radius: 20px;
  background: linear-gradient(145deg, #244b38, #56765a);
  color: white;
}

.about-image-inner::before,
.about-image-inner::after {
  content: "";
  position: absolute;
  width: 330px;
  height: 330px;
  top: -100px;
  right: -70px;
  border: 1px solid rgba(255,255,255,.15);
  border-radius: 50%;
}

.about-image-inner::after {
  width: 230px;
  height: 230px;
  top: -50px;
  right: -20px;
}

.big-quote {
  margin-bottom: 20px;
  color: #cbd8a6;
  font-family: Georgia, serif;
  font-size: 85px;
  line-height: .7;
}

.about-image-inner h2 {
  position: relative;
  z-index: 1;
  margin-bottom: 20px;
  color: white;
  font-size: 35px;
}

.about-stamp,
.about-image-number {
  position: relative;
  z-index: 1;
  color: #d1dfbb;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1.8px;
}

.about-image-number {
  position: absolute;
  right: 25px;
  bottom: 25px;
  color: rgba(255,255,255,.5);
}

.about-copy h2 {
  margin: 15px 0 22px;
  font-size: clamp(29px, 3vw, 39px);
}

.about-copy h2 em {
  font-style: normal;
}

.about-copy p {
  color: #7f8980;
  font-size: 13px;
  line-height: 1.9;
}

.about-points {
  margin-top: 28px;
  border-top: 1px solid var(--line);
}

.about-points > div {
  padding: 16px 0;
  display: flex;
  gap: 20px;
  border-bottom: 1px solid var(--line);
}

.about-points > div > b {
  color: #8da18b;
  font-size: 11px;
}

.about-points strong,
.about-points small {
  display: block;
}

.about-points strong {
  font-size: 12px;
}

.about-points small {
  margin-top: 5px;
  color: #939b92;
  font-size: 10px;
}

.steps-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 22px;
}

.steps-grid > div {
  padding: 25px 0;
  border-top: 1px solid #d8dfd5;
}

.steps-grid > div > span {
  color: #829b78;
  font-size: 11px;
  font-weight: 800;
}

.steps-grid h3 {
  margin: 20px 0 9px;
  font-size: 20px;
}

.steps-grid p {
  color: #859087;
  font-size: 12px;
}

/* 11. OPPORTUNITIES PAGE
========================================================= */

.page-top {
  padding-top: 125px;
  padding-bottom: 42px;
}

.page-top h1 {
  max-width: 800px;
  margin: 19px 0;
  font-size: clamp(42px, 5vw, 64px);
}

.page-top h1 em {
  color: var(--sage);
  font-style: normal;
}

.page-top .lead {
  max-width: 620px;
}

.listing-wrap {
  padding-bottom: 110px;
}

.filter-row {
  margin: 12px 0 27px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.search-box {
  min-width: 200px;
  min-height: 50px;
  padding: 0 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;

  border: 1px solid var(--line);
  border-radius: 14px;
  background: white;
  color: #849385;
}

.search-box > span {
  font-size: 19px;
}

.search-box input {
  width: 100%;
  height: 46px;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--ink);
  font-size: 12px;
}

.search-box input:focus {
  box-shadow: none;
}

.filter-row select {
  min-width: 155px;
  min-height: 50px;
  padding: 0 15px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: white;
  color: #667466;
  font-size: 11px;
  outline: none;
}

.filter-row select:focus {
  border-color: #a9bea0;
}

.results-head {
  margin-bottom: 17px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
}

.results-head b {
  font-size: 13px;
}

.results-head span {
  color: #9aa398;
  font-size: 10px;
}

.job-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 17px;
}

.job-card {
  min-width: 0;
  padding: 24px;
  border: 1px solid var(--line);
  border-radius: 21px;
  background: white;

  transition:
    transform .3s ease,
    box-shadow .3s ease,
    border-color .3s ease;
}

.job-card:hover {
  transform: translateY(-6px);
  border-color: #cdd9c6;
  box-shadow: var(--shadow-md);
}

.job-card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.job-category,
.job-type {
  display: inline-flex;
  align-items: center;
  padding: 7px 10px;
  border-radius: 999px;
  background: #edf3e9;
  color: #678065;
  font-size: 9px;
  font-weight: 800;
}

.job-type {
  background: #f4f3ec;
  color: #8c8d7e;
}

.job-card h3 {
  margin: 20px 0 8px;
  font-size: 17px;
  letter-spacing: -.6px;
}

.job-company {
  color: #879188;
  font-size: 12px;
}

.job-meta {
  margin: 17px 0;
  display: flex;
  flex-wrap: wrap;
  gap: 9px 15px;
  color: #7c897d;
  font-size: 10px;
}

.job-card-bottom {
  padding-top: 15px;
  border-top: 1px solid #edf0e9;

  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.job-card-bottom > span {
  color: #939c91;
  font-size: 9px;
}

.job-card-bottom .btn {
  min-height: 38px;
  padding-inline: 14px;
  font-size: 10px;
}

.empty-state {
  grid-column: 1 / -1;
  padding: 42px 25px;
  border: 1px dashed #d7dfd2;
  border-radius: 18px;
  background: rgba(255,255,255,.75);
  color: #879187;
  text-align: center;
}

.empty-state h3 {
  margin: 8px 0;
  color: var(--ink);
  font-size: 17px;
}

.empty-state p {
  color: #929b91;
  font-size: 12px;
}

/* 12. LOGIN & REGISTER PAGES
========================================================= */

.page.auth-page {
  min-height: 100vh;
  padding: 120px 24px 75px;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  isolation: isolate;
}

.auth-page::before,
.auth-page::after {
  content: "";
  position: absolute;
  z-index: -1;
  border-radius: 50%;
  pointer-events: none;
}

.auth-page::before {
  width: 540px;
  height: 540px;
  top: 5%;
  left: -260px;
  background: radial-gradient(
    circle,
    rgba(198, 215, 184, .38),
    transparent 70%
  );
}

.auth-page::after {
  width: 460px;
  height: 460px;
  right: -220px;
  bottom: -100px;
  background: radial-gradient(
    circle,
    rgba(229, 217, 143, .20),
    transparent 70%
  );
}

.auth-layout {
  width: min(1080px, 100%);
  min-height: 620px;
  margin-inline: auto;

  display: grid;
  grid-template-columns: .95fr 1.05fr;

  overflow: hidden;
  border: 1px solid rgba(255,255,255,.9);
  border-radius: 30px;
  background: var(--white);

  box-shadow: var(--shadow-lg);

  animation: authEnter .75s cubic-bezier(.2,.8,.2,1) both;
}

.auth-visual {
  min-width: 0;
  min-height: 620px;
  position: relative;
  overflow: hidden;

  padding: 58px;

  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;

  color: white;

  background:
    radial-gradient(circle at 85% 15%, rgba(209,226,172,.23), transparent 34%),
    radial-gradient(circle at 15% 90%, rgba(152,187,145,.24), transparent 38%),
    linear-gradient(145deg, #183d32, #315d45 65%, #55775b);
}

.auth-visual::before {
  content: "";
  position: absolute;
  width: 420px;
  height: 420px;
  top: -130px;
  right: -210px;
  border: 1px solid rgba(255,255,255,.17);
  border-radius: 50%;
  box-shadow:
    0 0 0 35px rgba(255,255,255,.035),
    0 0 0 75px rgba(255,255,255,.025);
  animation: orbitSlow 25s linear infinite;
}

.auth-visual::after {
  content: "IT";
  position: absolute;
  right: 25px;
  bottom: 0;
  color: rgba(255,255,255,.05);
  font-family: var(--font-heading);
  font-size: 180px;
  line-height: 1;
  font-weight: 800;
  letter-spacing: -15px;
  pointer-events: none;
}

.auth-visual > * {
  position: relative;
  z-index: 1;
}

.auth-visual .eyebrow {
  color: #d8e6c6;
}

.auth-visual h1 {
  max-width: 480px;
  margin: 25px 0 20px;
  color: white;
  font-size: clamp(42px, 4.6vw, 61px);
  line-height: 1.1;
  letter-spacing: -3.5px;
  animation: headingReveal .9s .1s both;
}

.auth-visual h1 span {
  color: #d8e39d;
}

.auth-visual p {
  max-width: 360px;
  color: rgba(255,255,255,.75);
  font-size: 13px;
  line-height: 1.9;
  animation: fadeUp .8s .3s both;
}

.auth-decoration {
  width: 100%;
  margin-top: 45px;
  animation: fadeUp .8s .45s both;
}

.decoration-card {
  max-width: 360px;
  padding: 16px 18px;

  display: flex;
  align-items: center;
  gap: 14px;

  border: 1px solid rgba(255,255,255,.19);
  border-radius: 17px;
  background: rgba(255,255,255,.12);

  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);

  box-shadow: 0 15px 40px rgba(0,0,0,.08);
}

.decoration-icon {
  width: 40px;
  height: 40px;
  flex: 0 0 40px;
  display: grid;
  place-items: center;
  border-radius: 13px;
  background: rgba(255,255,255,.16);
  color: #e4eab4;
  font-size: 20px;
}

.decoration-card strong,
.decoration-card small {
  display: block;
}

.decoration-card strong {
  color: white;
  font-size: 11px;
}

.decoration-card small {
  margin-top: 5px;
  color: rgba(255,255,255,.7);
  font-size: 9px;
}

.auth-form-wrap {
  min-width: 0;
  padding: 55px clamp(30px, 5vw, 68px);

  display: flex;
  flex-direction: column;
  justify-content: center;

  background: rgba(255,254,249,.98);
}

.auth-heading {
  margin-bottom: 28px;
}

.auth-heading .eyebrow {
  color: #829779;
}

.auth-heading h2 {
  margin: 16px 0 9px;
  color: #1d392b;
  font-size: clamp(29px, 3vw, 38px);
  letter-spacing: -1.8px;
  animation: headingReveal .8s .15s both;
}

.auth-heading p {
  margin-bottom: 0;
  color: #8a958b;
  font-size: 12px;
  line-height: 1.7;
}

/* Form fields */

.form-stack {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 17px;
}

.form-group {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  color: #43574a;
  font-size: 11px;
  font-weight: 700;
}

.form-group input,
.form-stack input,
.form-stack textarea {
  width: 100%;
  min-height: 49px;
  padding: 12px 15px;

  border: 1px solid #e4e9df;
  border-radius: 13px;

  outline: none;
  background: #f8f9f5;
  color: var(--ink);

  font-size: 12px;

  transition:
    border-color .25s ease,
    box-shadow .25s ease,
    background .25s ease;
}

.form-group input::placeholder,
.form-stack input::placeholder,
.form-stack textarea::placeholder {
  color: #a5afa4;
}

.form-group input:focus,
.form-stack input:focus,
.form-stack textarea:focus {
  border-color: #8fa987;
  background: white;
  box-shadow: 0 0 0 4px rgba(143,169,135,.13);
}

.form-stack textarea {
  min-height: 100px;
  resize: vertical;
}

.form-stack .btn {
  width: 100%;
}

.auth-divider {
  margin: 22px 0;
  display: flex;
  align-items: center;
  gap: 13px;
  color: #9da69c;
  font-size: 10px;
}

.auth-divider::before,
.auth-divider::after {
  content: "";
  flex: 1;
  height: 1px;
  background: #e9ede5;
}

.auth-divider span {
  white-space: nowrap;
}

.btn-google {
  width: 100%;
  min-height: 49px;

  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;

  border: 1px solid #e4e9e1;
  border-radius: 999px;
  background: white;
  color: #405547;

  font-size: 11px;
  font-weight: 700;

  transition:
    transform .25s ease,
    background .25s ease,
    border-color .25s ease;
}

.btn-google:hover {
  transform: translateY(-2px);
  border-color: #b9cbb1;
  background: #f8faf5;
}

.google-mark {
  color: #4285f4;
  font-family: Arial, sans-serif;
  font-size: 17px;
  font-weight: 800;
}

.form-notice {
  margin-top: 12px;
  color: #8a9788;
  font-size: 10px;
  line-height: 1.7;
}

.auth-switch {
  margin: 23px 0 0;
  color: #89948a;
  font-size: 11px;
  text-align: center;
}

.auth-switch a {
  color: #315d43;
  font-weight: 800;
}

.auth-switch a:hover {
  text-decoration: underline;
}

/* Register form is longer */

#page-register .auth-layout {
  min-height: 700px;
}

#page-register .auth-form-wrap {
  padding-top: 40px;
  padding-bottom: 40px;
}

#page-register .auth-heading {
  margin-bottom: 22px;
}

#page-register .form-stack {
  gap: 13px;
}

#page-register .form-group input {
  min-height: 45px;
}

#page-register .auth-divider {
  margin: 16px 0;
}

#page-register .auth-switch {
  margin-top: 17px;
}

/* 13. DASHBOARDS
========================================================= */

.dashboard-page,
.page-container {
  width: min(1160px, calc(100% - 48px));
  margin-inline: auto;
  padding-top: 120px;
  padding-bottom: 100px;
}

.dashboard-welcome,
.dashboard-heading {
  margin-bottom: 30px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 25px;
}

.dashboard-welcome h1,
.dashboard-heading h1 {
  margin: 13px 0 8px;
  font-size: clamp(32px, 4vw, 44px);
}

.dashboard-welcome p,
.dashboard-heading p {
  margin: 0;
  color: var(--muted);
  font-size: 12px;
}

.stats-grid,
.stat-grid {
  margin: 30px 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.stat-card {
  min-width: 0;
  padding: 21px;
  border: 1px solid var(--line);
  border-radius: 18px;
  background: white;
  transition: transform .3s ease, box-shadow .3s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-sm);
}

.stat-card-accent {
  background: #e8efe3;
}

.stat-card small,
.stat-label {
  color: #889589;
  font-size: 10px;
  font-weight: 700;
}

.stat-card strong {
  display: block;
  margin: 11px 0 5px;
  color: var(--ink);
  font-family: var(--font-heading);
  font-size: 31px;
  font-weight: 800;
}

.stat-card span {
  color: #9aa39a;
  font-size: 9px;
}

.dashboard-section {
  margin-top: 35px;
}

.section-heading-row,
.panel-heading {
  margin-bottom: 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.section-heading-row h2,
.panel-heading h2 {
  margin: 8px 0 0;
  font-size: 21px;
}

.section-heading-row a,
.panel-heading a {
  color: #698267;
  font-size: 11px;
  font-weight: 700;
}

.application-list,
.table-list {
  display: flex;
  flex-direction: column;
}

.application-row,
.table-row {
  padding: 17px 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  align-items: center;
  gap: 18px;
  border-top: 1px solid #edf0e9;
}

.application-row strong,
.application-row small,
.table-row strong,
.table-row small {
  display: block;
}

.application-row strong,
.table-row strong {
  color: var(--ink);
  font-size: 12px;
}

.application-row small,
.table-row small {
  margin-top: 5px;
  color: #929b91;
  font-size: 10px;
  line-height: 1.5;
}

.status-badge,
.status {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 7px 10px;
  border-radius: 999px;
  background: #eef1ed;
  color: #68766a;
  font-size: 9px;
  font-weight: 800;
  white-space: nowrap;
}

.status-badge.submitted,
.status.submitted {
  background: #edf1f4;
  color: #617b8b;
}

.status-badge.under-review,
.status.under-review {
  background: #f6f0df;
  color: #9a7d3f;
}

.status-badge.interview,
.status.interview {
  background: #e9eff8;
  color: #627da4;
}

.status-badge.accepted,
.status.accepted {
  background: #e6f1e8;
  color: #56805f;
}

.status-badge.rejected,
.status.rejected {
  background: #f7e9e7;
  color: #a46d65;
}

.status-badge.revision-required,
.status.revision-required {
  background: #f4eaf5;
  color: #936a99;
}

.dashboard-columns {
  display: grid;
  grid-template-columns: 1.65fr 1fr;
  align-items: start;
  gap: 18px;
}

.panel {
  min-width: 0;
  margin-bottom: 18px;
  padding: 25px;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: white;
  box-shadow: 0 5px 20px rgba(32,62,43,.025);
}

.quick-panel {
  background: #eaf0e5;
}

.quick-panel h2 {
  margin: 15px 0 9px;
  font-size: 23px;
}

.quick-panel p {
  color: #849184;
  font-size: 12px;
}

.quick-panel .btn {
  width: 100%;
  margin-top: 12px;
}

.quick-panel .btn-light {
  background: #dce7d9;
}

.page-intro {
  margin-bottom: 30px;
}

.page-intro h1 {
  margin: 13px 0 10px;
  font-size: 42px;
}

.page-intro p {
  color: var(--muted);
  font-size: 13px;
}

/* 14. PROFILE & SETTINGS
========================================================= */

.settings-layout {
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

.settings-aside,
.settings-main {
  padding: 27px;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: white;
}

.settings-aside {
  background: #eaf0e5;
}

.profile-avatar {
  width: 60px;
  height: 60px;
  margin-bottom: 18px;
  display: grid;
  place-items: center;
  border-radius: 20px;
  background: white;
  color: #698267;
  font-size: 27px;
}

.settings-aside h3 {
  font-size: 18px;
}

.settings-aside p {
  color: #839084;
  font-size: 12px;
}

.settings-main .form-stack {
  max-width: 600px;
}

/* 15. INTERNSHIP DETAIL
========================================================= */

.detail-wrap {
  max-width: 960px;
  padding-top: 125px;
  padding-bottom: 100px;
}

.back-link {
  display: inline-flex;
  margin-bottom: 20px;
  color: #718675;
  font-size: 11px;
  font-weight: 800;
}

.back-link:hover {
  color: var(--deep);
}

.detail-card {
  padding: 38px;
  border: 1px solid var(--line);
  border-radius: 24px;
  background: white;
  box-shadow: var(--shadow-sm);
}

.detail-card h1 {
  margin: 20px 0 10px;
  font-size: 40px;
}

.detail-card h3 {
  color: #78887a;
  font-size: 16px;
}

.detail-section {
  margin-top: 28px;
}

.detail-section h2 {
  margin-bottom: 10px;
  font-size: 18px;
}

.detail-section p {
  color: #818c82;
  font-size: 13px;
  line-height: 1.9;
}

.detail-card > .btn {
  margin-top: 30px;
}

/* 16. APPLY FORM
========================================================= */

.apply-wrap {
  max-width: 780px;
  padding-top: 120px;
  padding-bottom: 100px;
}

.apply-wrap .panel {
  padding: 30px;
}

.apply-job-title {
  margin-bottom: 25px;
  padding: 18px;
  border-radius: 15px;
  background: #eef3e9;
}

.apply-job-title h3 {
  margin: 0 0 5px;
  font-size: 16px;
}

.apply-job-title p {
  margin: 0;
  color: #849184;
  font-size: 11px;
}

.field-hint,
.field-help {
  color: #929b91;
  font-size: 10px;
  font-weight: 400;
  line-height: 1.6;
}

.form-actions {
  margin-top: 8px;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

/* 17. ADMIN DASHBOARD
========================================================= */

.admin-job-list,
.admin-list {
  display: flex;
  flex-direction: column;
}

.admin-item,
.admin-row {
  padding: 17px 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 18px;
  border-top: 1px solid #edf0e9;
}

.admin-item-info strong,
.admin-item-info small,
.admin-row b,
.admin-row small {
  display: block;
}

.admin-item-info strong,
.admin-row b {
  color: var(--ink);
  font-size: 12px;
}

.admin-item-info small,
.admin-row small {
  margin-top: 5px;
  color: #929b91;
  font-size: 10px;
}

.admin-item-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 9px;
}

.admin-item-actions select,
.admin-row select {
  min-height: 38px;
  padding: 0 10px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: #fafbf8;
  color: #647365;
  font-size: 10px;
}

.admin-item .btn,
.admin-row button {
  min-height: 37px;
  padding: 0 14px;
  font-size: 10px;
}

/* 18. FOOTER
========================================================= */

.site-footer {
  padding: 55px 0 22px;
  border-top: 1px solid rgba(45,72,53,.08);
  background: #eeefe8;
}

.footer-inner {
  width: min(1160px, calc(100% - 48px));
  margin-inline: auto;
  padding-bottom: 43px;

  display: grid;
  grid-template-columns: 1.5fr .8fr .8fr 1.2fr;
  gap: 36px;
}

.footer-brand .brand {
  margin-bottom: 16px;
}

.brand-symbol {
  width: 34px;
  height: 34px;
  display: inline-grid;
  place-items: center;
  border-radius: 11px;
  background: var(--deep);
  color: white;
  font-family: var(--font-heading);
  font-weight: 800;
}

.brand-dot {
  color: var(--sage);
}

.footer-brand p,
.footer-note p {
  color: #8a9389;
  font-size: 11px;
  line-height: 1.8;
}

.footer-column {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 13px;
}

.footer-column strong {
  margin-bottom: 4px;
  color: var(--ink);
  font-size: 11px;
}

.footer-column a {
  color: #7d887d;
  font-size: 11px;
}

.footer-column a:hover {
  color: var(--deep);
}

.footer-note .eyebrow {
  margin-bottom: 13px;
}

.footer-bottom {
  width: min(1160px, calc(100% - 48px));
  margin-inline: auto;
  padding-top: 18px;
  border-top: 1px solid #dfe3d9;

  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;

  color: #9aa298;
  font-size: 9px;
}

/* 19. NOT FOUND
========================================================= */

.not-found-page {
  min-height: 75vh;
  padding: 120px 24px 80px;
  display: none;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.not-found-page.active {
  display: flex;
}

.not-found-content {
  max-width: 600px;
}

.not-found-number {
  display: block;
  margin-bottom: 10px;
  color: #dce8d9;
  font-family: var(--font-heading);
  font-size: clamp(90px, 15vw, 160px);
  font-weight: 800;
  line-height: 1;
}

.not-found-content h1 {
  margin: 18px 0;
  font-size: 39px;
}

.not-found-content p {
  margin-bottom: 25px;
  color: var(--muted);
  font-size: 13px;
}

/* 20. TOAST
========================================================= */

.toast {
  position: fixed;
  z-index: 20000;
  left: 50%;
  bottom: 28px;

  max-width: calc(100% - 32px);
  padding: 14px 21px;

  border: 1px solid rgba(255,255,255,.15);
  border-radius: 999px;

  background: #203f30;
  color: white;

  box-shadow: var(--shadow-md);

  font-size: 11px;
  text-align: center;

  opacity: 0;
  visibility: hidden;
  pointer-events: none;

  transform: translate(-50%, 15px);

  transition:
    opacity .25s ease,
    visibility .25s ease,
    transform .25s ease;
}

.toast.show {
  opacity: 1;
  visibility: visible;
  transform: translate(-50%, 0);
}

/* 21. MODAL
========================================================= */

/* The modal must start hidden.
   JS opens it by removing the .hidden class. */

.modal.hidden {
  display: none !important;
}

.modal {
  position: fixed;
  z-index: 15000;
  inset: 0;
  padding: 22px;

  display: grid;
  place-items: center;

  overflow-y: auto;
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(19, 38, 28, .42);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}

.modal-dialog,
.modal-card {
  width: min(520px, 100%);
  max-height: 90vh;
  overflow-y: auto;

  position: relative;
  z-index: 1;

  padding: 32px;
  border: 1px solid rgba(255,255,255,.85);
  border-radius: 23px;

  background: var(--white);
  box-shadow: var(--shadow-lg);
}

.modal-close {
  width: 35px;
  height: 35px;
  position: absolute;
  top: 13px;
  right: 13px;

  display: grid;
  place-items: center;

  border: 0;
  border-radius: 50%;
  background: #f0f2eb;
  color: #657365;
  font-size: 21px;
}

.modal-content {
  padding-top: 12px;
}

.modal-content h2 {
  margin-bottom: 10px;
  font-size: 24px;
}

.modal-content .form {
  margin-top: 20px;
}

/* 22. LOGOUT CONFIRMATION POPUP
========================================================= */

#logoutConfirmOverlay {
  position: fixed;
  inset: 0;
  z-index: 25000;

  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;

  background: rgba(20, 35, 25, .5);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);

  animation: fadeIn .25s ease;
}

.logout-confirm-card {
  width: 100%;
  max-width: 390px;
  padding: 35px 28px;

  border-radius: 23px;
  background: var(--cream);
  color: var(--ink);
  text-align: center;
  box-shadow: var(--shadow-lg);

  animation: authEnter .3s ease;
}

.logout-icon {
  width: 65px;
  height: 65px;
  margin: 0 auto 20px;

  display: grid;
  place-items: center;

  border-radius: 50%;
  background: #e3e9dc;
  font-size: 28px;
}

.logout-confirm-card h2 {
  margin-bottom: 12px;
  font-size: 25px;
}

.logout-confirm-card p {
  max-width: 280px;
  margin: 0 auto 28px;
  color: #777f75;
  font-size: 13px;
}

.logout-actions {
  display: flex;
  gap: 12px;
}

.logout-actions button {
  min-height: 44px;
  flex: 1;
  border: 0;
  border-radius: 11px;
  font-size: 12px;
  font-weight: 700;
}

.logout-cancel-btn {
  background: #e3e8dc;
  color: var(--ink);
}

.logout-confirm-btn {
  background: var(--deep);
  color: white;
}

/* 23. MOTION
========================================================= */

@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(25px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes visualReveal {
  from {
    opacity: 0;
    transform: translateY(35px) scale(.96);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes authEnter {
  from {
    opacity: 0;
    transform: translateY(25px) scale(.985);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes headingReveal {
  from {
    opacity: 0;
    transform: translateY(22px);
    clip-path: inset(0 0 35% 0);
  }
  to {
    opacity: 1;
    transform: translateY(0);
    clip-path: inset(0);
  }
}

@keyframes cardFloat {
  0%, 100% {
    transform: translateY(0) rotate(-1deg);
  }
  50% {
    transform: translateY(-11px) rotate(0deg);
  }
}

@keyframes noteFloat {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-12px);
  }
}

@keyframes glowBreath {
  0%, 100% {
    transform: scale(1);
    opacity: .75;
  }
  50% {
    transform: scale(1.07);
    opacity: 1;
  }
}

@keyframes barGrow {
  from {
    transform: scaleY(.05);
    opacity: .2;
  }
  to {
    transform: scaleY(1);
    opacity: 1;
  }
}

@keyframes orbitSlow {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes orbitReverse {
  from { transform: rotate(360deg); }
  to { transform: rotate(0deg); }
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* 24. RESPONSIVE — TABLET
========================================================= */

@media (max-width: 950px) {
  .hero {
    min-height: auto;
    grid-template-columns: 1fr;
    gap: 35px;
    padding-top: 135px;
  }

  .hero-copy {
    text-align: center;
  }

  .hero-copy h1,
  .hero-copy .lead {
    margin-left: auto;
    margin-right: auto;
  }

  .hero-actions,
  .hero-proof,
  .hero-decoration {
    justify-content: center;
  }

  .hero-visual {
    width: min(100%, 650px);
    margin-inline: auto;
  }

  .feature-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .auth-layout {
    max-width: 720px;
    grid-template-columns: .9fr 1.1fr;
  }

  .auth-visual {
    padding: 35px;
  }

  .auth-form-wrap {
    padding: 42px 34px;
  }

  .job-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .footer-inner {
    grid-template-columns: 1.3fr 1fr 1fr;
  }

  .footer-note {
    grid-column: 1 / -1;
  }
}

/* 25. RESPONSIVE — MOBILE
========================================================= */

@media (max-width: 680px) {
  .container,
  .page-container {
    width: calc(100% - 32px);
  }

  /* Mobile floating pill */

  .site-header {
    top: 11px;
    width: calc(100% - 26px);
    min-height: 62px;
    padding: 8px 12px 8px 17px;
  }

  .brand {
    font-size: 17px;
  }

  .brand-mark {
    width: 37px;
    height: 37px;
    flex-basis: 37px;
    border-radius: 12px;
    font-size: 21px;
  }

  .mobile-toggle {
    display: inline-flex;
  }

  .main-nav {
    display: none;

    position: absolute;
    top: calc(100% + 11px);
    left: 0;
    right: 0;

    padding: 13px;
    border: 1px solid rgba(255,255,255,.8);
    border-radius: 22px;

    background: rgba(250,251,246,.92);

    box-shadow: var(--shadow-md);

    backdrop-filter: blur(22px);
    -webkit-backdrop-filter: blur(22px);

    flex-direction: column;
    align-items: stretch;
    gap: 4px;
  }

  .main-nav.open {
    display: flex;
  }

  .main-nav a,
  .text-button {
    width: 100%;
    min-height: 43px;
    justify-content: center;
  }

  .main-nav .nav-cta {
    margin: 5px 0 0;
  }

  .site-header.is-scrolled {
    top: 11px;
    width: 62px;
    min-height: 62px;
    padding: 7px;
  }

  /* Hero */

  .hero {
    min-height: auto;
    padding-top: 115px;
    padding-bottom: 65px;
    gap: 30px;
  }

  .hero-copy h1 {
    font-size: clamp(39px, 11vw, 52px);
    letter-spacing: -2.6px;
  }

  .hero-copy .lead {
    font-size: 13px;
  }

  .hero-actions {
    gap: 9px;
  }

  .hero-actions .btn {
    padding-inline: 16px;
    font-size: 10px;
  }

  .hero-proof {
    flex-wrap: wrap;
    font-size: 10px;
  }

  .hero-visual {
    min-height: 370px;
  }

  .visual-glow {
    width: 290px;
    height: 290px;
  }

  .visual-orbit {
    width: 310px;
    height: 310px;
  }

  .dashboard-card {
    width: min(100%, 420px);
    padding: 18px;
    border-radius: 20px;
  }

  .mini-stats {
    gap: 8px;
    margin: 17px 0;
  }

  .mini-stats > div {
    padding: 12px;
  }

  .mini-stats strong {
    font-size: 25px;
  }

  .chart-area {
    padding: 12px;
  }

  .floating-note {
    right: 0;
    bottom: 0;
    padding: 10px 12px;
  }

  .note-top {
    top: 0;
    left: 0;
    bottom: auto;
  }

  .visual-caption {
    display: none;
  }

  /* Sections */

  .trust-inner {
    min-height: auto;
    padding: 22px 0;
    flex-wrap: wrap;
    justify-content: center;
    gap: 15px 23px;
  }

  .trust-inner > span {
    width: 100%;
    text-align: center;
  }

  .trust-inner b {
    font-size: 11px;
  }

  .section {
    padding-top: 65px;
    padding-bottom: 70px;
  }

  .section-heading {
    display: block;
  }

  .section-heading h2 {
    font-size: 32px;
  }

  .section-heading > p {
    margin-top: 16px;
  }

  .feature-grid,
  .steps-grid,
  .about-layout,
  .dashboard-columns {
    grid-template-columns: 1fr;
  }

  .feature-card {
    min-height: 220px;
  }

  .cta-band {
    padding: 50px 0;
  }

  .cta-inner {
    align-items: flex-start;
    flex-direction: column;
  }

  .cta-inner h2 {
    font-size: 32px;
  }

  /* About */

  .page-hero {
    padding-top: 105px;
    padding-bottom: 40px;
  }

  .page-hero h1,
  .page-top h1 {
    font-size: 42px;
    letter-spacing: -2px;
  }

  .about-layout {
    gap: 35px;
    padding-bottom: 65px;
  }

  .about-image {
    min-height: 330px;
  }

  .about-image-inner {
    min-height: 270px;
  }

  /* Opportunities */

  .page-top {
    padding-top: 105px;
    padding-bottom: 30px;
  }

  .filter-row {
    flex-wrap: wrap;
  }

  .search-box {
    flex: 1 1 100%;
  }

  .filter-row select {
    min-width: 0;
    flex: 1;
    min-height: 45px;
  }

  .job-grid {
    grid-template-columns: 1fr;
  }

  .results-head {
    align-items: flex-start;
    flex-direction: column;
    gap: 6px;
  }

  /* Auth */

  .page.auth-page {
    padding: 100px 12px 40px;
    align-items: flex-start;
  }

  .auth-layout {
    width: 100%;
    grid-template-columns: 1fr;
    border-radius: 23px;
  }

  .auth-visual {
    min-height: 280px;
    padding: 30px;
  }

  .auth-visual h1 {
    font-size: 39px;
    letter-spacing: -2.2px;
  }

  .auth-visual p {
    font-size: 12px;
  }

  .auth-decoration {
    margin-top: 22px;
  }

  .decoration-card {
    padding: 12px;
  }

  .auth-form-wrap {
    padding: 34px 24px;
  }

  .auth-heading {
    margin-bottom: 23px;
  }

  .auth-heading h2 {
    font-size: 30px;
  }

  #page-register .auth-form-wrap {
    padding: 30px 22px;
  }

  #page-register .auth-layout {
    min-height: auto;
  }

  /* Dashboard */

  .dashboard-page,
  .page-container {
    padding-top: 105px;
    padding-bottom: 65px;
  }

  .dashboard-heading,
  .dashboard-welcome {
    align-items: flex-start;
    flex-direction: column;
  }

  .dashboard-heading h1,
  .dashboard-welcome h1 {
    font-size: 33px;
  }

  .stats-grid,
  .stat-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px;
  }

  .stat-card {
    padding: 15px;
  }

  .stat-card strong {
    font-size: 26px;
  }

  .panel {
    padding: 18px;
  }

  .table-row,
  .application-row {
    grid-template-columns: 1fr auto;
    gap: 10px;
  }

  .table-row > small:last-child {
    grid-column: 1 / -1;
  }

  .settings-layout {
    grid-template-columns: 1fr;
  }

  /* Detail and apply */

  .detail-wrap,
  .apply-wrap {
    padding-top: 105px;
    padding-bottom: 65px;
  }

  .detail-card,
  .apply-wrap .panel {
    padding: 22px;
  }

  .detail-card h1 {
    font-size: 30px;
  }

  .form-actions {
    flex-direction: column-reverse;
  }

  .form-actions .btn {
    width: 100%;
  }

  .admin-item,
  .admin-row {
    grid-template-columns: 1fr;
  }

  .admin-item-actions {
    justify-content: flex-start;
  }

  /* Footer */

  .footer-inner {
    grid-template-columns: 1fr 1fr;
    gap: 27px;
  }

  .footer-brand,
  .footer-note {
    grid-column: 1 / -1;
  }

  .footer-bottom {
    align-items: flex-start;
    flex-direction: column;
  }

  .not-found-content h1 {
    font-size: 31px;
  }
}

/* 26. REDUCED MOTION ACCESSIBILITY
========================================================= */

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    scroll-behavior: auto !important;
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
  }
}
/* MODAL MUST NEVER BLOCK THE PAGE WHEN CLOSED */

#modal.hidden,
#modal[aria-hidden="true"] {
  display: none !important;
  visibility: hidden !important;
  opacity: 0 !important;
  pointer-events: none !important;
}

#modal:not(.hidden)[aria-hidden="false"] {
  display: grid;
  visibility: visible;
  opacity: 1;
}
/* APPLY PAGE — SPACING REFINEMENT */

#page-apply.dashboard-page {
  padding-top: 0;
}

#page-apply .page-container {
  width: min(900px, calc(100% - 48px));
  padding-top: 65px;
  padding-bottom: 85px;
}

#page-apply .page-intro {
  margin-bottom: 24px;
}

#page-apply .page-intro h1 {
  margin: 12px 0 9px;
}

#page-apply .apply-card {
  padding: 27px;
  border: 1px solid #e6e9df;
  border-radius: 22px;
  background: #fffef9;
  box-shadow: 0 15px 40px rgba(32, 62, 43, .07);
}

#page-apply .apply-job-summary {
  margin-bottom: 22px;
  padding: 18px 20px;
  border-radius: 15px;
  background: #edf2e8;
}

#page-apply .apply-job-summary h2 {
  margin: 8px 0 0;
  font-size: 22px;
}

#page-apply .form-stack {
  gap: 17px;
}


/* General reveal animation */

#page-home .scroll-reveal {
  opacity: 0;
  transform: translateY(34px);

  transition:
    opacity .75s cubic-bezier(.2,.8,.2,1),
    transform .75s cubic-bezier(.2,.8,.2,1);

  transition-delay: var(--reveal-delay, 0ms);
  will-change: opacity, transform;
}

#page-home .scroll-reveal.is-visible {
  opacity: 1;
  transform: translateY(0);
}

/* Section heading */

#page-home .section-heading.scroll-reveal {
  transform: translateY(28px);
}

#page-home .section-heading.scroll-reveal.is-visible {
  transform: translateY(0);
}

/* Feature cards */

#page-home .feature-card.scroll-reveal {
  transition:
    opacity .75s cubic-bezier(.2,.8,.2,1),
    transform .75s cubic-bezier(.2,.8,.2,1),
    box-shadow .3s ease,
    border-color .3s ease;
}

#page-home .feature-card.scroll-reveal.is-visible:hover {
  transform: translateY(-6px);
}

/* Text inside the cards appears one after another */

#page-home .feature-card .feature-number,
#page-home .feature-card .feature-icon,
#page-home .feature-card h3,
#page-home .feature-card p,
#page-home .feature-card .inline-link {
  opacity: 0;
  transform: translateY(12px);

  transition:
    opacity .55s ease,
    transform .55s cubic-bezier(.2,.8,.2,1);
}

#page-home .feature-card.is-visible .feature-number {
  opacity: 1;
  transform: translateY(0);
  transition-delay: 100ms;
}

#page-home .feature-card.is-visible .feature-icon {
  opacity: 1;
  transform: translateY(0);
  transition-delay: 170ms;
}

#page-home .feature-card.is-visible h3 {
  opacity: 1;
  transform: translateY(0);
  transition-delay: 240ms;
}

#page-home .feature-card.is-visible p {
  opacity: 1;
  transform: translateY(0);
  transition-delay: 310ms;
}

#page-home .feature-card.is-visible .inline-link {
  opacity: 1;
  transform: translateY(0);
  transition-delay: 380ms;
}

/* Trust strip text */

#page-home .trust-inner > *.scroll-reveal {
  transform: translateY(16px);
}

/* CTA reveal */

#page-home .cta-inner > * {
  transition-delay: var(--reveal-delay, 0ms);
}

/* Mobile adjustments */

@media (max-width: 680px) {
  #page-home .scroll-reveal {
    transform: translateY(22px);
  }
}

/* Accessibility */

@media (prefers-reduced-motion: reduce) {
  #page-home .scroll-reveal,
  #page-home .feature-card .feature-number,
  #page-home .feature-card .feature-icon,
  #page-home .feature-card h3,
  #page-home .feature-card p,
  #page-home .feature-card .inline-link {
    opacity: 1 !important;
    transform: none !important;
    transition: none !important;
  }
}

/* Initial state */
#page-home .it-reveal {
  opacity: 0;
  transform: translate3d(0, 38px, 0);

  transition:
    opacity .85s cubic-bezier(.2,.8,.2,1),
    transform .85s cubic-bezier(.2,.8,.2,1);

  transition-delay: var(--it-delay, 0ms);
  will-change: opacity, transform;
}

/* Visible state */
#page-home .it-reveal.it-visible {
  opacity: 1;
  transform: translate3d(0, 0, 0);
}

/* Feature cards: reveal contents sequentially */
#page-home .feature-card.it-reveal .feature-number,
#page-home .feature-card.it-reveal .feature-icon,
#page-home .feature-card.it-reveal h3,
#page-home .feature-card.it-reveal p,
#page-home .feature-card.it-reveal .inline-link {
  opacity: 0;
  transform: translateY(16px);

  transition:
    opacity .55s ease,
    transform .55s cubic-bezier(.2,.8,.2,1);
}

#page-home .feature-card.it-reveal.it-visible .feature-number {
  opacity: 1;
  transform: translateY(0);
  transition-delay: 100ms;
}

#page-home .feature-card.it-reveal.it-visible .feature-icon {
  opacity: 1;
  transform: translateY(0);
  transition-delay: 190ms;
}

#page-home .feature-card.it-reveal.it-visible h3 {
  opacity: 1;
  transform: translateY(0);
  transition-delay: 280ms;
}

#page-home .feature-card.it-reveal.it-visible p {
  opacity: 1;
  transform: translateY(0);
  transition-delay: 370ms;
}

#page-home .feature-card.it-reveal.it-visible .inline-link {
  opacity: 1;
  transform: translateY(0);
  transition-delay: 460ms;
}

/* Hover remains active after reveal */
#page-home .feature-card.it-reveal.it-visible:hover {
  transform: translateY(-6px);
}

/* Reduced motion accessibility */
@media (prefers-reduced-motion: reduce) {
  #page-home .it-reveal,
  #page-home .feature-card .feature-number,
  #page-home .feature-card .feature-icon,
  #page-home .feature-card h3,
  #page-home .feature-card p,
  #page-home .feature-card .inline-link {
    opacity: 1 !important;
    transform: none !important;
    transition: none !important;
  }
}


/* =========================================================
   INTERNTRACK — REPEATABLE SCROLL REVEALS
========================================================= */

#page-home .it-reveal,
#page-about .it-reveal,
#page-opportunities .it-reveal {
  opacity: 0;
  transition:
    opacity .75s cubic-bezier(.2,.8,.2,1),
    transform .75s cubic-bezier(.2,.8,.2,1);
  transition-delay: var(--it-delay, 0ms);
  will-change: opacity, transform;
}

/* Different entrance directions */

.it-from-bottom {
  transform: translate3d(0, 38px, 0);
}

.it-from-left {
  transform: translate3d(-42px, 0, 0);
}

.it-from-right {
  transform: translate3d(42px, 0, 0);
}

.it-from-scale {
  transform: translate3d(0, 24px, 0) scale(.94);
}

.it-from-tilt {
  transform: perspective(1000px) translateY(28px) rotateY(8deg);
}

/* Visible state */

.it-reveal.it-visible {
  opacity: 1;
  transform: translate3d(0, 0, 0) scale(1) rotateY(0);
}

/* Keep feature card hover effect */

#page-home .feature-card.it-reveal.it-visible:hover {
  transform: translateY(-6px);
}

/* Sequential content inside Home feature cards */

#page-home .feature-card.it-reveal .feature-number,
#page-home .feature-card.it-reveal .feature-icon,
#page-home .feature-card.it-reveal h3,
#page-home .feature-card.it-reveal p,
#page-home .feature-card.it-reveal .inline-link {
  opacity: 0;
  transform: translateY(14px);
  transition:
    opacity .5s ease,
    transform .5s cubic-bezier(.2,.8,.2,1);
}

#page-home .feature-card.it-reveal.it-visible .feature-number,
#page-home .feature-card.it-reveal.it-visible .feature-icon,
#page-home .feature-card.it-reveal.it-visible h3,
#page-home .feature-card.it-reveal.it-visible p,
#page-home .feature-card.it-reveal.it-visible .inline-link {
  opacity: 1;
  transform: translateY(0);
}

#page-home .feature-card.it-reveal.it-visible .feature-number {
  transition-delay: 80ms;
}

#page-home .feature-card.it-reveal.it-visible .feature-icon {
  transition-delay: 150ms;
}

#page-home .feature-card.it-reveal.it-visible h3 {
  transition-delay: 220ms;
}

#page-home .feature-card.it-reveal.it-visible p {
  transition-delay: 290ms;
}

#page-home .feature-card.it-reveal.it-visible .inline-link {
  transition-delay: 360ms;
}

/* =========================================================
   OPPORTUNITIES — INTERACTIVE CARD GLOW
========================================================= */

#page-opportunities .job-card {
  position: relative;
  isolation: isolate;
  overflow: hidden;

  transform-style: preserve-3d;
  transform: perspective(1000px) translateY(0);

  transition:
    transform .25s ease,
    box-shadow .3s ease,
    border-color .3s ease;

  --pointer-x: 50%;
  --pointer-y: 50%;
  --tilt-x: 0deg;
  --tilt-y: 0deg;
}

#page-opportunities .job-card::before {
  content: "";
  position: absolute;
  z-index: 0;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;

  background: radial-gradient(
    280px circle at var(--pointer-x) var(--pointer-y),
    rgba(166, 195, 145, .29),
    rgba(210, 224, 197, .12) 35%,
    transparent 72%
  );

  opacity: 0;
  transition: opacity .3s ease;
}

#page-opportunities .job-card > * {
  position: relative;
  z-index: 1;
}

@media (hover: hover) and (pointer: fine) {
  #page-opportunities .job-card:hover {
    transform:
      perspective(1000px)
      translateY(-6px)
      rotateX(var(--tilt-x))
      rotateY(var(--tilt-y));

    border-color: #b9cdb0;

    box-shadow:
      0 20px 45px rgba(32, 62, 43, .11),
      0 0 0 1px rgba(160, 190, 145, .12);
  }

  #page-opportunities .job-card:hover::before {
    opacity: 1;
  }
}

/* =========================================================
   ABOUT — VISUAL DEPTH
========================================================= */

#page-about .about-image {
  transform-origin: center;
}

#page-about .about-image.it-reveal.it-visible {
  animation: aboutImageSettle .85s cubic-bezier(.2,.8,.2,1) both;
}

#page-about .steps-grid > div {
  transform-origin: center bottom;
}

#page-about .steps-grid > div.it-reveal.it-visible {
  transition:
    opacity .75s ease,
    transform .75s cubic-bezier(.2,.8,.2,1),
    box-shadow .3s ease;
}

#page-about .steps-grid > div.it-reveal.it-visible:hover {
  transform: translateY(-5px);
}

/* Small screen adjustments */

@media (max-width: 680px) {
  .it-from-left {
    transform: translate3d(-22px, 0, 0);
  }

  .it-from-right {
    transform: translate3d(22px, 0, 0);
  }

  .it-from-bottom {
    transform: translate3d(0, 24px, 0);
  }
}

/* Accessibility */

@media (prefers-reduced-motion: reduce) {
  .it-reveal,
  .it-reveal.it-visible,
  #page-home .feature-card .feature-number,
  #page-home .feature-card .feature-icon,
  #page-home .feature-card h3,
  #page-home .feature-card p,
  #page-home .feature-card .inline-link {
    opacity: 1 !important;
    transform: none !important;
    transition: none !important;
    animation: none !important;
  }
}

@keyframes aboutImageSettle {
  from {
    filter: saturate(.75);
  }
  to {
    filter: saturate(1);
  }
}
/* =========================================================
   FIX — REVEAL VISIBILITY SPECIFICITY
========================================================= */

#page-home .it-reveal.it-visible,
#page-about .it-reveal.it-visible,
#page-opportunities .it-reveal.it-visible {
  opacity: 1;
}

/* InternTrack approval workflow */
#adminModeration .admin-item{display:flex;justify-content:space-between;gap:18px;align-items:center;padding:18px;border:1px solid var(--line,#e7e7e2);border-radius:16px;margin:12px 0;background:#fff}
#adminModeration .admin-item-info{display:grid;gap:6px;min-width:0}
#adminModeration .admin-item-actions{display:flex;gap:8px;flex-wrap:wrap}
#adminModeration .admin-item-info small{overflow-wrap:anywhere}
@media(max-width:700px){#adminModeration .admin-item{align-items:flex-start;flex-direction:column}}


/* Role-specific workspaces */
.role-dashboard-layout{display:grid;grid-template-columns:250px minmax(0,1fr);gap:34px;align-items:start;max-width:1440px!important}
.role-sidebar{position:sticky;top:28px;min-height:620px;background:#fff;border:1px solid rgba(31,62,49,.08);border-radius:24px;padding:26px 18px;display:flex;flex-direction:column;gap:9px;box-shadow:0 12px 35px rgba(31,62,49,.04)}
.role-sidebar-brand{display:flex;flex-direction:column;gap:5px;padding:0 12px 26px;color:#203b2e;font-size:20px}.role-sidebar-brand span,.role-sidebar-label{font-size:10px;letter-spacing:2px;font-weight:800;color:#879386}.role-sidebar-label{padding:14px 12px 5px}.role-side-link{display:flex;align-items:center;gap:13px;padding:13px 14px;border-radius:12px;text-decoration:none;color:#68736a;font-weight:650;font-size:14px;transition:.2s}.role-side-link:hover,.role-side-link.active{background:#1d4937;color:#fff}.role-dashboard-content{min-width:0}.role-dashboard-content .page-container{padding:0}.role-dashboard .dashboard-welcome{margin-top:12px}.role-dashboard .dashboard-section{scroll-margin-top:24px}
@media(max-width:900px){.role-dashboard-layout{grid-template-columns:1fr;gap:20px}.role-sidebar{position:relative;top:auto;min-height:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));padding:16px}.role-sidebar-brand,.role-sidebar-label{grid-column:1/-1}.role-sidebar-brand{padding-bottom:8px}.role-side-link{font-size:12px;padding:10px}}

/* =========================================================
   INTERNTRACK COMPANY EXPERIENCE — OPPORTUNITY EDITOR
   Visual-only refinement; existing form IDs and API flow retained.
========================================================= */
#modal .modal-dialog:has(.job-editor) {
  width: min(820px, 100%);
  max-height: min(92vh, 960px);
  padding: 0;
  overflow-x: hidden;
  border: 1px solid #e5e9df;
  border-radius: 26px;
  background: #fbfcf8;
  box-shadow: 0 32px 90px rgba(18, 43, 31, .22);
}
#modal .modal-dialog:has(.job-editor) .modal-close {
  z-index: 3;
  top: 22px;
  right: 22px;
  width: 38px;
  height: 38px;
  color: #345545;
  background: #edf2eb;
  transition: transform .2s ease, background .2s ease;
}
#modal .modal-dialog:has(.job-editor) .modal-close:hover { transform: rotate(90deg); background: #e1eadf; }
#modal .modal-content:has(.job-editor) { padding: 0; }
.job-editor { color: #1e3027; }
.job-editor-heading {
  display: flex; justify-content: space-between; align-items: flex-start; gap: 24px;
  padding: 38px 42px 30px; color: #f8faf5; background: #1d4937;
}
.job-editor-kicker { display: block; margin-bottom: 12px; color: #c6d6a0; font-size: 10px; font-weight: 800; letter-spacing: 2.2px; }
.job-editor-heading h2 { margin: 0 0 9px; color: #fff; font-size: clamp(25px, 4vw, 34px); line-height: 1.1; letter-spacing: -.9px; }
.job-editor-heading p { max-width: 470px; margin: 0; color: rgba(255,255,255,.72); font-size: 13px; line-height: 1.6; }
.job-editor-index { padding-top: 18px; color: #d6e3c4; font-size: 27px; font-weight: 750; letter-spacing: -1px; white-space: nowrap; }
.job-editor-index small { color: rgba(255,255,255,.5); font-size: 11px; letter-spacing: 1px; }
.job-editor-form { display: block; margin: 0 !important; padding: 8px 42px 34px; }
.job-form-section { padding: 25px 0 27px; border-bottom: 1px solid #e7ebe2; }
.job-form-section-title { display: flex; align-items: flex-start; gap: 14px; margin-bottom: 20px; }
.job-form-section-title > span { display: grid; width: 31px; height: 31px; flex: 0 0 31px; place-items: center; border-radius: 10px; color: #285a43; background: #e9f0e4; font-size: 11px; font-weight: 800; }
.job-form-section-title strong { display: block; color: #25382d; font-size: 14px; font-weight: 750; }
.job-form-section-title small { display: block; margin-top: 4px; color: #829087; font-size: 11px; }
.job-form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 17px 18px; padding-left: 45px; }
.job-field { display: flex; min-width: 0; flex-direction: column; gap: 8px; color: #405248; font-size: 12px; font-weight: 700; }
.job-field em { margin-left: 4px; color: #9aa69b; font-size: 9px; font-style: normal; font-weight: 600; text-transform: uppercase; letter-spacing: .5px; }
.job-field-full { grid-column: 1 / -1; }
.job-field input, .job-field select, .job-field textarea {
  width: 100%; min-height: 45px; padding: 12px 14px; border: 1px solid #dfe6dc; border-radius: 11px;
  outline: none; color: #26392e; background: #fff; font: inherit; font-size: 13px; font-weight: 450;
  box-shadow: 0 2px 5px rgba(28, 57, 39, .025); transition: border-color .18s ease, box-shadow .18s ease, background .18s ease;
}
.job-field textarea { min-height: 104px; resize: vertical; line-height: 1.6; }
.job-field input::placeholder, .job-field textarea::placeholder { color: #a4aea5; }
.job-field input:focus, .job-field select:focus, .job-field textarea:focus { border-color: #54836a; background: #fff; box-shadow: 0 0 0 3px rgba(64, 119, 83, .12); }
.job-field input[readonly] { color: #78867b; background: #f2f5ef; cursor: not-allowed; }
.job-editor-footer { display: flex; justify-content: space-between; align-items: center; gap: 20px; padding: 25px 0 0 45px; }
.job-editor-footer p { display: grid; gap: 4px; max-width: 300px; margin: 0; }
.job-editor-footer p strong { color: #405449; font-size: 11px; }
.job-editor-footer p span { color: #8b978e; font-size: 10px; line-height: 1.5; }
.job-editor-submit { display: inline-flex; align-items: center; justify-content: center; gap: 15px; min-height: 48px; padding: 0 21px; border-radius: 12px; white-space: nowrap; box-shadow: 0 7px 16px rgba(29, 73, 55, .16); }
.job-editor-submit span { font-size: 17px; transition: transform .2s ease; }
.job-editor-submit:hover span { transform: translateX(4px); }
.job-editor-submit:disabled { opacity: .65; cursor: wait; }

/* More deliberate hierarchy on the company workspace */
.company-role-dashboard .role-dashboard-content { padding-bottom: 55px; }
.company-role-dashboard .dashboard-welcome { align-items: flex-end; margin: 8px 0 30px; padding: 34px 36px; border: 1px solid #e4eade; border-radius: 23px; background: linear-gradient(120deg, #f7f9f2 0%, #eef3e9 100%); }
.company-role-dashboard .dashboard-welcome .eyebrow { color: #6f866f; }
.company-role-dashboard .dashboard-welcome h1 { max-width: 650px; color: #20392c; letter-spacing: -1.4px; }
.company-role-dashboard .dashboard-welcome p { color: #78877b; }
.company-role-dashboard #companyAddJobBtn { min-height: 47px; padding: 0 20px; border-radius: 12px; box-shadow: 0 7px 17px rgba(29,73,55,.14); }
.company-role-dashboard .stats-grid { gap: 15px; }
.company-role-dashboard .stat-card { min-height: 132px; padding: 22px; border: 1px solid #e6ebe2; border-radius: 18px; background: #fff; box-shadow: 0 8px 24px rgba(31,62,49,.035); }
.company-role-dashboard .stat-card strong { color: #234b37; font-size: 31px; letter-spacing: -1px; }
.company-role-dashboard .dashboard-section { margin-top: 25px; padding: 27px; border: 1px solid #e7ebe3; border-radius: 20px; background: #fff; box-shadow: 0 8px 24px rgba(31,62,49,.025); }
.company-role-dashboard .section-heading-row { margin-bottom: 19px; }
.company-role-dashboard .section-heading-row h2 { color: #263b2f; letter-spacing: -.45px; }
.company-role-dashboard .admin-item { padding: 20px; border: 1px solid #e8ede5; border-radius: 15px; background: #fcfdfb; }
.company-role-dashboard .admin-item + .admin-item { margin-top: 12px; }
.company-role-dashboard .admin-item-info { gap: 7px; }
.company-role-dashboard .admin-item-info strong { color: #2a4033; font-size: 15px; }
.company-role-dashboard .admin-item-actions .btn { border-radius: 10px; }
@media (max-width: 640px) {
  #modal .modal-dialog:has(.job-editor) { max-height: 94vh; border-radius: 19px; }
  .job-editor-heading { padding: 30px 23px 24px; }
  .job-editor-index { font-size: 20px; }
  .job-editor-form { padding: 5px 23px 25px; }
  .job-form-grid { grid-template-columns: 1fr; padding-left: 0; }
  .job-field-full { grid-column: auto; }
  .job-editor-footer { align-items: stretch; flex-direction: column; padding-left: 0; }
  .job-editor-submit { width: 100%; }
  .company-role-dashboard .dashboard-welcome { align-items: flex-start; flex-direction: column; padding: 25px; }
  .company-role-dashboard .dashboard-section { padding: 20px; }
}

/* =========================================
   INTERNTRACK — COMPACT INTERACTIVE UPLOAD
========================================= */

.job-upload {
  --upload-green: #1d4937;
  --upload-light: #edf3eb;
  width: 100%;
  overflow: hidden;
  border: 1px solid #e4e9df;
  border-radius: 19px;
  background: #fff;
  box-shadow: 0 12px 32px rgba(29, 73, 55, .07);
  transition: border-color .35s, background .35s, box-shadow .35s;
}

.job-upload-toggle {
  width: 100%;
  min-height: 94px;
  padding: 20px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  border: 0;
  background: transparent;
  color: #233b2e;
  text-align: left;
  cursor: pointer;
}

.job-upload-copy {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.job-upload-copy strong {
  font-size: 15px;
  font-weight: 750;
}

.job-upload-copy small {
  color: #879288;
  font-size: 12px;
}

.job-upload-icon {
  display: grid;
  width: 39px;
  height: 39px;
  flex: 0 0 39px;
  place-items: center;
  border-radius: 50%;
  background: var(--upload-light);
  color: var(--upload-green);
  font-size: 23px;
  transition: transform .35s, background .3s;
}

.job-upload-toggle:hover .job-upload-icon {
  transform: rotate(90deg);
  background: #dfeadd;
}

.job-upload-toggle.is-expanded {
  border-bottom: 1px solid #e9eee6;
}

.job-upload-details {
  padding: 8px 25px 25px;
  animation: jobDetailsIn .4s ease both;
}

.job-upload-details[hidden],
.job-upload-progress[hidden] {
  display: none;
}

@keyframes jobDetailsIn {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}

.job-upload-section {
  padding: 22px 0;
  display: flex;
  flex-direction: column;
  gap: 17px;
  border-bottom: 1px solid #edf0e9;
}

.job-upload-label {
  color: #849184;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.7px;
}

.job-upload-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.job-field {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: #34493c;
  font-size: 12px;
  font-weight: 700;
}

.job-field em {
  color: #a0a99e;
  font-size: 9px;
  font-style: normal;
  font-weight: 700;
  text-transform: uppercase;
}

.job-field input,
.job-field select,
.job-field textarea {
  width: 100%;
  min-height: 47px;
  padding: 12px 14px;
  border: 1px solid #e0e7dd;
  border-radius: 11px;
  outline: none;
  background: #fbfcf9;
  color: #253b2e;
  font: inherit;
  font-size: 13px;
  box-sizing: border-box;
  transition: border-color .2s, box-shadow .2s, background .2s;
}

.job-field textarea {
  min-height: 105px;
  resize: vertical;
  line-height: 1.6;
}

.job-field input:focus,
.job-field select:focus,
.job-field textarea:focus {
  border-color: #668c70;
  background: #fff;
  box-shadow: 0 0 0 3px rgba(65, 111, 78, .1);
}

.job-upload-footer {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 12px;
  padding-top: 22px;
}

.job-upload-cancel,
.job-upload-submit {
  min-height: 44px;
  padding: 0 20px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 750;
  cursor: pointer;
  transition: transform .2s, background .2s;
}

.job-upload-cancel {
  border: 1px solid #e2e8df;
  background: #fff;
  color: #637166;
}

.job-upload-submit {
  border: 0;
  background: var(--upload-green);
  color: #fff;
}

.job-upload-submit:hover {
  transform: translateY(-2px);
  background: #285c43;
}

.job-upload-submit:disabled {
  opacity: .65;
  cursor: wait;
}

.job-upload-progress {
  padding: 21px 24px 18px;
  animation: jobDetailsIn .35s ease both;
}

.job-progress-copy {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.job-progress-copy strong {
  color: #263e30;
  font-size: 14px;
}

.job-progress-copy span {
  color: #89948a;
  font-size: 11px;
}

.job-progress-wave {
  width: 100%;
  height: 30px;
  margin-top: 12px;
  overflow: visible;
}

.job-progress-wave path {
  fill: none;
  stroke: #8b83c8;
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-dasharray: 12 8;
  animation: jobWave 1.1s linear infinite;
  transition: stroke .4s;
}

@keyframes jobWave {
  to { stroke-dashoffset: -40; }
}

.job-upload.is-success {
  border-color: #a8d9bb;
  background: #f0faf3;
  box-shadow: 0 12px 35px rgba(44, 133, 77, .09);
}

.job-upload.is-success .job-progress-copy strong {
  color: #25804b;
}

.job-upload.is-success .job-progress-copy span {
  color: #659477;
}

.job-upload.is-success .job-progress-wave path {
  stroke: #3ba76a;
  animation-duration: .6s;
}

@media (max-width: 640px) {
  .job-upload-grid {
    grid-template-columns: 1fr;
  }

  .job-upload-details {
    padding: 5px 17px 20px;
  }

  .job-upload-footer {
    flex-direction: column-reverse;
    align-items: stretch;
  }

  .job-upload-cancel,
  .job-upload-submit {
    width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .job-upload *,
  .job-upload *::before,
  .job-upload *::after {
    animation-duration: .01ms !important;
    transition-duration: .01ms !important;
  }
}

/* =========================================================
   FALLBACK: feature card text stays visible if reveal JS does not run
========================================================= */

#page-home .feature-card:not(.it-reveal) .feature-number,
#page-home .feature-card:not(.it-reveal) .feature-icon,
#page-home .feature-card:not(.it-reveal) h3,
#page-home .feature-card:not(.it-reveal) p,
#page-home .feature-card:not(.it-reveal) .inline-link {
  opacity: 1;
  transform: none;
}
