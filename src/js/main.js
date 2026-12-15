(function () {
  var button = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");

  function setOpen(open) {
    button.setAttribute("aria-expanded", open ? "true" : "false");
    button.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("is-open", open);
  }

  if (button && nav) {
    button.addEventListener("click", function () {
      setOpen(button.getAttribute("aria-expanded") !== "true");
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setOpen(false);
      });
    });
  }

  var form = document.querySelector(".contact-form");
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var status = form.querySelector(".form-status");
      var button = form.querySelector("button[type=submit]");
      button.disabled = true;
      fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      })
        .then(function (response) {
          if (!response.ok) throw new Error("request failed");
          form.reset();
          status.hidden = false;
          status.textContent = "Thanks!";
        })
        .catch(function () {
          status.hidden = false;
          status.textContent = "Something went wrong. Please try again.";
        })
        .finally(function () {
          button.disabled = false;
        });
    });
  }

  var motionReduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("video").forEach(function (video) {
    video.muted = true;
    video.defaultMuted = true;
    video.setAttribute("playsinline", "");
    video.playsInline = true;
    if (motionReduce) {
      video.removeAttribute("autoplay");
      video.pause();
      return;
    }
    var start = function () {
      var play = video.play();
      if (play && play.catch) play.catch(function () {});
    };
    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) start();
          else video.pause();
        });
      }, { threshold: 0.2 });
      observer.observe(video);
    } else {
      start();
    }
  });
})();

/* Screenshot galleries: arrow buttons scroll the row; clicking a shot
   opens it in a native <dialog> lightbox (arrow keys, Esc to close). */
(function () {
  document.querySelectorAll("[data-gallery]").forEach(function (gallery) {
    var track = gallery.querySelector(".gallery-track");
    var shots = Array.prototype.slice.call(gallery.querySelectorAll(".gallery-shot img"));
    var prev = gallery.querySelector('.gallery-btn[data-dir="-1"]');
    var next = gallery.querySelector('.gallery-btn[data-dir="1"]');

    function update() {
      if (!prev || !next) return;
      prev.disabled = track.scrollLeft < 4;
      next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 4;
    }
    gallery.querySelectorAll(".gallery-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        track.scrollBy({ left: Number(btn.dataset.dir) * track.clientWidth * 0.8, behavior: "smooth" });
      });
    });
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();

    if (typeof HTMLDialogElement !== "function") return;
    var dialog = document.createElement("dialog");
    dialog.className = "lightbox";
    dialog.setAttribute("aria-label", "Screenshot");
    dialog.innerHTML =
      '<div class="lightbox-inner"><img alt=""></div>' +
      '<button type="button" class="lb-close" aria-label="Close">&times;</button>' +
      '<button type="button" class="lb-prev" aria-label="Previous">&larr;</button>' +
      '<button type="button" class="lb-next" aria-label="Next">&rarr;</button>' +
      '<p class="lb-count"></p>';
    document.body.appendChild(dialog);
    var big = dialog.querySelector("img");
    var count = dialog.querySelector(".lb-count");
    var index = 0;

    function show(i) {
      index = (i + shots.length) % shots.length;
      big.src = shots[index].currentSrc || shots[index].src;
      big.alt = shots[index].alt;
      count.textContent = index + 1 + " / " + shots.length;
    }
    shots.forEach(function (img, i) {
      img.parentNode.addEventListener("click", function () {
        show(i);
        dialog.showModal();
      });
    });
    dialog.querySelector(".lb-close").addEventListener("click", function () { dialog.close(); });
    dialog.querySelector(".lb-prev").addEventListener("click", function () { show(index - 1); });
    dialog.querySelector(".lb-next").addEventListener("click", function () { show(index + 1); });
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog || e.target.classList.contains("lightbox-inner")) dialog.close();
    });
    dialog.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(index - 1);
      if (e.key === "ArrowRight") show(index + 1);
    });
  });
})();
