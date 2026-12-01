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
