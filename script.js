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

  // 2. Sticky header shadow on scroll
  const header = document.getElementById("header");
  window.addEventListener(
    "scroll",
    () => {
      header.classList.toggle("scrolled", window.scrollY > 20);
    },
    { passive: true }
  );

  // 3. Mobile menu toggle
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  menuToggle?.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle?.setAttribute("aria-expanded", "false");
    });
  });

  // 4. Booking bar tab switching ("Rent a Vehicle" / "Book a Tour")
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
        destLabel.textContent = "Group Size / Notes";
        destInput.placeholder = "e.g., 12 people, 2 days";
        typeLabel.textContent = "Select Package";
      } else {
        destLabel.textContent = "Destination / Route";
        destInput.placeholder = "e.g., Wayanad, Munnar, Airport";
        typeLabel.textContent = "Vehicle Type";
      }

      typeSelect.innerHTML = optionsMap[currentMode]
        .map((item) => `<option value="${item}">${item}</option>`)
        .join("");
    });
  });

  // 5. Submit booking bar directly to WhatsApp
  const bookingForm = document.getElementById("bookingForm");
  bookingForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const pickup = document.getElementById("pickup").value.trim();
    const dest = destInput.value.trim();
    const date = dateInput.value;
    const selected = typeSelect.value;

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
    const name = document.getElementById("senderName").value.trim();
    const phone = document.getElementById("senderPhone").value.trim();
    const details = document.getElementById("tripDetails").value.trim();

    const msg =
      `Hi Sopanam Travels, I'd like a quote/callback:\n` +
      `• Name: ${name}\n` +
      `• Phone: ${phone}\n` +
      `• Trip Details: ${details}`;

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank", "noopener");
    contactForm.reset();
  });

  // 7. Quick "Inquire Now" buttons pre-fill booking bar & scroll up
  document.querySelectorAll(".quick-inquire").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.dataset.item;
      destInput.focus();
      destInput.placeholder = `Inquiry for ${item}`;
      document.getElementById("home").scrollIntoView({ behavior: "smooth" });
    });
  });

  // 8. Gallery filter & lightbox viewer
  const filterBtns = document.querySelectorAll(".gallery-filter");
  const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
  const lightbox = document.getElementById("galleryLightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxCounter = document.getElementById("lightboxCounter");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");
  let activeIndex = 0;

  const getVisibleItems = () =>
    galleryItems.filter((item) => !item.classList.contains("is-hidden"));

  const updateLightbox = () => {
    const visible = getVisibleItems();
    if (!visible.length) return;
    activeIndex = (activeIndex + visible.length) % visible.length;
    const item = visible[activeIndex];
    const img = item.querySelector("img");
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = item.dataset.caption || img.alt;
    lightboxCounter.textContent = `${activeIndex + 1} / ${visible.length}`;
  };

  const openLightbox = (item) => {
    const visible = getVisibleItems();
    activeIndex = Math.max(0, visible.indexOf(item));
    updateLightbox();
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  };

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
      galleryItems.forEach((item) => {
        const match = filter === "all" || item.dataset.category === filter;
        item.classList.toggle("is-hidden", !match);
      });
    });
  });

  galleryItems.forEach((item) => {
    item.addEventListener("click", () => openLightbox(item));
  });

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
  if (!track || !prevBtn || !nextBtn) return;

  const updateArrowVisibility = () => {
    const maxScroll = track.scrollWidth - track.clientWidth;
    const atStart = track.scrollLeft <= 2;
    const atEnd = track.scrollLeft >= maxScroll - 2;

    prevBtn.hidden = atStart;
    nextBtn.hidden = atEnd;
  };

  // Set initial state (left hidden, right visible)
  updateArrowVisibility();

  track.addEventListener("scroll", updateArrowVisibility, { passive: true });
  window.addEventListener("resize", updateArrowVisibility);

  nextBtn.addEventListener("click", () => {
    const card = track.querySelector(".card");
    const gap = parseFloat(getComputedStyle(track).gap) || 24;
    const step = card ? card.offsetWidth + gap : track.clientWidth * 0.8;
    const maxScroll = track.scrollWidth - track.clientWidth;

    if (track.scrollLeft >= maxScroll - 4) {
      track.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      track.scrollBy({ left: step, behavior: "smooth" });
    }
  });

  prevBtn.addEventListener("click", () => {
    const card = track.querySelector(".card");
    const gap = parseFloat(getComputedStyle(track).gap) || 24;
    const step = card ? card.offsetWidth + gap : track.clientWidth * 0.8;
    track.scrollBy({ left: -step, behavior: "smooth" });
  });
});

  // 10. Minimal IntersectionObserver scroll reveals
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
});