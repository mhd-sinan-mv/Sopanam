document.addEventListener("DOMContentLoaded", () => {
  const WHATSAPP_NUMBER = "919645204525";

  // 1. Dynamic copyright year & default date
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const dateInput = document.getElementById("travelDate");
  if (dateInput) {
    const today = new Date().toISOString().split("T")[0];
    dateInput.min = today;
    dateInput.value = today;
  }

  // 2. Dynamic Island header on scroll (rAF-throttled, no forced reflow)
  const header = document.getElementById("header");
  let scrollTicking = false;
  let lastScrolled = null;
  let lastRadius = "";

  const updateHeaderOnScroll = () => {
    scrollTicking = false;
    if (!header) return;
    const y = window.scrollY;
    const isScrolled = y > 20;

    if (isScrolled !== lastScrolled) {
      lastScrolled = isScrolled;
      header.classList.toggle("scrolled", isScrolled);
    }

    if (isScrolled) {
      const progress = Math.min(Math.max((y - 20) / 400, 0), 1);
      const radius = `${(36 - progress * 20).toFixed(1)}px`;
      if (radius !== lastRadius) {
        lastRadius = radius;
        header.style.setProperty("--island-radius", radius);
      }
    } else if (lastRadius !== "") {
      lastRadius = "";
      header.style.removeProperty("--island-radius");
    }
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateHeaderOnScroll);
      }
    },
    { passive: true }
  );
  requestAnimationFrame(updateHeaderOnScroll);

  // 3. Mobile menu toggle
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  menuToggle?.addEventListener("click", () => {
    const isOpen = navLinks?.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(Boolean(isOpen)));
  });

  navLinks?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle?.setAttribute("aria-expanded", "false");
    });
  });

  // 4. Booking bar tab switching
  const tabBtns = document.querySelectorAll(".tab-btn");
  const destLabel = document.getElementById("destLabel");
  const destInput = document.getElementById("destination");
  const typeLabel = document.getElementById("typeLabel");
  const typeSelect = document.getElementById("vehicleType");
  let currentMode = "vehicle";

  const optionsMap = {
    vehicle: [
      "Sedan (Swift Dzire)",
      "SUV (Toyota Innova)",
      "12–17 Seater Tempo Traveller",
      "19–26 Seater Tempo Traveller",
      "28–34 Seater Luxury Mini Bus",
    ],
    tour: [
      "Wayanad Hill Station Getaway",
      "Kozhikode City & Beach Tour",
      "Kerala Backwaters & Munnar",
      "Custom Family / Group Tour",
    ],
  };

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      currentMode = btn.dataset.mode;
      if (currentMode === "tour") {
        if (destLabel) destLabel.textContent = "Group Size / Notes";
        if (destInput) destInput.placeholder = "e.g., 12 people, 2 days";
        if (typeLabel) typeLabel.textContent = "Select Package";
      } else {
        if (destLabel) destLabel.textContent = "Destination / Route";
        if (destInput) destInput.placeholder = "e.g., Wayanad, Munnar, Airport";
        if (typeLabel) typeLabel.textContent = "Vehicle Type";
      }

      if (typeSelect) {
        typeSelect.innerHTML = optionsMap[currentMode]
          .map((item) => `<option value="${item}">${item}</option>`)
          .join("");
      }
    });
  });

  // 5. Submit booking bar directly to WhatsApp
  const bookingForm = document.getElementById("bookingForm");
  bookingForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const pickup = document.getElementById("pickup")?.value.trim() || "";
    const dest = destInput?.value.trim() || "";
    const date = dateInput?.value || "";
    const selected = typeSelect?.value || "";

    const label = currentMode === "tour" ? "Tour Package Inquiry" : "Vehicle Rental Inquiry";
    const msg =
      `Hi Sopanam Travels, I have a *${label}*:\n` +
      `• Pick-up: ${pickup}\n` +
      `• ${currentMode === "tour" ? "Group / Notes" : "Destination"}: ${dest}\n` +
      `• Date: ${date}\n` +
      `• Choice: ${selected}`;

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank", "noopener");
  });

  // 6. Submit Contact section callback form directly to WhatsApp
  const contactForm = document.getElementById("contactInquiryForm");
  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("senderName")?.value.trim() || "";
    const phone = document.getElementById("senderPhone")?.value.trim() || "";
    const details = document.getElementById("tripDetails")?.value.trim() || "";

    const msg =
      `Hi Sopanam Travels, I'd like a quote/callback:\n` +
      `• Name: ${name}\n` +
      (phone ? `• Phone: ${phone}\n` : "") +
      `• Trip Details: ${details}`;

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank", "noopener");
    contactForm.reset();
  });

  // 7. Quick "Inquire Now" buttons
  document.querySelectorAll(".quick-inquire").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.dataset.item;
      destInput?.focus();
      if (destInput) destInput.placeholder = `Inquiry for ${item}`;
      document.getElementById("home")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  // 8. Gallery filter & lightbox viewer + Show More
  const INITIAL_GALLERY = 3;
  const filterBtns = document.querySelectorAll(".gallery-filter");
  const galleryGrid = document.getElementById("galleryGrid") || document.querySelector("#gallery .gallery-grid");
  const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
  const toggleGalleryBtn = document.getElementById("toggleGalleryBtn");
  const lightbox = document.getElementById("galleryLightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxCounter = document.getElementById("lightboxCounter");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");
  let activeIndex = 0;
  let galleryExpanded = false;
  let activeFilter = "all";

  const getVisibleItems = () =>
    galleryItems.filter(
      (item) => !item.classList.contains("is-hidden") && !item.classList.contains("is-collapsed")
    );

  const renderGallery = () => {
    const matching = galleryItems.filter((item) => {
      const cat = (item.dataset.category || "").toLowerCase();
      const matches = activeFilter === "all" || cat === activeFilter;
      item.classList.toggle("is-hidden", !matches);
      return matches;
    });

    if (!toggleGalleryBtn) return;

    if (matching.length <= INITIAL_GALLERY) {
      matching.forEach((item) => item.classList.remove("is-collapsed"));
      toggleGalleryBtn.hidden = true;
      return;
    }

    matching.forEach((item, idx) => {
      item.classList.toggle("is-collapsed", !galleryExpanded && idx >= INITIAL_GALLERY);
    });

    toggleGalleryBtn.hidden = false;
    toggleGalleryBtn.setAttribute("aria-expanded", String(galleryExpanded));
    toggleGalleryBtn.textContent = galleryExpanded
      ? "Show Less Photos"
      : "Show More Photos";
  };

  const updateLightbox = () => {
    const visible = getVisibleItems();
    if (!visible.length || !lightboxImg) return;
    activeIndex = (activeIndex + visible.length) % visible.length;
    const item = visible[activeIndex];
    const img = item.querySelector("img");
    lightboxImg.src = img?.currentSrc || img?.src || "";
    lightboxImg.alt = img?.alt || "";
    if (lightboxCaption) lightboxCaption.textContent = item.dataset.caption || img?.alt || "";
    if (lightboxCounter) lightboxCounter.textContent = `${activeIndex + 1} / ${visible.length}`;
  };

  const openLightbox = (item) => {
    const visible = getVisibleItems();
    activeIndex = Math.max(0, visible.indexOf(item));
    updateLightbox();
    if (lightbox) {
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
    }
  };

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = (btn.dataset.filter || "all").toLowerCase();
      filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
      galleryExpanded = false;
      renderGallery();
    });
  });

  toggleGalleryBtn?.addEventListener("click", () => {
    galleryExpanded = !galleryExpanded;
    renderGallery();
  });

  galleryGrid?.addEventListener("click", (e) => {
    const item = e.target.closest(".gallery-item");
    if (item && !item.classList.contains("is-hidden") && !item.classList.contains("is-collapsed")) {
      openLightbox(item);
    }
  });

  renderGallery();

  lightboxClose?.addEventListener("click", closeLightbox);
  lightboxPrev?.addEventListener("click", () => {
    activeIndex -= 1;
    updateLightbox();
  });
  lightboxNext?.addEventListener("click", () => {
    activeIndex += 1;
    updateLightbox();
  });

  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") {
      activeIndex -= 1;
      updateLightbox();
    }
    if (e.key === "ArrowRight") {
      activeIndex += 1;
      updateLightbox();
    }
  });

