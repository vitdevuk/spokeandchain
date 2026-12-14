// Spoke & Chain sample page. No libraries: plain JavaScript.
document.documentElement.classList.add("js");

const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// 1. Mobile menu
const navToggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("nav");
navToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(open));
});
nav.addEventListener("click", (event) => {
  if (event.target.tagName === "A") {
    nav.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  }
});

// 2. "Open now" status, worked out from the opening hours table.
// Hours are [open, close] in minutes after midnight; index 0 is Sunday.
const HOURS = [null, [480, 1080], [480, 1080], [480, 1080], [480, 1080], [480, 1080], [540, 960]];

function openStatus(date) {
  const today = HOURS[date.getDay()];
  const minutes = date.getHours() * 60 + date.getMinutes();
  if (today && minutes >= today[0] && minutes < today[1]) {
    const close = today[1];
    return { open: true, text: "Open now, until " + formatTime(close) };
  }
  return { open: false, text: "Closed now. Book online any time" };
}

function formatTime(minutes) {
  return String(Math.floor(minutes / 60)).padStart(2, "0") + ":" + String(minutes % 60).padStart(2, "0");
}

const status = openStatus(new Date());
document.getElementById("status").classList.toggle("open", status.open);
document.getElementById("status-text").textContent = status.text;

// 3. 3D tilt: the hero stage and the cards lean toward the pointer.
function addTilt(element, maxDegrees, restX, restY) {
  element.addEventListener("pointermove", (event) => {
    if (!motionOn) return;
    const box = element.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    element.style.setProperty("--ry", (restY + x * maxDegrees * 2).toFixed(2) + "deg");
    element.style.setProperty("--rx", (restX - y * maxDegrees * 2).toFixed(2) + "deg");
  });
  element.addEventListener("pointerleave", () => {
    element.style.setProperty("--ry", restY + "deg");
    element.style.setProperty("--rx", restX + "deg");
  });
}

if (finePointer) {
  const scene = document.getElementById("scene");
  const stage = scene.querySelector(".stage");
  scene.addEventListener("pointermove", (event) => {
    if (!motionOn) return;
    const box = scene.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    stage.style.setProperty("--ry", (-16 + x * 26).toFixed(2) + "deg");
    stage.style.setProperty("--rx", (6 - y * 20).toFixed(2) + "deg");
  });
  scene.addEventListener("pointerleave", () => {
    stage.style.setProperty("--ry", "-16deg");
    stage.style.setProperty("--rx", "6deg");
  });
  document.querySelectorAll(".tilt").forEach((card) => addTilt(card, 7, 0, 0));
}

// 5. Sections fade in when they scroll into view. After the fade the helper classes
// and the delay are removed, so they do not slow down the hover movement of the same element.
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const item = entry.target;
        item.classList.add("in");
        observer.unobserve(item);
        setTimeout(() => {
          item.classList.remove("reveal", "in");
          item.style.transitionDelay = "";
        }, 1000);
      }
    });
  }, { threshold: 0.15 });
  revealItems.forEach((item, index) => {
    item.style.transitionDelay = (index % 4) * 80 + "ms";
    observer.observe(item);
  });
} else {
  revealItems.forEach((item) => item.classList.add("in"));
}

// 6. Price estimate: job price plus ticked extras.
const estimator = document.getElementById("estimator");
const jobSelect = document.getElementById("job");

function estimate(jobPrice, extraPrices) {
  return extraPrices.reduce((sum, price) => sum + price, jobPrice);
}

function updateEstimate() {
  const extras = [...estimator.querySelectorAll("input[type=checkbox]:checked")].map((box) => Number(box.value));
  const jobName = jobSelect.options[jobSelect.selectedIndex].text.split(",")[0];
  document.getElementById("total").textContent = estimate(Number(jobSelect.value), extras);
  document.getElementById("total-note").textContent =
    jobName + (extras.length === 0 ? ", no extras" : extras.length === 1 ? " plus 1 extra" : " plus " + extras.length + " extras");
}

estimator.addEventListener("change", updateEstimate);
updateEstimate();

// 7. Booking form: checked in the browser. This sample sends nothing.
const booking = document.getElementById("booking");
const dateInput = document.getElementById("date");
dateInput.min = new Date().toISOString().slice(0, 10);

function validate(values) {
  const errors = {};
  if (values.name.trim().length < 2) errors.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = "Please enter an email address like name@example.com.";
  if (!values.date) {
    errors.date = "Please choose a drop-off day.";
  } else if (new Date(values.date + "T00:00").getDay() === 0) {
    errors.date = "We are closed on Sundays. Please choose another day.";
  }
  return errors;
}

