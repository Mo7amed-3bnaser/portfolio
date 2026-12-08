// Main document ready function
document.addEventListener("DOMContentLoaded", function () {
  // Initialize site functionality
  // Initialize AOS animation library with mobile optimizations
  const isMobile = window.innerWidth < 768;
  const isTouchDevice = window.matchMedia("(hover: none), (pointer: coarse)").matches || navigator.maxTouchPoints > 0;
  if (window.AOS) {
    AOS.init({
      duration: isMobile ? 500 : 1000,
      once: true,
      mirror: false,
      disable: isMobile, // Disable animations on mobile for better performance
    });
  }

  // Subtle hero parallax for the unified hero scene
  const heroSection = document.querySelector(".hero-section");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const disableMouseMotionEffects = isMobile || isTouchDevice || prefersReducedMotion;

  // Loop the hero role one title at a time.
  const heroGreeting = document.querySelector(".hero-greeting[data-hero-roles]");
  if (heroGreeting) {
    const heroRoles = (heroGreeting.dataset.heroRoles || heroGreeting.textContent.trim())
      .split("|")
      .map(function (role) { return role.trim(); })
      .filter(Boolean);
    let activeRole = 0;
    let roleIndex = heroRoles[0] ? heroRoles[0].length : 0;
    let isDeletingRole = true;

    heroGreeting.textContent = heroRoles[0] || "FRONT-END DEVELOPER";

    if (!prefersReducedMotion && heroRoles.length > 1) {
      const typeDelay = 76;
      const deleteDelay = 42;
      const fullPause = 1550;
      const emptyPause = 320;

      function tickHeroGreeting() {
        const currentRole = heroRoles[activeRole];
        heroGreeting.textContent = currentRole.slice(0, roleIndex);

        if (isDeletingRole) {
          if (roleIndex > 0) {
            roleIndex -= 1;
            window.setTimeout(tickHeroGreeting, deleteDelay);
          } else {
            activeRole = (activeRole + 1) % heroRoles.length;
            isDeletingRole = false;
            window.setTimeout(tickHeroGreeting, emptyPause);
          }
          return;
        }

        const nextRole = heroRoles[activeRole];
        if (roleIndex < nextRole.length) {
          roleIndex += 1;
          window.setTimeout(tickHeroGreeting, typeDelay);
        } else {
          isDeletingRole = true;
          window.setTimeout(tickHeroGreeting, fullPause);
        }
      }

      window.setTimeout(tickHeroGreeting, fullPause);
    }
  }

  if (heroSection && !disableMouseMotionEffects) {
    let frameId = null;
    heroSection.addEventListener("mousemove", function (event) {
      if (frameId) return;
      frameId = requestAnimationFrame(function () {
        const rect = heroSection.getBoundingClientRect();
        const x = event.clientX - rect.left - rect.width / 2;
        const y = event.clientY - rect.top - rect.height / 2;
        heroSection.style.setProperty("--hero-x", `${Math.max(-36, Math.min(36, x / 18))}px`);
        heroSection.style.setProperty("--hero-y", `${Math.max(-36, Math.min(36, y / 18))}px`);
        frameId = null;
      });
    });
    heroSection.addEventListener("mouseleave", function () {
      heroSection.style.setProperty("--hero-x", "0px");
      heroSection.style.setProperty("--hero-y", "0px");
    });
  }

  // Initialize particles.js as a very subtle hero texture after first paint.
  function initHeroParticles() {
    if (!document.getElementById("particles-js") || !window.particlesJS) return;
    const isMobileDevice = window.innerWidth < 768;
    particlesJS("particles-js", {
      particles: {
        number: {
          value: isMobileDevice ? 8 : 22, // Keep the hero texture quiet
          density: {
            enable: true,
            value_area: isMobileDevice ? 1400 : 1100,
          },
        },
        color: {
          value: "#6EA8FF",
        },
        shape: {
          type: "circle",
          stroke: {
            width: 0,
            color: "#000000",
          },
          polygon: {
            nb_sides: 5,
          },
        },
        opacity: {
          value: isMobileDevice ? 0.08 : 0.12,
          random: false,
          anim: {
            enable: false,
            speed: 1,
            opacity_min: 0.1,
            sync: false,
          },
        },
        size: {
          value: 2,
          random: true,
          anim: {
            enable: false,
            speed: 40,
            size_min: 0.1,
            sync: false,
          },
        },
        line_linked: {
          enable: true,
          distance: 150,
          color: "#6EA8FF",
          opacity: 0.08,
          width: 1,
        },
        move: {
          enable: true,
          speed: isMobileDevice ? 1.2 : 2,
          direction: "none",
          random: false,
          straight: false,
          out_mode: "out",
          bounce: false,
          attract: {
            enable: false,
            rotateX: 600,
            rotateY: 1200,
          },
        },
      },
      interactivity: {
        detect_on: "canvas",
        events: {
          onhover: {
            enable: !isMobileDevice,
            mode: "grab",
          },
          onclick: {
            enable: false,
            mode: "push",
          },
          resize: true,
        },
        modes: {
          grab: {
            distance: 140,
            line_linked: {
              opacity: 0.16,
            },
          },
          bubble: {
            distance: 400,
            size: 40,
            duration: 2,
            opacity: 8,
            speed: 3,
          },
          repulse: {
            distance: 200,
            duration: 0.4,
          },
          push: {
            particles_nb: 4,
          },
          remove: {
            particles_nb: 2,
          },
        },
      },
      retina_detect: true,
    });
  }

  if (document.getElementById("particles-js") && !prefersReducedMotion) {
    window.addEventListener("load", function () {
      window.setTimeout(function () {
        if (window.particlesJS) {
          initHeroParticles();
          return;
        }

        const particlesScript = document.createElement("script");
        particlesScript.src = "https://cdn.jsdelivr.net/particles.js/2.0.0/particles.min.js";
        particlesScript.defer = true;
        particlesScript.onload = initHeroParticles;
        document.body.appendChild(particlesScript);
      }, isMobile ? 1800 : 500);
    }, { once: true });
  }
  // ============================================================
  // UNIFIED SCROLL HANDLER — single listener for everything
  // ============================================================
  const navLinks = document.querySelectorAll('.site-nav__links a[href^="#"]');
  const sections = document.querySelectorAll("main section[id]");
  const backToTopBtn = document.querySelector(".scroll-top-btn");
  const NAVBAR_HEIGHT = 110;

  let ticking = false;

  function onScroll() {
    const scrollY = window.scrollY;

    // Keep the current section highlighted while scrolling into the footer.
    let currentId = sections[0]?.id;
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= NAVBAR_HEIGHT + 1) {
        currentId = section.id;
      }
    });

    navLinks.forEach(function (link) {
      const isActive = link.getAttribute("href") === "#" + currentId;
      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    // Back-to-top button visibility
    if (backToTopBtn) {
      backToTopBtn.classList.toggle("active", scrollY > 300);
    }

    ticking = false;
  }

  window.addEventListener("scroll", function () {
    if (!ticking) {
      requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
  onScroll();

  // ============================================================
  // SMOOTH SCROLLING
  // ============================================================
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      e.preventDefault();

      const targetId = this.getAttribute("href");
      if (!targetId || targetId === "#") return;

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        window.scrollTo({
          top: targetElement.offsetTop - NAVBAR_HEIGHT,
          behavior: "smooth",
        });

        // Reset scroll-down-btn style if this is the button
        if (this.classList.contains("scroll-down-btn")) {
          this.classList.add("clicked");
          setTimeout(function () {
            anchor.classList.remove("clicked");
          }, 300);
        }
      }
    });
  });

  // ============================================================
  // BACK TO TOP BUTTON
  // ============================================================
  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", function (e) {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
      this.classList.add("clicked");
      setTimeout(function () {
        backToTopBtn.classList.remove("clicked");
      }, 300);
    });
  }

  // ============================================================
  // FORM SUBMISSION (Formspree AJAX)
  // ============================================================
  const contactForm = document.getElementById("my-form");
  const formStatus = document.getElementById("my-form-status");
  const formButton = document.getElementById("my-form-button");

  if (contactForm) {
    contactForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      formButton.disabled = true;
      formButton.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i><span>Sending...</span>';
      formStatus.textContent = "";

      const data = new FormData(contactForm);

      try {
        const response = await fetch(contactForm.action, {
          method: "POST",
          body: data,
          headers: { Accept: "application/json" },
        });

        if (response.ok) {
          formStatus.textContent =
            "Message sent successfully! I'll get back to you soon.";
          formStatus.style.color = "#3B82F6";
          contactForm.reset();
        } else {
          formStatus.textContent = "Something went wrong. Please try again.";
          formStatus.style.color = "#f85149";
        }
      } catch (error) {
        formStatus.textContent = "Network error. Please check your connection.";
        formStatus.style.color = "#f85149";
      } finally {
        formButton.disabled = false;
        formButton.innerHTML = '<i class="fas fa-paper-plane" aria-hidden="true"></i><span>Send message</span>';
      }
    });
  }

  // ============================================================
  // PROJECT FILTERS
  // ============================================================
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectItems = document.querySelectorAll(".project-item");

  filterButtons.forEach(function (button) {
    button.setAttribute("role", "button");
    button.setAttribute(
      "aria-pressed",
      button.classList.contains("active") ? "true" : "false",
    );

    button.addEventListener("click", function () {
      filterButtons.forEach(function (btn) {
        btn.classList.remove("active");
        btn.setAttribute("aria-pressed", "false");
      });

      this.classList.add("active");
      this.setAttribute("aria-pressed", "true");

      const filterValue = this.getAttribute("data-filter");

      projectItems.forEach(function (item) {
        const itemCategories = item.getAttribute("data-category");
        if (filterValue === "all" || itemCategories.includes(filterValue)) {
          item.style.display = "block";
          item.removeAttribute("aria-hidden");
        } else {
          item.style.display = "none";
          item.setAttribute("aria-hidden", "true");
        }
      });
    });
  });

  // ============================================================
  // PROJECT SLIDER
  // ============================================================
  const projectSlider = document.querySelector(".project-slider");
  if (projectSlider) {
    const slides = Array.from(projectSlider.querySelectorAll(".project-slide"));
    const prevButton = projectSlider.querySelector(".project-slider-btn.prev");
    const nextButton = projectSlider.querySelector(".project-slider-btn.next");
    const autoplayButton = document.querySelector(".project-autoplay-toggle");
    const autoplayLabel = autoplayButton.querySelector("span");
    const autoplayIcon = autoplayButton.querySelector("i");
    const dotsContainer = projectSlider.querySelector(".project-slider-dots");
    const progressBar = projectSlider.querySelector(".project-slider-progress span");
    const sliderReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const AUTOPLAY_MS = 5000;
    let activeSlide = 0;
    let autoplayTimer = null;
    let progressAnimation = null;
    let remainingTime = AUTOPLAY_MS;
    let startedAt = 0;
    let userPaused = sliderReducedMotion.matches;
    let hovering = false;
    let touchStartX = 0;

    slides.forEach(function (slide, index) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", slide.querySelector("h3").textContent.trim());
      dot.addEventListener("click", function () { showSlide(index); });
      dotsContainer.appendChild(dot);
    });

    const dots = Array.from(dotsContainer.querySelectorAll("button"));

    function updateAutoplayButton() {
      autoplayLabel.textContent = userPaused ? autoplayButton.dataset.resumeLabel : autoplayButton.dataset.pauseLabel;
      autoplayIcon.classList.toggle("fa-play", userPaused);
      autoplayIcon.classList.toggle("fa-pause", !userPaused);
    }

    function updateSliderState() {
      slides.forEach(function (slide, index) {
        const isActive = index === activeSlide;
        slide.classList.toggle("active", isActive);
        slide.setAttribute("aria-hidden", isActive ? "false" : "true");
        slide.inert = !isActive;
      });
      dots.forEach(function (dot, index) {
        dot.classList.toggle("active", index === activeSlide);
        dot.setAttribute("aria-current", index === activeSlide ? "true" : "false");
      });
    }

    function stopAutoplay() {
      if (autoplayTimer === null) return;
      window.clearTimeout(autoplayTimer);
      autoplayTimer = null;
      remainingTime = Math.max(0, remainingTime - (performance.now() - startedAt));
      progressAnimation?.pause();
    }

    function startAutoplay() {
      if (autoplayTimer !== null || userPaused || hovering || document.hidden || slides.length < 2
        || document.activeElement?.closest(".project-slide")) return;
      if (!progressAnimation && progressBar?.animate && !sliderReducedMotion.matches) {
        progressAnimation = progressBar.animate(
          [{ width: "0%" }, { width: "100%" }],
          { duration: AUTOPLAY_MS, fill: "forwards" }
        );
        progressAnimation.currentTime = AUTOPLAY_MS - remainingTime;
      }
      progressAnimation?.play();
      startedAt = performance.now();
      autoplayTimer = window.setTimeout(function () { showSlide(activeSlide + 1); }, remainingTime);
    }

    function showSlide(index) {
      stopAutoplay();
      progressAnimation?.cancel();
      progressAnimation = null;
      remainingTime = AUTOPLAY_MS;
      activeSlide = (index + slides.length) % slides.length;
      updateSliderState();
      startAutoplay();
    }

    prevButton.addEventListener("click", function () { showSlide(activeSlide - 1); });
    nextButton.addEventListener("click", function () { showSlide(activeSlide + 1); });
    autoplayButton.addEventListener("click", function () {
      userPaused = !userPaused;
      updateAutoplayButton();
      if (userPaused) stopAutoplay();
      else startAutoplay();
    });

    projectSlider.addEventListener("mouseenter", function () {
      hovering = true;
      stopAutoplay();
    });
    projectSlider.addEventListener("mouseleave", function () {
      hovering = false;
      startAutoplay();
    });

    projectSlider.addEventListener("focusin", function (event) {
      if (event.target.closest(".project-slide")) stopAutoplay();
    });
    projectSlider.addEventListener("focusout", function () {
      requestAnimationFrame(startAutoplay);
    });

    projectSlider.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      if (event.target.closest(".project-slide")) projectSlider.focus();
      const goesForward = event.key === "ArrowRight";
      showSlide(activeSlide + (goesForward ? 1 : -1));
    });
    projectSlider.setAttribute("tabindex", "0");

    projectSlider.addEventListener("touchstart", function (event) {
      touchStartX = event.changedTouches[0].clientX;
      stopAutoplay();
    }, { passive: true });

    projectSlider.addEventListener("touchend", function (event) {
      const deltaX = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(deltaX) > 45) showSlide(activeSlide + (deltaX < 0 ? 1 : -1));
      else startAutoplay();
    }, { passive: true });
    projectSlider.addEventListener("touchcancel", startAutoplay, { passive: true });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopAutoplay();
      else startAutoplay();
    });

    if (sliderReducedMotion.addEventListener) {
      sliderReducedMotion.addEventListener("change", function (event) {
        if (!event.matches) return;
        userPaused = true;
        stopAutoplay();
        progressAnimation?.cancel();
        progressAnimation = null;
        updateAutoplayButton();
      });
    }

    updateSliderState();
    updateAutoplayButton();
    autoplayButton.hidden = slides.length < 2;
    startAutoplay();
  }

  // ============================================================
  // SCROLL REVEAL — IntersectionObserver
  // ============================================================
  const revealTargets = document.querySelectorAll(
    ".section-header, .about-visual, .about-content-v2, " +
    ".stats-row-v2 .stat-item, .skill-item, .skill-group, .service-card, .service-card-v2, " +
    ".project-slider, .project-slide, .project-actions a, .contact-info, .contact-form, " +
    ".contact-icon-grid a, .footer-compact, .capability-card, .availability-card, " +
    ".contact-method-card, .about-img-wrapper, .about-actions .btn, .skills-category"
  );

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -50px 0px" }
    );

    revealTargets.forEach(function (element, index) {
      element.classList.add("reveal-on-scroll");
      element.style.setProperty("--reveal-delay", Math.min(index % 6, 5) * 60 + "ms");
      revealObserver.observe(element);
    });
  } else {
    // For users who prefer reduced motion, show everything immediately
    revealTargets.forEach(function (element) {
      element.classList.add("is-visible");
    });
  }

  // ============================================================
  // LAZY LOADING
  // ============================================================
  if ("IntersectionObserver" in window) {
    const lazyElements = document.querySelectorAll(".lazy");

    const lazyObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            if (entry.target.tagName.toLowerCase() === "img") {
              entry.target.src = entry.target.dataset.src;
              entry.target.classList.remove("lazy");
            } else {
              entry.target.classList.add("in-view");
            }
            lazyObserver.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: "100px",
        threshold: 0.1,
      },
    );

    lazyElements.forEach(function (element) {
      lazyObserver.observe(element);
    });
  }

  // ============================================================
  // ADVANCED HERO ANIMATIONS
  // ============================================================
  
  // 1. Vanilla Tilt for Hero Avatar
  if (typeof VanillaTilt !== "undefined" && !disableMouseMotionEffects) {
    const avatar = document.querySelector(".hero-avatar-wrap");
    if (avatar) {
      VanillaTilt.init(avatar, {
        max: 12,
        speed: 400,
        glare: false,
        scale: 1.05
      });
    }
  }

  // 1.5 Staggered Letters for Hero Name
  const heroLetters = document.querySelectorAll(".hero-name .hero-letter");
  heroLetters.forEach(function(letter, index) {
    letter.style.animationDelay = (index * 0.05) + "s";
  });

  // 3. Magnetic Hover Effect for Buttons and Social Icons
  const magneticElements = document.querySelectorAll(".hero-social a, .cta-buttons a");
  
  if (!disableMouseMotionEffects) {
    magneticElements.forEach(function (elem) {
      elem.addEventListener("mousemove", function (e) {
        const rect = elem.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;

        elem.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
      });

      elem.addEventListener("mouseleave", function () {
        elem.style.transform = "";
      });
    });
  }

  // ============================================================
  // GLOBAL MOUSE GLOW EFFECT
  // ============================================================
  const mouseGlow = document.querySelector('.global-mouse-glow');
  if (mouseGlow && !disableMouseMotionEffects) {
    let glowX = window.innerWidth / 2;
    let glowY = window.innerHeight / 2;
    let targetX = glowX;
    let targetY = glowY;
    let isMouseMoving = false;

    document.addEventListener('mousemove', function(e) {
      targetX = e.clientX;
      targetY = e.clientY;
      isMouseMoving = true;
    }, { passive: true });

    function animateGlow() {
      // Slowed down interpolation from 0.15 to 0.05 for smoother/slower follow
      glowX += (targetX - glowX) * 0.05;
      glowY += (targetY - glowY) * 0.05;
      
      if (isMouseMoving) {
        mouseGlow.style.transform = `translate(calc(${glowX}px - 50%), calc(${glowY}px - 50%))`;
      }
      
      requestAnimationFrame(animateGlow);
    }
    
    animateGlow();
  }

});
