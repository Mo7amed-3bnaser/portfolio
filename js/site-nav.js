const siteNav = document.querySelector(".site-nav");
const menuToggle = siteNav.querySelector(".site-nav__toggle");
const menu = siteNav.querySelector(".site-nav__links");

function setMenuOpen(open) {
  menuToggle.setAttribute("aria-expanded", String(open));
}

menuToggle.addEventListener("click", function () {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") === "false");
});

menu.addEventListener("click", function (event) {
  if (event.target.closest("a")) setMenuOpen(false);
});

document.addEventListener("click", function (event) {
  if (!siteNav.contains(event.target)) setMenuOpen(false);
});

siteNav.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

window.matchMedia("(min-width: 769px)").addEventListener("change", function () {
  setMenuOpen(false);
});

function updateNavBackground() {
  siteNav.classList.toggle("is-scrolled", window.scrollY > 50);
}

window.addEventListener("scroll", updateNavBackground, { passive: true });
updateNavBackground();

const logoLetters = Array.from(siteNav.querySelectorAll(".site-nav__letter"));
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let logoTimer;

function animateLogo(index, hiding) {
  logoLetters[index].classList.toggle("is-hidden", hiding);
  const nextIndex = index + (hiding ? -1 : 1);
  if (nextIndex < 0) {
    logoTimer = window.setTimeout(() => animateLogo(0, false), 360);
  } else if (nextIndex === logoLetters.length) {
    logoTimer = window.setTimeout(() => animateLogo(logoLetters.length - 1, true), 1450);
  } else {
    logoTimer = window.setTimeout(() => animateLogo(nextIndex, hiding), 72);
  }
}

function updateLogoMotion() {
  window.clearTimeout(logoTimer);
  logoLetters.forEach(letter => letter.classList.remove("is-hidden"));
  if (!reducedMotion.matches) {
    logoTimer = window.setTimeout(() => animateLogo(logoLetters.length - 1, true), 1450);
  }
}

reducedMotion.addEventListener("change", updateLogoMotion);
updateLogoMotion();