booking.addEventListener("submit", (event) => {
  event.preventDefault();
  const values = { name: booking.name.value, email: booking.email.value, date: booking.date.value };
  const errors = validate(values);
  ["name", "email", "date"].forEach((field) => {
    document.getElementById(field + "-error").textContent = errors[field] || "";
    booking[field].setAttribute("aria-invalid", errors[field] ? "true" : "false");
  });
  const result = document.getElementById("form-result");
  const firstError = Object.keys(errors)[0];
  if (firstError) {
    result.textContent = "";
    booking[firstError].focus();
    return;
  }
  result.textContent = "Thank you, " + values.name.trim() + ". This is a sample page, so nothing was sent.";
  booking.reset();
});

// 8. Motion: the background videos, the floating cards and the hover movement.
// Each video loads when its section comes near and plays only while visible.
// The "Pause motion" button stops all of it and the choice is remembered.
const videos = [...document.querySelectorAll(".bg-video video")];
const videoToggle = document.getElementById("video-toggle");
const nearScreen = new Set();
let motionOn = true;
try { motionOn = localStorage.getItem("spoke-motion") !== "off"; } catch (error) { /* storage blocked: keep the default */ }

function syncVideos() {
  document.documentElement.classList.toggle("motion-off", !motionOn);
  videos.forEach((video) => {
    if (motionOn && nearScreen.has(video)) {
      if (!video.getAttribute("src")) video.src = video.dataset.src;
      // If the browser refuses to start a video with sound, start it silent.
      video.play().catch(() => { video.muted = true; video.play().catch(() => {}); });
    } else {
      video.pause();
    }
  });
  videoToggle.setAttribute("aria-pressed", String(motionOn));
  document.getElementById("video-label").textContent = motionOn ? "Pause motion" : "Play motion";
}
syncVideos();

if (videos.length > 0 && "IntersectionObserver" in window) {
  const videoObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) nearScreen.add(entry.target); else nearScreen.delete(entry.target);
    });
    syncVideos();
  }, { rootMargin: "200px 0px" });
  videos.forEach((video) => videoObserver.observe(video));
  videoToggle.hidden = false;
  videoToggle.addEventListener("click", () => {
    motionOn = !motionOn;
    try { localStorage.setItem("spoke-motion", motionOn ? "on" : "off"); } catch (error) { /* storage blocked */ }
    syncVideos();
  });
}

// 9. Sound: each video carries its own sounds (the wheel, the chain, the street),
// and one quiet looping music track plays behind each video section.
// Sound is off until the visitor turns it on, because browsers do not let a page start sound by itself.
const MUSIC_VOLUME = 0.4; // soft but clearly audible; the video sounds stay on top
const SFX_VOLUME = 1;
const LOOP_BLEND = 2; // seconds in which the end of a track blends into its start
const soundToggle = document.getElementById("sound-toggle");
const viewer = document.getElementById("viewer"); // the large player of section 11
const loops = {};
let musicOn = false;
let currentTrack = "1";
let musicTimer = null;

// iPhone and iPad do not let a page change the volume, so there the tracks switch without fading.
const volumeProbe = new Audio();
volumeProbe.volume = 0.5;
const canFade = volumeProbe.volume === 0.5;

document.querySelectorAll("[data-track]").forEach((section) => {
  const pair = [new Audio(), new Audio()];
  pair.forEach((audio) => {
    audio.preload = "none";
    audio.src = "media/music-" + section.dataset.track + ".mp3?v=3";
    audio.volume = canFade ? 0 : 1;
    audio.loop = !canFade;
  });
  loops[section.dataset.track] = { pair, gains: [1, 0], active: 0, level: 0, video: section.querySelector("video") || new Audio() }; // a section may have music only
});

function approach(value, target, step) {
  return value < target ? Math.min(target, value + step) : Math.max(target, value - step);
}

