// _extensions/glossary/glossary.js
// Quarto Glossary Extension — Right Margin Sidenote & Mobile Inline Fold Runtime

(function () {
  if (window.__QUARTO_GLOSSARY_INITIALIZED__) {
    return;
  }
  window.__QUARTO_GLOSSARY_INITIALIZED__ = true;

  document.addEventListener("DOMContentLoaded", function () {
    const terms = document.querySelectorAll(".glossary-term");
    if (!terms.length) return;

    // Single persistent desktop margin card
    let marginCard = document.getElementById("glossary-margin-card");
    if (!marginCard) {
      marginCard = document.createElement("aside");
      marginCard.id = "glossary-margin-card";
      marginCard.className = "glossary-margin-card";
      marginCard.setAttribute("aria-live", "polite");
      marginCard.innerHTML = `
        <div class="glossary-card-header">
          <span class="glossary-card-title"></span>
          <button class="glossary-card-close" type="button" aria-label="Close note">&times;</button>
        </div>
        <div class="glossary-card-body">
          <div class="glossary-card-def"></div>
        </div>
        <div class="glossary-card-footer">
          <a href="#" class="glossary-card-link">View in Master Glossary &rarr;</a>
        </div>
      `;
      document.body.appendChild(marginCard);
    }

    const cardTitle = marginCard.querySelector(".glossary-card-title");
    const cardDef = marginCard.querySelector(".glossary-card-def");
    const cardLink = marginCard.querySelector(".glossary-card-link");
    const cardClose = marginCard.querySelector(".glossary-card-close");

    let activePinnedTerm = null;
    let activeHoverTerm = null;
    let hideTimer = null;

    function isDesktop() {
      return window.innerWidth >= 992;
    }

    function typesetMath(el) {
      if (window.MathJax && window.MathJax.typesetPromise) {
        window.MathJax.typesetPromise([el]).catch(function () {});
      }
    }

    function getCardBody(triggerEl) {
      const brief = triggerEl.dataset.glossaryBrief || "";
      const detail = triggerEl.dataset.glossaryDetail || "";
      const legacyDef = triggerEl.dataset.glossaryDef || "";

      if (brief && detail) {
        return `<div class="glossary-card-brief">${brief}</div><div class="glossary-card-detail">${detail}</div>`;
      }
      return brief || legacyDef || detail;
    }

    function positionMarginCard(triggerEl) {
      const triggerRect = triggerEl.getBoundingClientRect();
      const marginSidebar = document.querySelector("#quarto-margin-sidebar");
      const contentEl = document.querySelector(".content") || document.querySelector("main") || document.body;
      const contentRect = contentEl.getBoundingClientRect();

      let leftPos = 0;
      let cardWidth = 250;

      if (marginSidebar && window.getComputedStyle(marginSidebar).display !== "none") {
        const marginRect = marginSidebar.getBoundingClientRect();
        leftPos = marginRect.left + 4;
        cardWidth = Math.max(200, Math.min(270, marginRect.width - 8));
      } else {
        leftPos = contentRect.right + 20;
        const maxAvail = window.innerWidth - leftPos - 20;
        cardWidth = Math.max(200, Math.min(260, maxAvail));
      }

      if (leftPos + cardWidth > window.innerWidth - 12) {
        leftPos = window.innerWidth - cardWidth - 12;
      }

      marginCard.style.width = cardWidth + "px";
      marginCard.style.left = Math.max(10, leftPos) + "px";

      const topPos = triggerRect.top + window.scrollY - 4;
      marginCard.style.top = topPos + "px";
    }

    function showMarginCard(triggerEl, isPinned = false) {
      clearTimeout(hideTimer);
      activeHoverTerm = triggerEl;

      const title = triggerEl.dataset.glossaryTitle || "";
      const anchor = triggerEl.dataset.glossaryAnchor || "#";

      cardTitle.innerHTML = title;
      cardDef.innerHTML = getCardBody(triggerEl);
      cardLink.href = anchor;

      typesetMath(marginCard);

      positionMarginCard(triggerEl);
      marginCard.classList.add("glossary-visible");

      if (isPinned) {
        if (activePinnedTerm) {
          activePinnedTerm.classList.remove("glossary-term-pinned");
        }
        activePinnedTerm = triggerEl;
        triggerEl.classList.add("glossary-term-pinned");
      } else {
        triggerEl.classList.add("glossary-term-active");
      }
    }

    function hideMarginCard(force = false) {
      if (activePinnedTerm && !force) return;

      clearTimeout(hideTimer);
      marginCard.classList.remove("glossary-visible");

      if (activeHoverTerm) {
        activeHoverTerm.classList.remove("glossary-term-active");
        activeHoverTerm = null;
      }
      if (activePinnedTerm && force) {
        activePinnedTerm.classList.remove("glossary-term-pinned");
        activePinnedTerm = null;
      }
    }

    function closeAllMobileFolds() {
      const existingFolds = document.querySelectorAll(".glossary-inline-note");
      existingFolds.forEach(function (f) {
        f.remove();
      });
      terms.forEach(function (t) {
        t.classList.remove("glossary-term-pinned", "glossary-term-active");
      });
    }

    function toggleMobileFold(triggerEl) {
      const isAlreadyOpen = triggerEl.classList.contains("glossary-term-pinned");
      closeAllMobileFolds();

      if (isAlreadyOpen) {
        return;
      }

      triggerEl.classList.add("glossary-term-pinned");

      const fold = document.createElement("div");
      fold.className = "glossary-inline-note";
      fold.innerHTML = `
        <div class="glossary-card-header">
          <span class="glossary-card-title">${triggerEl.dataset.glossaryTitle || ""}</span>
          <button class="glossary-card-close" type="button" aria-label="Close note">&times;</button>
        </div>
        <div class="glossary-card-body">
          <div class="glossary-card-def">${getCardBody(triggerEl)}</div>
        </div>
        <div class="glossary-card-footer">
          <a href="${triggerEl.dataset.glossaryAnchor || "#"}" class="glossary-card-link">View in Master Glossary &rarr;</a>
        </div>
      `;

      typesetMath(fold);

      fold.querySelector(".glossary-card-close").addEventListener("click", function (e) {
        e.stopPropagation();
        closeAllMobileFolds();
      });

      const blockParent = triggerEl.closest("p, li, blockquote, div") || triggerEl;
      if (blockParent.nextSibling) {
        blockParent.parentNode.insertBefore(fold, blockParent.nextSibling);
      } else {
        blockParent.parentNode.appendChild(fold);
      }
    }

    // Bind trigger events
    terms.forEach(function (term) {
      term.addEventListener("mouseenter", function () {
        if (!isDesktop()) return;
        if (!activePinnedTerm) {
          showMarginCard(term, false);
        }
      });

      term.addEventListener("mouseleave", function () {
        if (!isDesktop()) return;
        if (!activePinnedTerm) {
          hideTimer = setTimeout(function () {
            hideMarginCard(false);
          }, 250);
        }
      });

      term.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();

        if (isDesktop()) {
          if (activePinnedTerm === term) {
            hideMarginCard(true);
          } else {
            showMarginCard(term, true);
          }
        } else {
          toggleMobileFold(term);
        }
      });

      term.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (isDesktop()) {
            showMarginCard(term, true);
          } else {
            toggleMobileFold(term);
          }
        } else if (e.key === "Escape") {
          if (isDesktop()) {
            hideMarginCard(true);
          } else {
            closeAllMobileFolds();
          }
        }
      });
    });

    // Keep card visible on hover
    marginCard.addEventListener("mouseenter", function () {
      if (!isDesktop()) return;
      clearTimeout(hideTimer);
    });

    marginCard.addEventListener("mouseleave", function () {
      if (!isDesktop()) return;
      if (!activePinnedTerm) {
        hideTimer = setTimeout(function () {
          hideMarginCard(false);
        }, 200);
      }
    });

    cardClose.addEventListener("click", function (e) {
      e.stopPropagation();
      hideMarginCard(true);
    });

    // Dismiss pinned card on outside click
    document.addEventListener("click", function (e) {
      if (activePinnedTerm && !marginCard.contains(e.target) && !e.target.closest(".glossary-term")) {
        hideMarginCard(true);
      }
      if (!isDesktop() && !e.target.closest(".glossary-inline-note") && !e.target.closest(".glossary-term")) {
        closeAllMobileFolds();
      }
    });

    // Responsive window resize handler
    window.addEventListener("resize", function () {
      if (isDesktop()) {
        closeAllMobileFolds();
        if (activePinnedTerm) {
          positionMarginCard(activePinnedTerm);
        } else if (activeHoverTerm) {
          positionMarginCard(activeHoverTerm);
        }
      } else {
        hideMarginCard(true);
      }
    });
  });
})();
