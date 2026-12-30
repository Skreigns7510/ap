const S = SITE;
const $ = s => document.querySelector(s);
const all = s => document.querySelectorAll(s);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Populate project galleries from asset manifest
PROJECTS.forEach(p => {
    const assets = window.PROJECT_ASSETS?.[p.folder];
    if (assets) Object.assign(p, assets);
});

// Site content
all("[data-s]").forEach(e => {
    e.textContent = S[e.dataset.s];
});

document.title = S.name + " | Interior Designer";

// WhatsApp links
all(".wa").forEach(a => {
    a.href = "https://wa.me/" + S.whatsapp.replace(/\D/g, "");
    a.target = "_blank";
    a.rel = "noopener";
});

// Email
$("#email").textContent = S.email;
$("#email").href = "mailto:" + S.email;

$("#copy").onclick = () => {
    navigator.clipboard?.writeText(S.email)
        .then(() => $("#copy").textContent = "Copied");
};

// Hero video
const v = $("#hv");

v.poster = S.heroImage;
v.src = S.heroVideo;
v.muted = true;

if (calm) {
    v.autoplay = false;
    v.pause();
}

const label = () => {
    $("#pause").textContent = v.paused
        ? "Play walkthrough"
        : "Pause walkthrough";
};

v.onplay = v.onpause = label;
label();

$("#pause").onclick = () => {
    v.paused ? v.play() : v.pause();
};

// Marquees
const twice = (el, h) => {
    $(el).innerHTML = h + h;
};

twice(
    "#words",
    S.services.map(x => `<span>${x}</span>`).join("")
);

twice(
    "#soft",
    S.software.map(([n, l]) =>
        `<span>${l ? `<img src="${l}" alt="">` : ""}${n}</span>`
    ).join("")
);

// Projects
const grid = $("#grid");
const filters = $("#work-filters");

function renderProjects(category = "all") {
    const visible = PROJECTS
        .map((p, i) => ({ p, i }))
        .filter(({ p }) =>
            category === "all" || p.category === category
        );

    $("#count").textContent =
        `${visible.length} ${visible.length === 1 ? "project" : "projects"}`;

    grid.innerHTML = visible.map(({ p, i }) => `
        <a class="card" href="#project-${i}">
            <img src="${p.cover}" alt="${p.name}" loading="lazy">
            <div>
                0${i + 1}
                <b>${p.name}</b>
                <i>View project ↗</i>
                ${p.category}<br>${p.location}
            </div>
        </a>
    `).join("");
}

filters.addEventListener("click", e => {
    const button = e.target.closest(".filter");
    if (!button) return;

    filters.querySelectorAll(".filter").forEach(b => {
        b.classList.toggle("active", b === button);
    });

    renderProjects(button.dataset.filter);
});

renderProjects();

// About section
$("#portrait").src = S.portrait;
$("#portrait").alt = S.name;

$("#expertise").innerHTML = S.expertise
    .map(x => `<li>${x}</li>`)
    .join("");

$("#stats").innerHTML = S.stats
    .map(([n, l]) => `<p><b>${n}</b>${l}</p>`)
    .join("");

// Experience
$("#jobs").innerHTML = S.timeline
    .map(([d, t, x]) => {
        const [r, ...c] = t.split(", ");

        return `
            <details>
                <summary>
                    <b>${r}</b>
                    <span>${c.join(", ")}</span>
                    <span>${d}</span>
                </summary>
                <p>${x}</p>
            </details>
        `;
    })
    .join("");

const rows = a => (a || [])
    .map(([y, t, w]) => `
        <div class="row">
            <b>${t}</b>
            <span>${w}</span>
            <span>${y}</span>
        </div>
    `)
    .join("");

$("#edu").innerHTML = rows(S.education);
$("#awards").innerHTML = rows(S.achievements);

// Project routing
let last = 0;

