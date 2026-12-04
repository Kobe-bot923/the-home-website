(() => {
  const root = document.getElementById("journey");
  const track = root?.querySelector("#home-journey-track");
  if (!track) return;
  const nav = root.querySelector(".slider-nav");
  const buttons = [...nav.querySelectorAll("button")];
  const update = () => {
    buttons[0].disabled = track.scrollLeft <= 1;
    buttons[1].disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 1;
  };
  nav.hidden = false;
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const distance = track.children[1].offsetLeft - track.children[0].offsetLeft;
      track.scrollBy({ left: Number(button.dataset.dir) * distance, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    });
  }
  track.addEventListener("scroll", update, { passive:true });
  if ("ResizeObserver" in window) new ResizeObserver(update).observe(track);
  update();
})();
