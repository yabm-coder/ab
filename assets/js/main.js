/* Maison de Rose — header, mobile nav, scroll reveal, video */
document.addEventListener("DOMContentLoaded", () => {
  /* sticky header shadow */
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* mobile nav */
  const toggle = document.querySelector(".menu-toggle");
  const mobileNav = document.querySelector(".mobile-nav");
  if (toggle && mobileNav) {
    toggle.addEventListener("click", () => {
      const open = toggle.classList.toggle("open");
      mobileNav.classList.toggle("open", open);
      document.body.style.overflow = open ? "hidden" : "";
    });
    mobileNav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        toggle.classList.remove("open");
        mobileNav.classList.remove("open");
        document.body.style.overflow = "";
      })
    );
  }

  /* scroll reveal */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* accordion (product detail page) */
  document.querySelectorAll(".acc-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const item = trigger.closest(".acc-item");
      const panel = item.querySelector(".acc-panel");
      const isOpen = item.classList.contains("open");
      item.parentElement.querySelectorAll(".acc-item").forEach((other) => {
        other.classList.remove("open");
        other.querySelector(".acc-panel").style.maxHeight = null;
      });
      if (!isOpen) {
        item.classList.add("open");
        panel.style.maxHeight = panel.scrollHeight + "px";
      }
    });
  });

  /* quantity stepper (product detail page) */
  document.querySelectorAll(".qty-stepper").forEach((stepper) => {
    const input = stepper.querySelector("input");
    stepper.querySelector('[data-step="dec"]').addEventListener("click", () => {
      input.value = Math.max(1, parseInt(input.value || "1", 10) - 1);
    });
    stepper.querySelector('[data-step="inc"]').addEventListener("click", () => {
      input.value = Math.min(20, parseInt(input.value || "1", 10) + 1);
    });
  });

  /* video section: show fallback until a real video is available/playing */
  const videoFrame = document.querySelector(".video-frame");
  if (videoFrame) {
    const video = videoFrame.querySelector("video");
    const playBtn = videoFrame.querySelector(".video-play");
    const fallback = videoFrame.querySelector(".video-fallback");
    if (video) {
      const source = video.querySelector("source");
      const hasSource = source && source.getAttribute("src");

      video.addEventListener("error", () => {
        if (fallback) fallback.classList.remove("hidden");
        if (playBtn) playBtn.classList.add("hidden");
      });
      video.addEventListener("playing", () => {
        if (fallback) fallback.classList.add("hidden");
        if (playBtn) playBtn.classList.add("hidden");
      });
      video.addEventListener("pause", () => {
        if (video.readyState >= 2 && playBtn) playBtn.classList.remove("hidden");
      });
      if (playBtn) {
        playBtn.addEventListener("click", () => {
          video.muted = false;
          video.play();
        });
      }
      if (hasSource) {
        video.load();
      } else if (fallback) {
        fallback.classList.remove("hidden");
        if (playBtn) playBtn.classList.add("hidden");
      }
    }
  }
});
