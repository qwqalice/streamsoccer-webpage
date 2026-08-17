document.documentElement.classList.add("js");

(function () {
  "use strict";

  const config = window.STREAMSOCCER_SITE_CONFIG || {};
  const links = config.links || {};

  function textOrFallback(value, fallback) {
    if (Array.isArray(value)) {
      return value.filter(Boolean).join(", ") || fallback;
    }
    return typeof value === "string" && value.trim() ? value.trim() : fallback;
  }

  function renderIdentity() {
    document.getElementById("venue-label").textContent = textOrFallback(config.venue, "Preprint");
    document.getElementById("author-list").textContent = textOrFallback(config.authors, "Authors to be announced");
    document.getElementById("affiliation-list").textContent = textOrFallback(config.affiliations, "Affiliations to be announced");

  }

  function renderResourceLinks() {
    document.querySelectorAll("[data-resource]").forEach((anchor) => {
      const key = anchor.dataset.resource;
      const url = typeof links[key] === "string" ? links[key].trim() : "";

      if (!url) {
        anchor.removeAttribute("href");
        anchor.removeAttribute("target");
        anchor.classList.add("is-disabled");
        anchor.setAttribute("aria-disabled", "true");
        if (!anchor.querySelector(".coming-soon")) {
          const label = document.createElement("span");
          label.className = "coming-soon";
          label.textContent = "Coming Soon";
          anchor.appendChild(label);
        }
        return;
      }

      anchor.href = url;
      anchor.target = "_blank";
      anchor.rel = "noopener";
      anchor.classList.remove("is-disabled");
      anchor.removeAttribute("aria-disabled");
    });
  }

  function renderVideo() {
    const videoConfig = config.video || {};
    const provider = typeof videoConfig.provider === "string" ? videoConfig.provider.toLowerCase().trim() : "";
    const id = typeof videoConfig.id === "string" ? videoConfig.id.trim() : "";
    const sourceUrl = typeof videoConfig.url === "string" ? videoConfig.url.trim() : "";
    const frame = document.getElementById("video-frame");
    const external = document.getElementById("external-video-link");
    let embedUrl = "";
    let platformName = "the original platform";

    if (provider === "youtube" && id) {
      embedUrl = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`;
      platformName = "YouTube";
    } else if (provider === "bilibili" && id) {
      const idParameter = id.toUpperCase().startsWith("BV") ? `bvid=${encodeURIComponent(id)}` : `aid=${encodeURIComponent(id)}`;
      embedUrl = `https://player.bilibili.com/player.html?${idParameter}&page=1&high_quality=1&danmaku=0`;
      platformName = "Bilibili";
    }

    if (!embedUrl) {
      return;
    }

    frame.replaceChildren();
    const iframe = document.createElement("iframe");
    iframe.src = embedUrl;
    iframe.title = "StreamSoccer video demonstration";
    iframe.loading = "lazy";
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen = true;
    frame.appendChild(iframe);

    const publicUrl = sourceUrl || links.video;
    if (publicUrl) {
      external.hidden = false;
      const anchor = document.createElement("a");
      anchor.href = publicUrl;
      anchor.target = "_blank";
      anchor.rel = "noopener";
      anchor.textContent = `Watch on ${platformName}`;
      external.replaceChildren(anchor);
    }
  }

  function renderCitation() {
    const bibtex = typeof config.bibtex === "string" ? config.bibtex.trim() : "";
    const block = document.querySelector("#bibtex-block code");
    const copyButton = document.getElementById("copy-bibtex");
    const status = document.getElementById("copy-status");

    if (!bibtex) {
      return;
    }

    block.textContent = bibtex;
    copyButton.disabled = false;
    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(bibtex);
        status.textContent = "BibTeX copied.";
      } catch (error) {
        status.textContent = "Copy failed. Select the citation text manually.";
      }
    });
  }

  function setupGallery() {
    const gallery = document.querySelector("[data-gallery]");
    if (!gallery) return;

    const tabs = Array.from(gallery.querySelectorAll("[role='tab']"));
    const panels = Array.from(gallery.querySelectorAll("[role='tabpanel']"));
    let activeIndex = 0;

    function selectCase(index, focusTab) {
      activeIndex = (index + tabs.length) % tabs.length;
      tabs.forEach((tab, tabIndex) => {
        const selected = tabIndex === activeIndex;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
      });
      panels.forEach((panel, panelIndex) => {
        const selected = panelIndex === activeIndex;
        panel.classList.toggle("is-active", selected);
        panel.hidden = !selected;
      });
      if (focusTab) tabs[activeIndex].focus();
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => selectCase(index, false));
      tab.addEventListener("keydown", (event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          selectCase(index + 1, true);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          selectCase(index - 1, true);
        } else if (event.key === "Home") {
          event.preventDefault();
          selectCase(0, true);
        } else if (event.key === "End") {
          event.preventDefault();
          selectCase(tabs.length - 1, true);
        }
      });
    });

    gallery.querySelector("[data-gallery-prev]").addEventListener("click", () => selectCase(activeIndex - 1, false));
    gallery.querySelector("[data-gallery-next]").addEventListener("click", () => selectCase(activeIndex + 1, false));
    selectCase(0, false);

    const lightbox = document.getElementById("lightbox");
    const lightboxImage = document.getElementById("lightbox-image");
    const closeButton = document.getElementById("lightbox-close");

    gallery.querySelectorAll("[data-lightbox]").forEach((button) => {
      button.addEventListener("click", () => {
        lightboxImage.src = button.dataset.lightbox;
        lightboxImage.alt = button.querySelector("img").alt;
        if (typeof lightbox.showModal === "function") {
          lightbox.showModal();
        } else {
          window.open(button.dataset.lightbox, "_blank", "noopener");
        }
      });
    });

    closeButton.addEventListener("click", () => lightbox.close());
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) lightbox.close();
    });
  }

  renderIdentity();
  renderResourceLinks();
  renderVideo();
  renderCitation();
  setupGallery();
})();
