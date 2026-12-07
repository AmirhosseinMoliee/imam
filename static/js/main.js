(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.classList.add("js");

  var toast = document.querySelector("[data-toast]");
  var toastTimer = null;

  function showToast(message) {
    if (!toast) {
      return;
    }
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2600);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(
        function () {
          return true;
        },
        function () {
          return fallbackCopy(text);
        }
      );
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    try {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-1000px";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(area);
      return ok;
    } catch (error) {
      return false;
    }
  }

  function clean(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }

  var themeToggle = document.querySelector("[data-theme-toggle]");
  var metaTheme = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme, persist) {
    root.dataset.theme = theme;
    if (persist) {
      try {
        localStorage.setItem("nur-theme", theme);
      } catch (error) {
        /* storage unavailable */
      }
    }
    if (themeToggle) {
      var next = theme === "dark" ? "light" : "dark";
      themeToggle.setAttribute("aria-label", "Switch to " + next + " mode");
      themeToggle.setAttribute("title", "Switch to " + next + " mode");
    }
    if (metaTheme) {
      metaTheme.setAttribute("content", theme === "dark" ? "#0b1310" : "#0b2d22");
    }
  }

  applyTheme(root.dataset.theme === "dark" ? "dark" : "light", false);

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = root.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next, true);
    });
  }

  if (window.matchMedia) {
    var scheme = window.matchMedia("(prefers-color-scheme: dark)");
    var onScheme = function (event) {
      try {
        if (!localStorage.getItem("nur-theme")) {
          applyTheme(event.matches ? "dark" : "light", false);
        }
      } catch (error) {
        applyTheme(event.matches ? "dark" : "light", false);
      }
    };
    if (scheme.addEventListener) {
      scheme.addEventListener("change", onScheme);
    } else if (scheme.addListener) {
      scheme.addListener(onScheme);
    }
  }

  var header = document.querySelector("[data-header]");
  var backToTop = document.querySelector("[data-back-to-top]");

  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (header) {
      header.classList.toggle("is-scrolled", y > 8);
    }
    if (backToTop) {
      backToTop.classList.toggle("is-visible", y > 620);
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  var menuToggle = document.querySelector("[data-menu-toggle]");
  var mobileNav = document.querySelector("[data-mobile-nav]");

  function closeMenu() {
    if (!menuToggle || !mobileNav) {
      return;
    }
    menuToggle.classList.remove("is-open");
    mobileNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", function () {
      var open = !mobileNav.classList.contains("is-open");
      menuToggle.classList.toggle("is-open", open);
      mobileNav.classList.toggle("is-open", open);
      menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
      menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    mobileNav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeMenu();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 820) {
        closeMenu();
      }
    });
  }

  function initReveal() {
    var items = document.querySelectorAll("[data-reveal]");
    if (!items.length) {
      return;
    }
    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (item) {
        item.classList.add("is-visible");
      });
      return;
    }
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    items.forEach(function (item) {
      observer.observe(item);
    });
  }

  initReveal();

  var counterValue = document.querySelector("[data-waiting-value]");
  if (counterValue) {
    var start = new Date("0941-01-01T00:00:00Z");
    if (isNaN(start.getTime())) {
      start = new Date(Date.UTC(941, 0, 1));
    }
    var days = Math.floor((Date.now() - start.getTime()) / 86400000);
    var formatted;
    try {
      formatted = new Intl.NumberFormat("en-US").format(days);
    } catch (error) {
      formatted = String(days);
    }
    counterValue.textContent = formatted;
  }

  function copyFromButton(button, build) {
    var text = build();
    if (!text) {
      showToast("Nothing to copy here.");
      return;
    }
    copyText(text).then(function (ok) {
      showToast(ok ? "Copied to clipboard." : "Copy failed. Please select the text manually.");
    });
  }

  document.querySelectorAll("[data-copy-hadith]").forEach(function (button) {
    button.addEventListener("click", function () {
      copyFromButton(button, function () {
        var card = button.closest(".hadith-card");
        if (!card) {
          return "";
        }
        var title = clean(card.querySelector("h2, h3") && card.querySelector("h2, h3").textContent);
        var narrator = clean(card.querySelector(".hadith-narrator") && card.querySelector(".hadith-narrator").textContent);
        var arabic = clean(card.querySelector(".arabic") && card.querySelector(".arabic").textContent);
        var english = clean(card.querySelector(".hadith-translation, .translation-block p") && card.querySelector(".hadith-translation, .translation-block p").textContent);
        var persian = clean(card.querySelector(".translation-fa") && card.querySelector(".translation-fa").textContent);
        var source = clean(card.querySelector(".source-line, .hadith-source p") && card.querySelector(".source-line, .hadith-source p").textContent);
        return [title, narrator, arabic, english, persian, source ? "Source: " + source : ""]
          .filter(Boolean)
          .join("\n\n");
      });
    });
  });

  document.querySelectorAll("[data-copy-dua]").forEach(function (button) {
    button.addEventListener("click", function () {
      copyFromButton(button, function () {
        var article = button.closest(".dua-article");
        if (!article) {
          return "";
        }
        var title = clean(article.querySelector(".dua-title") && article.querySelector(".dua-title").textContent);
        var titleFa = clean(article.querySelector(".dua-title-fa") && article.querySelector(".dua-title-fa").textContent);
        var lines = [];
        article.querySelectorAll(".dua-segment").forEach(function (segment) {
          var arabic = clean(segment.querySelector(".dua-segment-arabic") && segment.querySelector(".dua-segment-arabic").textContent);
          var translation = clean(segment.querySelector(".dua-segment-translation") && segment.querySelector(".dua-segment-translation").textContent);
          if (arabic) {
            lines.push(arabic);
          }
          if (translation) {
            lines.push(translation);
          }
        });
        return [title, titleFa].filter(Boolean).join(" — ") + "\n\n" + lines.join("\n");
      });
    });
  });

  document.querySelectorAll("[data-copy-link]").forEach(function (button) {
    button.addEventListener("click", function () {
      var url = button.getAttribute("data-share-url") || window.location.href;
      copyText(url).then(function (ok) {
        showToast(ok ? "Link copied." : "Could not copy the link.");
      });
    });
  });

  var contactForm = document.querySelector("[data-contact-form]");
  if (contactForm) {
    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var email = contactForm.getAttribute("data-contact-email") || "";
      var name = clean(contactForm.querySelector('[name="name"]') && contactForm.querySelector('[name="name"]').value);
      var from = clean(contactForm.querySelector('[name="email"]') && contactForm.querySelector('[name="email"]').value);
      var subject = clean(contactForm.querySelector('[name="subject"]') && contactForm.querySelector('[name="subject"]').value) || "Reflection from the site";
      var messageField = contactForm.querySelector('[name="message"]');
      var message = messageField ? messageField.value.trim() : "";
      var body = [];
      if (name) {
        body.push("From: " + name);
      }
      if (from) {
        body.push("Reply to: " + from);
      }
      if (message) {
        body.push("", message);
      }
      var href = "mailto:" + email
        + "?subject=" + encodeURIComponent(subject)
        + "&body=" + encodeURIComponent(body.join("\n"));
      showToast("Opening your email app…");
      window.location.href = href;
    });
  }

  var params = new URLSearchParams(window.location.search);
  var requested = params.get("dua");
  if (requested && !window.location.hash) {
    var target = document.getElementById(requested);
    if (target) {
      window.setTimeout(function () {
        target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      }, 80);
    }
  }
}());
