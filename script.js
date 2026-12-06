// Shared TravelEase Navigation, Animations & Live Color Theme Switcher
(function () {
    const savedTheme = localStorage.getItem("travelTheme") || "violet";
    if (savedTheme !== "violet") {
        document.documentElement.setAttribute("data-theme", savedTheme);
    }
})();

document.addEventListener("DOMContentLoaded", () => {
    // 1. Mobile Navigation Toggle
    const toggleBtn = document.getElementById("menuToggle");
    const navMenu = document.getElementById("mainNav");

    if (toggleBtn && navMenu) {
        toggleBtn.addEventListener("click", () => {
            const isOpen = navMenu.classList.toggle("open");
            toggleBtn.setAttribute("aria-expanded", String(isOpen));
        });
    }

    // 2. Floating Live Color Theme Switcher
    const themes = [
        { id: "violet", title: "Royal Violet & Cyan" },
        { id: "ocean", title: "Ocean Blue & Teal" },
        { id: "sunset", title: "Sunset Rose & Orange" },
        { id: "emerald", title: "Emerald & Gold" }
    ];

    const switcher = document.createElement("div");
    switcher.className = "theme-switcher";
    switcher.setAttribute("aria-label", "Website color theme switcher");

    const label = document.createElement("span");
    label.className = "theme-switcher-label";
    label.textContent = "Theme";
    switcher.appendChild(label);

    const currentTheme = localStorage.getItem("travelTheme") || "violet";

    const applyTheme = (themeId) => {
        if (themeId === "violet") {
            document.documentElement.removeAttribute("data-theme");
        } else {
            document.documentElement.setAttribute("data-theme", themeId);
        }
        localStorage.setItem("travelTheme", themeId);

        switcher.querySelectorAll(".theme-dot").forEach(dot => {
            dot.classList.toggle("active", dot.dataset.setTheme === themeId);
        });

        window.dispatchEvent(new CustomEvent("travelThemeChanged", { detail: { theme: themeId } }));
    };

    themes.forEach(t => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "theme-dot" + (t.id === currentTheme ? " active" : "");
        btn.dataset.setTheme = t.id;
        btn.title = t.title;
        btn.setAttribute("aria-label", t.title);
        btn.addEventListener("click", () => applyTheme(t.id));
        switcher.appendChild(btn);
    });

    document.body.appendChild(switcher);

    // 3. Scroll-Reveal Animations for Cards & Sections
    const revealTargets = document.querySelectorAll(
        ".section-title, .card, .project-card, .stat-card, .media-card, .graphics-card, .about-profile, .contact-card, .package-card, .selection-panel, .cta h2, .cta p"
    );

    revealTargets.forEach((el, index) => {
        el.classList.add("reveal");
        el.style.transitionDelay = `${(index % 4) * 80}ms`;
    });

    // Prepare skill bars to animate from 0% to target width
    const skillFills = document.querySelectorAll(".skill-fill");
    skillFills.forEach(bar => {
        const target = bar.style.width || "0%";
        bar.dataset.targetWidth = target;
        bar.style.width = "0%";
    });

    const animateCounter = (el) => {
        if (el.dataset.counted) return;
        el.dataset.counted = "true";
        const text = el.textContent.trim();
        const match = text.match(/^(\d+)(.*)$/);
        if (!match) return;

        const target = parseInt(match[1], 10);
        const suffix = match[2];
        const duration = 900;
        const startTime = performance.now();

        const step = (now) => {
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(target * eased) + suffix;
            if (progress < 1) {
                requestAnimationFrame(step);
            }
        };
        requestAnimationFrame(step);
    };

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");

                    if (entry.target.classList.contains("stat-card")) {
                        const numEl = entry.target.querySelector("h3");
                        if (numEl) animateCounter(numEl);
                    }

                    if (entry.target.classList.contains("about-profile")) {
                        entry.target.querySelectorAll(".skill-fill").forEach(bar => {
                            bar.style.width = bar.dataset.targetWidth;
                        });
                    }

                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });

        revealTargets.forEach(el => observer.observe(el));
    } else {
        revealTargets.forEach(el => el.classList.add("visible"));
        skillFills.forEach(bar => {
            bar.style.width = bar.dataset.targetWidth;
        });
    }
});
