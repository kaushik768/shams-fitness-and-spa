/**
 * SHAMS FITNESS & SPA - Premium Website Core Engine
 * Implements smooth UI transitions, scroll reveals, lightbox gallery,
 * live opening status checks, and client interactions.
 */

document.addEventListener("DOMContentLoaded", () => {
  
  // 1. Initialize Icons
  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }

  // 2. Page Loader Transition
  const loader = document.getElementById("loader");
  window.addEventListener("load", () => {
    if (loader) {
      setTimeout(() => {
        loader.classList.add("fade-out");
      }, 300); // Small delay for visual pacing
    }
  });

  // Backup loader remover (in case window load event already fired)
  if (document.readyState === "complete") {
    if (loader && !loader.classList.contains("fade-out")) {
      loader.classList.add("fade-out");
    }
  }

  // 3. Header Scroll Effect
  const header = document.querySelector(".main-header");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 50) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  });

  // 4. Mobile Menu Toggle
  const mobileToggle = document.getElementById("mobile-toggle");
  const navMenu = document.getElementById("nav-menu");
  const menuIcon = document.getElementById("menu-icon");

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener("click", () => {
      navMenu.classList.toggle("active");
      const isOpen = navMenu.classList.contains("active");
      
      // Update Lucide Icon
      if (menuIcon && typeof lucide !== "undefined") {
        if (isOpen) {
          menuIcon.setAttribute("data-lucide", "x");
        } else {
          menuIcon.setAttribute("data-lucide", "menu");
        }
        lucide.createIcons();
      }
    });

    // Close menu when clicking navigation links
    const navLinks = document.querySelectorAll(".nav-link");
    navLinks.forEach(link => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("active");
        if (menuIcon && typeof lucide !== "undefined") {
          menuIcon.setAttribute("data-lucide", "menu");
          lucide.createIcons();
        }
      });
    });
  }

  // 5. Scroll Active Link & Scroll Reveal System
  const sections = document.querySelectorAll("section");
  const navLinks = document.querySelectorAll(".nav-link");
  const revealElements = document.querySelectorAll(".scroll-reveal");

  // Intersection Observer for Scroll Reveals
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("active");
        
        // Optimize performance by unobserving once revealed
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12, // Trigger when 12% is visible
    rootMargin: "0px 0px -50px 0px"
  });

  revealElements.forEach(el => {
    revealObserver.observe(el);
  });

  // Active Link Observer
  const activeLinkObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute("id");
        navLinks.forEach(link => {
          link.classList.remove("active");
          if (link.getAttribute("href") === `#${id}`) {
            link.classList.add("active");
          }
        });
      }
    });
  }, {
    threshold: 0.5, // Trigger when section is 50% visible
    rootMargin: "-80px 0px -20% 0px" // Account for header height
  });

  sections.forEach(section => {
    activeLinkObserver.observe(section);
  });

  // 6. Experience Counter Animation
  const counterElement = document.getElementById("counter-experience");
  let counterStarted = false;

  const animateCounter = () => {
    if (!counterElement || counterStarted) return;
    counterStarted = true;
    
    let count = 0;
    const target = 7; // 7+ years
    const duration = 2000; // 2 seconds
    const interval = Math.floor(duration / target);

    const timer = setInterval(() => {
      count++;
      counterElement.textContent = count + "+";
      if (count >= target) {
        clearInterval(timer);
      }
    }, interval);
  };

  // Observe about section to trigger counter
  const aboutSection = document.getElementById("about");
  if (aboutSection) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter();
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    counterObserver.observe(aboutSection);
  }

  // 7. Live Timetable Status Indicator
  const checkGymStatus = () => {
    const statusIndicator = document.querySelector(".status-indicator");
    const statusText = document.getElementById("gym-live-status");

    if (!statusIndicator || !statusText) return;

    // Get current date & time (in User's local timezone)
    const now = new Date();
    const day = now.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const currentTimeInMinutes = hours * 60 + minutes;

    // Shift Schedule: Morning (6:00 AM - 12:00 PM) -> 360 to 720 minutes
    // Evening Shift (3:00 PM - 10:00 PM) -> 900 to 1320 minutes
    const morningStart = 6 * 60;   // 360
    const morningEnd = 12 * 60;    // 720
    const eveningStart = 15 * 60;  // 900
    const eveningEnd = 22 * 60;    // 1320

    const isMorningActive = currentTimeInMinutes >= morningStart && currentTimeInMinutes <= morningEnd;
    const isEveningActive = currentTimeInMinutes >= eveningStart && currentTimeInMinutes <= eveningEnd;

    if (day === 0) {
      // Sunday (Closed)
      statusIndicator.className = "status-indicator closed";
      statusText.textContent = "Closed Now (Opens Mon 6:00 AM)";
    } else if (isMorningActive || isEveningActive) {
      // Open Now
      statusIndicator.className = "status-indicator open";
      statusText.textContent = "Open Now (Drop in to train)";
    } else {
      // Closed during split or late night
      let nextOpening = "";
      
      if (currentTimeInMinutes < morningStart) {
        nextOpening = "Opens at 6:00 AM today";
      } else if (currentTimeInMinutes > morningEnd && currentTimeInMinutes < eveningStart) {
        nextOpening = "Opens at 3:00 PM today";
      } else {
        // Late night: check if next day is Sunday
        if (day === 6) {
          nextOpening = "Opens Monday 6:00 AM";
        } else {
          nextOpening = "Opens at 6:00 AM tomorrow";
        }
      }
      
      statusIndicator.className = "status-indicator closed";
      statusText.textContent = `Closed Now (${nextOpening})`;
    }
  };

  // Initial check & auto update status every minute
  checkGymStatus();
  setInterval(checkGymStatus, 60000);

  // 8. Custom Lightbox Gallery Modal
  const galleryItems = document.querySelectorAll(".gallery-item");
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const closeBtn = document.getElementById("lightbox-close-btn");
  const prevBtn = document.getElementById("lightbox-prev-btn");
  const nextBtn = document.getElementById("lightbox-next-btn");

  if (galleryItems.length > 0 && lightbox && lightboxImg) {
    let currentIndex = 0;
    const imagesList = [];

    // Map images and attach click handlers
    galleryItems.forEach((item, index) => {
      const img = item.querySelector(".gallery-img");
      if (img) {
        imagesList.push({
          src: img.getAttribute("src"),
          alt: img.getAttribute("alt")
        });

        item.addEventListener("click", () => {
          currentIndex = index;
          openLightbox();
        });
      }
    });

    const openLightbox = () => {
      lightboxImg.setAttribute("src", imagesList[currentIndex].src);
      lightboxImg.setAttribute("alt", imagesList[currentIndex].alt);
      lightbox.classList.add("active");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden"; // Lock background scroll
    };

    const closeLightbox = () => {
      lightbox.classList.remove("active");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = ""; // Restore scroll
    };

    const showPrevImage = () => {
      currentIndex = (currentIndex - 1 + imagesList.length) % imagesList.length;
      lightboxImg.setAttribute("src", imagesList[currentIndex].src);
      lightboxImg.setAttribute("alt", imagesList[currentIndex].alt);
    };

    const showNextImage = () => {
      currentIndex = (currentIndex + 1) % imagesList.length;
      lightboxImg.setAttribute("src", imagesList[currentIndex].src);
      lightboxImg.setAttribute("alt", imagesList[currentIndex].alt);
    };

    // Close Handlers
    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
    
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });

    // Arrow controls
    if (prevBtn) prevBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      showPrevImage();
    });
    
    if (nextBtn) nextBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      showNextImage();
    });

    // Keyboard Shortcuts
    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("active")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showPrevImage();
      if (e.key === "ArrowRight") showNextImage();
    });
  }

  // 9. Interactive Contact Form Submission & Feedbacks
  const contactForm = document.getElementById("gym-contact-form");
  const formStatus = document.getElementById("form-status-msg");
  const submitBtn = document.getElementById("btn-submit-message");

  if (contactForm && formStatus) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();

      // Retrieve form inputs
      const name = document.getElementById("form-name").value.trim();
      const phone = document.getElementById("form-phone").value.trim();
      const message = document.getElementById("form-message").value.trim();

      // Basic local validation
      if (!name || !phone || !message) {
        formStatus.textContent = "Please fill in all fields.";
        formStatus.style.color = "var(--color-primary)";
        return;
      }

      // Simulate API submission
      submitBtn.disabled = true;
      const originalBtnText = submitBtn.innerHTML;
      submitBtn.innerHTML = `<span class="loader-spinner" style="width:20px; height:20px; border-width:2px; display:inline-block; margin:0;"></span> Sending...`;
      formStatus.textContent = "";

      setTimeout(() => {
        // Success response simulation
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
        formStatus.textContent = "Thank you! Your message has been sent successfully. We will call you soon.";
        formStatus.style.color = "#00e676"; // Premium lime green success status

        // Reset input fields
        contactForm.reset();

        // Clear status text after 5 seconds
        setTimeout(() => {
          formStatus.textContent = "";
        }, 5000);

      }, 1500); // 1.5 seconds simulated latency
    });
  }

  // 10. Premium Button Ripple Micro-Animations
  const rippleButtons = document.querySelectorAll(".btn");
  rippleButtons.forEach(btn => {
    btn.addEventListener("click", function(e) {
      // Create ripple element
      const ripple = document.createElement("span");
      ripple.classList.add("ripple");
      this.appendChild(ripple);

      // Coordinates relative to button
      const rect = this.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;

      // Remove after animation completes
      setTimeout(() => {
        ripple.remove();
      }, 600);
    });
  });

});
