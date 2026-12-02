/* Discovery page: board explorer hotspots + jump-bar highlighting. */
(function () {
  // ---- board explorer: one part active at a time ----
  var board = document.querySelector(".board");
  if (board) {
    board.classList.add("js");
    var spots = board.querySelectorAll(".hotspot");
    var items = board.querySelectorAll(".board-legend li");

    function activate(part) {
      spots.forEach(function (s) { s.setAttribute("aria-pressed", String(s.dataset.part === part)); });
      items.forEach(function (li) {
        var on = li.dataset.part === part;
        li.classList.toggle("active", on);
        li.querySelector("button").setAttribute("aria-expanded", String(on));
      });
    }
    spots.forEach(function (s) { s.addEventListener("click", function () { activate(s.dataset.part); }); });
    items.forEach(function (li) { li.querySelector("button").addEventListener("click", function () { activate(li.dataset.part); }); });
    activate("u1");

    // 3D render / 2D layout compare slider
    var fig = board.querySelector(".board-fig");
    var img = fig && fig.querySelector("img");
    var layout = fig && fig.querySelector(".layout-img");
    var range = document.querySelector(".compare input[type=range]");
    var pos = 50;
    if (range && fig) {
      var setPos = function () { pos = Number(range.value); fig.style.setProperty("--pos", pos + "%"); };
      range.addEventListener("input", setPos);
      setPos();
    }

    // magnifying loupe that follows the mouse (desktop only), showing whichever view is under it
    var lens = fig && fig.querySelector(".loupe");
    if (lens && window.matchMedia("(pointer: fine)").matches) {
      var ZOOM = 2.6;
      var shown = "";
      fig.addEventListener("pointermove", function (e) {
        var r = img.getBoundingClientRect();
        var x = e.clientX - r.left, y = e.clientY - r.top;
        if (x < 0 || y < 0 || x > r.width || y > r.height) { fig.classList.remove("lens"); return; }
        var src = layout && (x / r.width) * 100 >= pos ? layout.getAttribute("src") : img.getAttribute("src");
        if (src !== shown) { lens.style.backgroundImage = "url('" + src + "')"; shown = src; }
        var half = lens.clientWidth / 2;
        fig.classList.add("lens");
        lens.style.left = x + "px";
        lens.style.top = y + "px";
        lens.style.backgroundSize = r.width * ZOOM + "px " + r.height * ZOOM + "px";
        lens.style.backgroundPosition = (half - x * ZOOM) + "px " + (half - y * ZOOM) + "px";
      });
      fig.addEventListener("pointerleave", function () { fig.classList.remove("lens"); });
    }
  }

  // ---- jump bar: mark the section currently being read ----
  var links = document.querySelectorAll(".jump a");
  if (!links.length || !("IntersectionObserver" in window)) return;
  var byId = {};
  links.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      links.forEach(function (a) { a.removeAttribute("aria-current"); });
      var a = byId[e.target.id];
      if (a) {
        a.setAttribute("aria-current", "true");
        a.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    });
  }, { rootMargin: "-140px 0px -55% 0px" });
  Object.keys(byId).forEach(function (id) {
    var el = document.getElementById(id);
    if (el) io.observe(el);
  });
})();

/* Discovery gallery: click an image to view it full size, with arrow keys and swipe. */
(function () {
  var shots = Array.prototype.slice.call(document.querySelectorAll(".ds-shot"));
  var box = document.querySelector(".lightbox");
  if (!shots.length || !box || typeof box.showModal !== "function") return;
  var img = box.querySelector("img"), cap = box.querySelector(".lb-cap"), count = box.querySelector(".lb-count");
  var at = 0;

  function show(i) {
    at = (i + shots.length) % shots.length;
    var im = shots[at].querySelector("img");
    img.src = im.getAttribute("src");
    img.alt = im.alt;
    cap.textContent = shots[at].closest("figure").querySelector("strong").textContent;
    count.textContent = "0" + (at + 1) + " / 0" + shots.length;
  }
  shots.forEach(function (b, i) { b.addEventListener("click", function () { show(i); box.showModal(); }); });
  box.querySelector(".lb-close").addEventListener("click", function () { box.close(); });
  box.querySelector(".lb-prev").addEventListener("click", function () { show(at - 1); });
  box.querySelector(".lb-next").addEventListener("click", function () { show(at + 1); });
  box.addEventListener("click", function (e) { if (e.target === box) box.close(); });
  box.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") show(at - 1);
    if (e.key === "ArrowRight") show(at + 1);
  });
  var x0 = null;
  box.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1));
    x0 = null;
  });
})();