// Runs ten times a second while anything is audible: fades tracks in and out
// and blends the end of the playing track into its own start.
function musicTick() {
  let audible = false;
  Object.keys(loops).forEach((id) => {
    const loop = loops[id];
    const wanted = musicOn && !document.hidden && !viewer.open && id === currentTrack;
    const live = loop.pair[loop.active];
    if (!canFade) {
      if (wanted && live.paused) live.play().catch(() => {});
      if (!wanted && !live.paused) live.pause();
      loop.video.muted = !wanted;
      audible = audible || wanted;
      return;
    }
    loop.level = approach(loop.level, wanted ? 1 : 0, 0.08);
    loop.video.volume = SFX_VOLUME * loop.level;
    loop.video.muted = loop.level === 0;
    if (wanted && live.paused) live.play().catch(() => {});
    if (wanted && live.duration && live.currentTime > live.duration - LOOP_BLEND) {
      loop.active = 1 - loop.active;
      loop.pair[loop.active].currentTime = 0;
      loop.pair[loop.active].play().catch(() => {});
    }
    loop.pair.forEach((audio, index) => {
      loop.gains[index] = approach(loop.gains[index], index === loop.active ? 1 : 0, 0.05);
      audio.volume = MUSIC_VOLUME * loop.level * loop.gains[index];
      if (audio.volume === 0 && !audio.paused) audio.pause();
    });
    audible = audible || loop.level > 0;
  });
  if (!audible) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}

function startMusicTimer() {
  if (!musicTimer) musicTimer = setInterval(musicTick, 100);
}

if (soundToggle && Object.keys(loops).length > 0) {
  soundToggle.hidden = false;
  soundToggle.addEventListener("click", () => {
    musicOn = !musicOn;
    soundToggle.setAttribute("aria-pressed", String(musicOn));
    document.getElementById("sound-label").textContent = musicOn ? "Turn sound off" : "Turn sound on";
    musicTick(); // inside the click, so the browser allows the sound to start
    startMusicTimer();
  });
  document.addEventListener("visibilitychange", startMusicTimer);

  // Sound starts by itself at the visitor's first click, tap or key press anywhere on the page.
  // Browsers allow no earlier start: scrolling alone does not unlock sound.
  const firstTouch = ["pointerdown", "touchend", "keydown"];
  const autoStart = (event) => {
    firstTouch.forEach((name) => document.removeEventListener(name, autoStart, true));
    if (!musicOn && !event.target.closest("#sound-toggle")) soundToggle.click();
  };
  firstTouch.forEach((name) => document.addEventListener(name, autoStart, true));

  // The track follows the section that covers the middle of the screen.
  if ("IntersectionObserver" in window) {
    const trackObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          currentTrack = entry.target.dataset.track;
          if (musicOn) startMusicTimer();
        }
      });
    }, { rootMargin: "-50% 0px -50% 0px" });
    document.querySelectorAll("[data-track]").forEach((section) => trackObserver.observe(section));
  }
}

// 10. Theme: Light, Dark or System (System follows the device). The choice is remembered.
const themeButtons = document.querySelectorAll("[data-theme-choice]");
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
let themeChoice = "system";
try { themeChoice = localStorage.getItem("spoke-theme") || "system"; } catch (error) { /* storage blocked: keep System */ }

function applyTheme() {
  const dark = themeChoice === "dark" || (themeChoice === "system" && darkQuery.matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  themeButtons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.themeChoice === themeChoice)));
}

themeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    themeChoice = button.dataset.themeChoice;
    try { localStorage.setItem("spoke-theme", themeChoice); } catch (error) { /* storage blocked */ }
    applyTheme();
  });
});
darkQuery.addEventListener("change", applyTheme);
applyTheme();

// 11. Small pictures: a click opens the scene large, with its own sound and music.
const viewerVideo = document.getElementById("viewer-video");
const viewerMusic = new Audio();
viewerMusic.loop = true;

document.querySelectorAll("[data-clip]").forEach((button) => {
  button.addEventListener("click", () => {
    const number = button.dataset.clip;
    viewerVideo.poster = "media/poster-" + number + ".jpg";
    viewerVideo.src = number === "3" ? "media/xmas-6187339.mp4" : "media/loop-" + number + ".mp4";
    viewerVideo.muted = false;
    const xmas = { 11: "5932790", 12: "5914839", 13: "5943990", 17: "6059583", 10: "5750727", 14: "5944039", 16: "6188646", 18: "6188647", 4: "5914894", 5: "5914895", 6: "5943990", 7: "6059583", 8: "10448525", 9: "3275323", 15: "5914892" };
      if (Number(number) >= 4) viewerVideo.src = xmas[number] ? "media/xmas-" + xmas[number] + ".mp4" : "media/clip-" + number + ".mp4";
    viewerMusic.src = "media/music-" + (button.dataset.music || number) + ".mp3?v=3";
    viewerMusic.volume = MUSIC_VOLUME;
    viewer.showModal();
    startMusicTimer(); // fades out the sound of the page behind
    viewerVideo.play().catch(() => {});
    viewerMusic.play().catch(() => {});
  });
});
viewer.addEventListener("close", () => {
  viewerVideo.pause();
  viewerMusic.pause();
  startMusicTimer();
});
document.getElementById("viewer-close").addEventListener("click", () => viewer.close());
viewer.addEventListener("click", (event) => { if (event.target === viewer) viewer.close(); });

