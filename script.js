"use strict";

/* =========================================================
   CHRONOSCAPE
   COMPLETE INTERACTION + PARALLAX ENGINE
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

  /* =======================================================
     ELEMENT REFERENCES
  ======================================================= */

  const body = document.body;

  const loader = document.getElementById("loader");
  const loaderLine = document.getElementById("loaderLine");
  const loaderPercentage =
    document.getElementById("loaderPercentage");

  const menuButton =
    document.getElementById("menuButton");

  const menuOverlay =
    document.getElementById("menuOverlay");

  const menuLinks =
    document.querySelectorAll(".menu-link");

  const currentChapter =
    document.getElementById("currentChapter");

  const currentChapterName =
    document.getElementById("currentChapterName");

  const progressFill =
    document.getElementById("scrollProgressFill");

  const restartButton =
    document.getElementById("restartButton");

  const cursorDot =
    document.getElementById("cursorDot");

  const cursorRing =
    document.getElementById("cursorRing");

  const cursorText =
    document.getElementById("cursorText");

  const sections =
    [...document.querySelectorAll(".world")];

  const parallaxLayers =
    [...document.querySelectorAll(".parallax-layer")];

  const magneticElements =
    document.querySelectorAll(".magnetic");

  const interactiveElements =
    document.querySelectorAll(
      "a, button, .magnetic"
    );


  /* =======================================================
     DEVICE / ACCESSIBILITY DETECTION
  ======================================================= */

  const reducedMotionQuery =
    window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

  let reducedMotion =
    reducedMotionQuery.matches;

  const touchDevice =
    window.matchMedia("(hover: none)").matches;


  reducedMotionQuery.addEventListener(
    "change",
    event => {

      reducedMotion = event.matches;

    }
  );


  /* =======================================================
     LOADING SEQUENCE
  ======================================================= */

  let loadingProgress = 0;


  function runLoadingSequence() {

    const increment =
      Math.floor(Math.random() * 8) + 2;

    loadingProgress =
      Math.min(
        loadingProgress + increment,
        100
      );


    if (loaderPercentage) {

      loaderPercentage.textContent =
        `${loadingProgress}%`;

    }


    if (loaderLine) {

      loaderLine.style.width =
        `${loadingProgress}%`;

    }


    if (loadingProgress < 100) {

      const delay =
        Math.random() * 90 + 35;

      setTimeout(
        runLoadingSequence,
        delay
      );

    } else {

      setTimeout(() => {

        loader?.classList.add(
          "is-hidden"
        );

        body.classList.add(
          "experience-ready"
        );

      }, 450);

    }

  }


  runLoadingSequence();


  /* =======================================================
     TEXT SPLITTING
  ======================================================= */

  function splitTextElements() {

    const elements =
      document.querySelectorAll(
        ".split-text"
      );


    elements.forEach(element => {

      if (
        element.dataset.split ===
        "true"
      ) {
        return;
      }


      const childNodes =
        [...element.childNodes];


      const fragment =
        document.createDocumentFragment();


      childNodes.forEach(node => {

        if (
          node.nodeType ===
          Node.TEXT_NODE
        ) {

          const words =
            node.textContent
              .trim()
              .split(/\s+/);


          words.forEach(
            (word, index) => {

              if (!word) {
                return;
              }


              const wrapper =
                document.createElement(
                  "span"
                );

              wrapper.className =
                "split-word";


              const inner =
                document.createElement(
                  "span"
                );

              inner.className =
                "split-word__inner";

              inner.textContent =
                word;


              inner.style.transitionDelay =
                `${index * 0.06}s`;


              wrapper.appendChild(
                inner
              );

              fragment.appendChild(
                wrapper
              );


              fragment.appendChild(
                document.createTextNode(
                  " "
                )
              );

            }
          );

        }

        else if (
          node.nodeName === "BR"
        ) {

          fragment.appendChild(
            document.createElement("br")
          );

        }

      });


      element.innerHTML = "";

      element.appendChild(fragment);

      element.dataset.split =
        "true";

    });

  }


  splitTextElements();


  /* =======================================================
     INTERSECTION OBSERVER
  ======================================================= */

  const revealObserver =
    new IntersectionObserver(

      entries => {

        entries.forEach(entry => {

          if (
            entry.isIntersecting
          ) {

            entry.target.classList.add(
              "is-visible"
            );

          }

        });

      },

      {
        threshold: 0.2
      }

    );


  document
    .querySelectorAll(
      ".reveal, .split-text"
    )
    .forEach(element => {

      revealObserver.observe(
        element
      );

    });


  /* =======================================================
     SCROLL STATE
  ======================================================= */

  let targetScroll =
    window.scrollY;

  let smoothScroll =
    window.scrollY;

  let viewportHeight =
    window.innerHeight;

  let viewportWidth =
    window.innerWidth;

  let pageHeight =
    document.documentElement.scrollHeight;

  let animationRunning =
    true;


  /* =======================================================
     MOUSE STATE
  ======================================================= */

  let targetMouseX = 0;
  let targetMouseY = 0;

  let smoothMouseX = 0;
  let smoothMouseY = 0;


  function handleMouseMove(event) {

    if (touchDevice) {
      return;
    }


    targetMouseX =
      (
        event.clientX /
        viewportWidth
        -
        0.5
      ) * 2;


    targetMouseY =
      (
        event.clientY /
        viewportHeight
        -
        0.5
      ) * 2;

  }


  window.addEventListener(
    "mousemove",
    handleMouseMove,
    {
      passive: true
    }
  );


  /* =======================================================
     SCROLL TRACKING
  ======================================================= */

  function handleScroll() {

    targetScroll =
      window.scrollY;

  }


  window.addEventListener(
    "scroll",
    handleScroll,
    {
      passive: true
    }
  );


  /* =======================================================
     PARALLAX ENGINE
  ======================================================= */

  function updateParallax() {

    if (
      reducedMotion ||
      !animationRunning
    ) {
      return;
    }


    smoothScroll +=
      (
        targetScroll -
        smoothScroll
      ) * 0.085;


    smoothMouseX +=
      (
        targetMouseX -
        smoothMouseX
      ) * 0.06;


    smoothMouseY +=
      (
        targetMouseY -
        smoothMouseY
      ) * 0.06;


    parallaxLayers.forEach(layer => {

      const section =
        layer.closest(".world");


      if (!section) {
        return;
      }


      const rect =
        section.getBoundingClientRect();


      const sectionTop =
        targetScroll +
        rect.top;


      const sectionScroll =
        smoothScroll -
        sectionTop;


      const speed =
        parseFloat(
          layer.dataset.speed ||
          "0"
        );


      const horizontal =
        parseFloat(
          layer.dataset.horizontal ||
          "0"
        );


      const mouseStrength =
        parseFloat(
          layer.dataset.mouse ||
          "0"
        );


      const scaleStrength =
        parseFloat(
          layer.dataset.scale ||
          "0"
        );


      let verticalMovement =
        sectionScroll * speed;


      let horizontalMovement =
        sectionScroll *
        horizontal;


      if (
        viewportWidth < 768
      ) {

        verticalMovement *= 0.45;

        horizontalMovement *= 0.3;

      }


      const mouseX =
        touchDevice
          ? 0
          : smoothMouseX *
            mouseStrength *
            15;


      const mouseY =
        touchDevice
          ? 0
          : smoothMouseY *
            mouseStrength *
            10;


      const scale =
        1 +
        Math.max(
          -0.1,
          Math.min(
            0.2,
            sectionScroll *
            scaleStrength
          )
        );


      layer.style.transform =
        `
          translate3d(
            ${horizontalMovement + mouseX}px,
            ${verticalMovement + mouseY}px,
            0
          )
          scale(${scale})
        `;

    });

  }


  /* =======================================================
     SCROLL PROGRESS
  ======================================================= */

  function updateScrollProgress() {

    pageHeight =
      document.documentElement
        .scrollHeight;


    const maxScroll =
      pageHeight -
      viewportHeight;


    const progress =
      maxScroll > 0
        ? targetScroll /
          maxScroll
        : 0;


    const percentage =
      Math.min(
        100,
        Math.max(
          0,
          progress * 100
        )
      );


    if (!progressFill) {
      return;
    }


    if (
      viewportWidth <= 900
    ) {

      progressFill.style.width =
        `${percentage}%`;

      progressFill.style.height =
        "100%";

    }

    else {

      progressFill.style.height =
        `${percentage}%`;

      progressFill.style.width =
        "100%";

    }

  }


  /* =======================================================
     ACTIVE SECTION
  ======================================================= */

  function updateActiveSection() {

    const triggerPoint =
      viewportHeight * 0.5;


    let activeSection =
      sections[0];


    sections.forEach(section => {

      const rect =
        section.getBoundingClientRect();


      if (
        rect.top <=
        triggerPoint
        &&
        rect.bottom >=
        triggerPoint
      ) {

        activeSection =
          section;

      }

    });


    if (!activeSection) {
      return;
    }


    const chapter =
      activeSection.dataset.chapter;

    const chapterName =
      activeSection.dataset.name;


    if (
      currentChapter &&
      currentChapter.textContent !==
      chapter
    ) {

      currentChapter.textContent =
        chapter;

    }


    if (
      currentChapterName &&
      currentChapterName.textContent !==
      chapterName
    ) {

      currentChapterName.textContent =
        chapterName;

    }


    sections.forEach(section => {

      section.classList.toggle(
        "is-active",
        section === activeSection
      );

    });


    menuLinks.forEach(link => {

      const href =
        link.getAttribute("href");

      const isActive =
        href ===
        `#${activeSection.id}`;


      link.classList.toggle(
        "is-active",
        isActive
      );

    });


    updateCursorContext(
      activeSection
    );

  }


  /* =======================================================
     CURSOR CONTEXT
  ======================================================= */

  function updateCursorContext(
    activeSection
  ) {

    if (
      !cursorText ||
      touchDevice
    ) {
      return;
    }


    if (
      activeSection.id ===
      "origin" ||
      activeSection.id ===
      "ascension"
    ) {

      cursorText.textContent =
        "SCROLL";

      cursorText.style.opacity =
        "1";

    }

    else {

      cursorText.textContent =
        "";

      cursorText.style.opacity =
        "0";

    }

  }


  /* =======================================================
     CURSOR MOVEMENT
  ======================================================= */

  let cursorX = 0;
  let cursorY = 0;

  let ringX = 0;
  let ringY = 0;


  if (!touchDevice) {

    window.addEventListener(
      "mousemove",
      event => {

        cursorX =
          event.clientX;

        cursorY =
          event.clientY;

      },
      {
        passive: true
      }
    );

  }


  function updateCursor() {

    if (
      touchDevice ||
      !cursorDot ||
      !cursorRing
    ) {
      return;
    }


    ringX +=
      (
        cursorX -
        ringX
      ) * 0.14;


    ringY +=
      (
        cursorY -
        ringY
      ) * 0.14;


    cursorDot.style.left =
      `${cursorX}px`;

    cursorDot.style.top =
      `${cursorY}px`;


    cursorRing.style.left =
      `${ringX}px`;

    cursorRing.style.top =
      `${ringY}px`;

  }


  interactiveElements.forEach(
    element => {

      element.addEventListener(
        "mouseenter",
        () => {

          cursorRing?.classList.add(
            "is-hovering"
          );

        }
      );


      element.addEventListener(
        "mouseleave",
        () => {

          cursorRing?.classList.remove(
            "is-hovering"
          );

        }
      );

    }
  );


  /* =======================================================
     MAGNETIC BUTTONS
  ======================================================= */

  if (!touchDevice) {

    magneticElements.forEach(
      element => {

        element.addEventListener(
          "mousemove",
          event => {

            const rect =
              element
                .getBoundingClientRect();


            const x =
              event.clientX -
              rect.left -
              rect.width / 2;


            const y =
              event.clientY -
              rect.top -
              rect.height / 2;


            element.style.transform =
              `
                translate(
                  ${x * 0.18}px,
                  ${y * 0.18}px
                )
              `;

          }
        );


        element.addEventListener(
          "mouseleave",
          () => {

            element.style.transform =
              "translate(0, 0)";

          }
        );

      }
    );

  }


  /* =======================================================
     MENU
  ======================================================= */

  function openMenu() {

    menuOverlay?.classList.add(
      "is-open"
    );

    menuButton?.classList.add(
      "is-active"
    );

    menuButton?.setAttribute(
      "aria-expanded",
      "true"
    );

    body.classList.add(
      "menu-open"
    );

  }


  function closeMenu() {

    menuOverlay?.classList.remove(
      "is-open"
    );

    menuButton?.classList.remove(
      "is-active"
    );

    menuButton?.setAttribute(
      "aria-expanded",
      "false"
    );

    body.classList.remove(
      "menu-open"
    );

  }


  menuButton?.addEventListener(
    "click",
    () => {

      const isOpen =
        menuOverlay?.classList
          .contains(
            "is-open"
          );


      if (isOpen) {

        closeMenu();

      }

      else {

        openMenu();

      }

    }
  );


  menuLinks.forEach(link => {

    link.addEventListener(
      "click",
      event => {

        event.preventDefault();


        const targetId =
          link.getAttribute(
            "href"
          );


        const target =
          document.querySelector(
            targetId
          );


        closeMenu();


        setTimeout(() => {

          target?.scrollIntoView({

            behavior:
              reducedMotion
                ? "auto"
                : "smooth"

          });

        }, 200);

      }
    );

  });


  /* =======================================================
     KEYBOARD MENU SUPPORT
  ======================================================= */

  document.addEventListener(
    "keydown",
    event => {

      if (
        event.key ===
        "Escape"
      ) {

        closeMenu();

      }

    }
  );


  /* =======================================================
     RESTART EXPERIENCE
  ======================================================= */

  restartButton?.addEventListener(
    "click",
    () => {

      window.scrollTo({

        top: 0,

        behavior:
          reducedMotion
            ? "auto"
            : "smooth"

      });

    }
  );


  /* =======================================================
     INTERNAL SMOOTH LINKS
  ======================================================= */

  document
    .querySelectorAll(
      'a[href^="#"]'
    )
    .forEach(anchor => {

      if (
        anchor.classList.contains(
          "menu-link"
        )
      ) {
        return;
      }


      anchor.addEventListener(
        "click",
        event => {

          const id =
            anchor.getAttribute(
              "href"
            );


          const target =
            document.querySelector(
              id
            );


          if (!target) {
            return;
          }


          event.preventDefault();


          target.scrollIntoView({

            behavior:
              reducedMotion
                ? "auto"
                : "smooth"

          });

        }
      );

    });


  /* =======================================================
     VISIBILITY API
  ======================================================= */

  document.addEventListener(
    "visibilitychange",
    () => {

      animationRunning =
        !document.hidden;

    }
  );


  /* =======================================================
     RESIZE
  ======================================================= */

  function handleResize() {

    viewportHeight =
      window.innerHeight;

    viewportWidth =
      window.innerWidth;

    pageHeight =
      document.documentElement
        .scrollHeight;

  }


  window.addEventListener(
    "resize",
    handleResize,
    {
      passive: true
    }
  );


  /* =======================================================
     MAIN RENDER LOOP
  ======================================================= */

  function render() {

    if (animationRunning) {

      updateParallax();

      updateScrollProgress();

      updateActiveSection();

      updateCursor();

    }


    requestAnimationFrame(
      render
    );

  }


  render();

});