// 9. Left/Right arrow scrolling with visibility toggle for Fleet & Packages carousels
document.querySelectorAll(".carousel-wrapper").forEach((wrapper) => {
  const track = wrapper.querySelector(".carousel-track");
  const prevBtn = wrapper.querySelector(".carousel-prev");
  const nextBtn = wrapper.querySelector(".carousel-next");
  if (!track || !nextBtn) return;

  const getStep = () => {
    const firstCard = track.querySelector(".card");
    if (!firstCard) return Math.max(track.clientWidth * 0.8, 240);
    const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 16;
    return firstCard.getBoundingClientRect().width + gap;
  };

  const updateArrowVisibility = () => {
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const current = Math.abs(track.scrollLeft);
    const hasOverflow = maxScroll > 2;

    if (prevBtn) prevBtn.hidden = !hasOverflow || current <= 2;
    nextBtn.hidden = !hasOverflow || current >= maxScroll - 2;
  };

  const scrollByDir = (dir) => {
    const isRtl = getComputedStyle(track).direction === "rtl";
    const signedDir = isRtl ? -dir : dir;
    track.scrollBy({ left: signedDir * getStep(), behavior: "smooth" });
  };

  prevBtn?.addEventListener("click", () => scrollByDir(-1));
  nextBtn.addEventListener("click", () => scrollByDir(1));

  track.addEventListener("scroll", updateArrowVisibility, { passive: true });
  window.addEventListener("resize", updateArrowVisibility, { passive: true });

  track.querySelectorAll("img").forEach((img) => {
    if (!img.complete) {
      img.addEventListener("load", updateArrowVisibility, { once: true });
    }
  });

  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(updateArrowVisibility);
    ro.observe(track);
  }

  requestAnimationFrame(updateArrowVisibility);
});

  // 10. Scroll reveals skipped (elements are immediately visible to avoid observer overhead)

  // 11. Mobile-only Reviews Show More (1 default, 2 more on click)
  const MOBILE_INITIAL_REVIEWS = 1;
  const reviewsGrid =
    document.getElementById("reviewsGrid") ||
    document.querySelector(".google-reviews-panel .card-grid");
  const toggleReviewsBtn = document.getElementById("toggleReviewsBtn");
  const mobileMq = window.matchMedia("(max-width: 720px)");
  let reviewsExpanded = false;

  const updateReviews = () => {
    if (!reviewsGrid || !toggleReviewsBtn) return;
    const cards = Array.from(reviewsGrid.querySelectorAll(".g-review-card"));
    const isMobile = mobileMq.matches;

    if (!isMobile || cards.length <= MOBILE_INITIAL_REVIEWS) {
      cards.forEach((card) => card.classList.remove("is-collapsed"));
      toggleReviewsBtn.hidden = true;
      return;
    }

    const extraCount = cards.length - MOBILE_INITIAL_REVIEWS;
    cards.forEach((card, idx) => {
      card.classList.toggle("is-collapsed", !reviewsExpanded && idx >= MOBILE_INITIAL_REVIEWS);
    });

    toggleReviewsBtn.hidden = false;
    toggleReviewsBtn.setAttribute("aria-expanded", String(reviewsExpanded));
    toggleReviewsBtn.textContent = reviewsExpanded
      ? "Show Less Reviews"
      : "Show More Reviews";
  };

  toggleReviewsBtn?.addEventListener("click", () => {
    reviewsExpanded = !reviewsExpanded;
    updateReviews();
  });

  mobileMq.addEventListener("change", () => {
    if (!mobileMq.matches) reviewsExpanded = false;
    updateReviews();
  });

  updateReviews();
});