function route() {
    const hash = location.hash;
    const match = hash.match(/^#project-(\d+)$/);
    const index = match ? Number(match[1]) : -1;
    const p = PROJECTS[index];
    const page = $("#page");

    const wasProjectPage = !page.hidden;

    // Normal section navigation
    if (!p) {
        page.hidden = true;
        page.innerHTML = "";
        $("#main").hidden = false;

        if (wasProjectPage) {
            requestAnimationFrame(() => {
                const target = document.getElementById(
                    hash.slice(1)
                );

                if (target) {
                    target.scrollIntoView({
                        behavior: "instant",
                        block: "start"
                    });
                } else {
                    window.scrollTo({
                        top: last,
                        behavior: "instant"
                    });
                }

                window.ScrollTrigger?.refresh();
            });
        }

        return;
    }

    // Save previous scroll position
    if (!wasProjectPage) {
        last = window.scrollY;
    }

    v.pause();

    const i = index;
    const n = PROJECTS.length;

    const items = [
        ...p.visuals.map(s => ["", s]),
        ...p.drawings.map(s => ["paper", s]),
        ...p.videos.map(s => ["video", s])
    ];

    page.innerHTML = `
        <p class="small">0${i + 1}, ${p.category}</p>
        <h1>${p.name}</h1>
        <p>${p.location}, ${p.year}</p>
        <p>${p.description}</p>
    ` + items.map(([k, s], j) => `
        <figure class="sheet ${k}">
            ${
                k === "video"
                    ? `<video src="${s}" controls muted playsinline></video>`
                    : `<img src="${s}" alt="${p.name}, image ${j + 1}" loading="lazy">`
            }
            <p>
                <span>
                    ${j + 1} / ${items.length},
                    ${k === "paper" ? "Drawing" : k === "video" ? "Walkthrough" : "Visual"}
                </span>
                ${k === "video" ? "" : `<button data-full="${s}">Open full screen</button>`}
            </p>
        </figure>
    `).join("") + `
        <div class="links">
            <a href="#work">← Back to work</a>
            <a href="#project-${(i + 1) % n}">
                Next: ${PROJECTS[(i + 1) % n].name} →
            </a>
        </div>
    `;

    $("#main").hidden = true;
    page.hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "instant"
    });
}

window.addEventListener("hashchange", route);

// Handle initial page load
route();

// Fullscreen image viewer
$("#page").onclick = e => {
    const src =
        e.target.dataset.full ||
        (e.target.matches(".sheet img") &&
            e.target.getAttribute("src"));

    if (src) {
        $("#zoom img").src = src;
        $("#zoom").showModal();
    }
};

$("#zoom").onclick = () => $("#zoom").close();

// GSAP animations
if (window.gsap && !calm) {
    gsap.registerPlugin(ScrollTrigger);

    gsap.from(".hero>*", {
        y: 50,
        opacity: 0,
        filter: "blur(12px)",
        stagger: .12,
        duration: 1.1,
        clearProps: "all"
    });

    gsap.to("#hv", {
        yPercent: 14,
        ease: "none",
        scrollTrigger: {
            trigger: "#home",
            start: "top top",
            end: "bottom top",
            scrub: true
        }
    });

    gsap.utils.toArray(".card,.big").forEach(e => {
        gsap.from(e, {
            y: 70,
            opacity: 0,
            duration: 1,
            clearProps: "all",
            scrollTrigger: {
                trigger: e,
                start: "top 90%"
            }
        });
    });

    gsap.from("#portrait", {
        scale: .6,
        scrollTrigger: {
            trigger: ".about",
            start: "top 90%",
            end: "top 35%",
            scrub: true
        }
    });
}

// Header scroll effect
window.addEventListener("scroll", () => {
    $("header").classList.toggle(
        "scrolled",
        window.scrollY > 50
    );
}, { passive: true });

// Mobile navigation
const menuToggle = $("#menuToggle");
const navMenu = $("#navMenu");

menuToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");

    menuToggle.classList.toggle("active", isOpen);

    menuToggle.setAttribute("aria-expanded", isOpen);
    menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation" : "Open navigation"
    );
});

// Close mobile menu after navigation
navMenu.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
        navMenu.classList.remove("open");
        menuToggle.classList.remove("active");

        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation");
    });
});