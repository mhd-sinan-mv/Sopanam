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

  // 8. Minimal IntersectionObserver scroll reveals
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