// Self-check for the two pieces of logic. Run in the console: runChecks()
window.runChecks = function () {
  console.assert(estimate(85, [15, 10]) === 110, "estimate adds extras");
  console.assert(openStatus(new Date(2026, 10, 13, 10, 0)).open === true, "Friday 10:00 is open");
  console.assert(openStatus(new Date(2026, 10, 15, 10, 0)).open === false, "Sunday is closed");
  console.assert(validate({ name: "A", email: "x", date: "" }).email !== undefined, "bad email is caught");
  console.assert(validate({ name: "Ann", email: "ann@example.com", date: "2026-11-15" }).date !== undefined, "Sunday is refused");
  return "checks done";
};

// "I have one" fills in the booking note, so the visitor only adds a name and a day.
document.querySelectorAll("[data-sell]").forEach((link) => {
  link.addEventListener("click", () => {
    document.getElementById("notes").value = `I have a ${link.dataset.sell} to sell.`;
  });
});

// The YouTube short has its own sound: switch the site's sound off when it is clicked.
window.addEventListener("blur", () => {
  const button = document.getElementById("sound-toggle");
  if (document.activeElement?.closest(".yt-short") && button?.getAttribute("aria-pressed") === "true") button.click();
});

// Postcards: click one to see it large in the middle; click another to swap, click it again or press Esc to put it back.
(() => {
  const cards = document.querySelectorAll('.old-card, .cards figure, video.side-clip');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let open = null, zoom = null;
  let pageSoundWasOn = false; // the page's sound pauses while a clip is open
  const pageSound = (on) => {
    const site = document.getElementById('sound-toggle');
    if (site && (site.getAttribute('aria-pressed') === 'true') !== on) site.click();
  };
  const close = () => {
    if (pageSoundWasOn) { pageSoundWasOn = false; setTimeout(() => pageSound(true), 0); }
    if (!open) return;
    zoom.remove();
    open.classList.remove('out');
    open = null;
  };
  const show = (card) => {
    const same = card === open;
    close();
    if (same) return;
    const film = card.tagName === 'VIDEO';
    const img = film ? card : card.querySelector('img');
    const from = img.getBoundingClientRect();
    zoom = document.createElement('button');
    zoom.type = 'button';
    zoom.className = 'zoom';
    zoom.setAttribute('aria-label', 'Close the large picture');
    const print = document.createElement('span');
    print.className = 'print';
    const big = film ? document.createElement('video') : new Image();
    if (film) Object.assign(big, { muted: false, loop: true, autoplay: true, playsInline: true, poster: card.poster });
    else big.alt = card.textContent.trim();
    big.src = img.currentSrc || img.src || card.dataset.src;
    const ratio = (film ? img.videoWidth / img.videoHeight : img.naturalWidth / img.naturalHeight) || 16 / 9;
    big.style.width = `min(78vw, ${(72 * ratio).toFixed(1)}vh, 900px)`;
    big.style.aspectRatio = ratio;
    print.append(big);
    zoom.append(print);
    zoom.addEventListener('click', () => { close(); card.focus({ preventScroll: true }); });
    document.body.append(zoom);
    if (film) {
      big.muted = false;
      if (document.getElementById('sound-toggle')?.getAttribute('aria-pressed') === 'true') { pageSoundWasOn = true; pageSound(false); }
      big.play().catch(() => { big.muted = true; big.play(); });
    }
    card.classList.add('out');
    open = card;
    if (calm.matches) return;
    const to = zoom.getBoundingClientRect();
    zoom.animate([{ transform: `translate(${from.x + from.width / 2 - to.x - to.width / 2}px, ${from.y + from.height / 2 - to.y - to.height / 2}px) scale(${from.width / to.width})` }, { transform: 'none' }], { duration: 350, easing: 'ease-out' });
  };
  cards.forEach((card) => {
    card.removeAttribute('aria-hidden');
    card.setAttribute('role', 'button');
    card.tabIndex = 0;
    card.setAttribute('aria-label', card.textContent.trim() || 'Show this picture larger');
    card.addEventListener('click', () => show(card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(card); }
    });
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
})();

/* Headline letters: the cursor shoves them, a soft spring brings them back into the word. */
(() => {
  const h1 = document.querySelector(".hero h1");
  if (!h1) return;
  const text = h1.textContent.trim();
  h1.setAttribute("aria-label", text);
  h1.textContent = "";
  const letters = [];
  text.split(" ").forEach((word, i) => {
    const w = document.createElement("span");
    w.className = "word";
    w.setAttribute("aria-hidden", "true");
    for (const char of word) {
      const el = document.createElement("span");
      el.className = "ch";
      el.textContent = char;
      w.append(el);
      letters.push({ el, x: 0, y: 0, vx: 0, vy: 0 });
    }
    h1.append(i ? " " : "", w);
  });
  let frame = 0;
  const still = () => document.documentElement.classList.contains("motion-off");
  const tick = () => {
    let moving = false;
    for (const l of letters) {
      l.vx = (l.vx - l.x * 0.035) * 0.9;
      l.vy = (l.vy - l.y * 0.035) * 0.9;
      l.x += l.vx;
      l.y += l.vy;
      const far = Math.hypot(l.x, l.y);
      if (far > 0.3 || Math.hypot(l.vx, l.vy) > 0.3) moving = true;
      else l.x = l.y = l.vx = l.vy = 0;
      l.el.style.transform = far ? `translate(${l.x}px, ${l.y}px) rotate(${l.x * 0.5}deg)` : "";
      l.el.style.textShadow = far > 2 ? `0 0 ${Math.min(far, 28)}px #ffd76a, 0 0 6px #fff3c4` : "";
    }
    frame = moving ? requestAnimationFrame(tick) : 0;
  };
  h1.addEventListener("pointermove", (event) => {
    if (still()) return;
    for (const l of letters) {
      const r = l.el.getBoundingClientRect();
      const dx = r.left + r.width / 2 - event.clientX;
      const dy = r.top + r.height / 2 - event.clientY;
      const d = Math.hypot(dx, dy) || 1;
      if (d > 90) continue;
      const push = (1 - d / 90) * 7;
      l.vx += (dx / d) * push;
      l.vy += (dy / d) * push;
    }
    if (!frame) frame = requestAnimationFrame(tick);
  });
})();

/* Looping videos: one tap turns that video's sound on (and the others off), the next tap turns it off. */
(() => {
  const figures = [...document.querySelectorAll(".yt-short")];
  const send = (figure, func) => figure.querySelector("iframe").contentWindow.postMessage(JSON.stringify({ event: "command", func, args: [] }), "*");
  let loud = null;
  let siteWasOn = false; // the page's sound comes back when the video is put down
  // Twice the size (or as big as the screen allows), moved to the middle; the iframe itself stays put so it keeps playing.
  const enlarge = (figure, on) => {
    const box = figure.querySelector(".yt-box");
    figure.classList.toggle("yt-big", on);
    if (!on) { box.style.transform = ""; return; }
    const r = box.getBoundingClientRect();
    const scale = Math.max(1, Math.min(2, (innerHeight - 90) / r.height, (innerWidth - 24) / r.width));
    const dx = innerWidth / 2 - (r.left + r.width / 2);
    const dy = (innerHeight + 70) / 2 - (r.top + r.height / 2);
    box.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
  };
  addEventListener("keydown", (event) => {
    if (event.key === "Escape" && loud) loud.querySelector(".yt-tap").click();
  });
  const mark = (figure, on) => {
    const button = figure.querySelector(".yt-tap");
    button.setAttribute("aria-pressed", String(on));
    button.firstElementChild.textContent = on ? "Sound on" : "Tap for sound";
    enlarge(figure, on);
  };
  figures.forEach((figure) => {
    const iframe = figure.querySelector("iframe");
    const box = document.createElement("div");
    box.className = "yt-box";
    iframe.replaceWith(box);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "yt-tap";
    button.append(document.createElement("span"));
    box.append(iframe, button);
    mark(figure, false);
    button.addEventListener("click", () => {
      const previous = loud;
      if (previous) { send(previous, "mute"); mark(previous, false); loud = null; }
      const site = document.getElementById("sound-toggle");
      if (previous === figure) {
        if (siteWasOn && site?.getAttribute("aria-pressed") === "false") site.click();
        siteWasOn = false;
        return;
      }
      if (site?.getAttribute("aria-pressed") === "true") { siteWasOn = true; site.click(); }
      send(figure, "unMute");
      send(figure, "playVideo");
      mark(figure, true);
      loud = figure;
    });
  });
  document.getElementById("sound-toggle")?.addEventListener("click", (event) => {
    if (loud && event.currentTarget.getAttribute("aria-pressed") === "true") { send(loud, "mute"); mark(loud, false); loud = null; }
  });
})();
