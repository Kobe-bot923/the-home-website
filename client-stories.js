const storyTrack = document.querySelector("#story-track");
const storyControls = document.querySelector(".stories-controls");
const storyButtons = [...storyControls.querySelectorAll("button")];
const photoDialog = document.querySelector(".story-photo");
const dialogPhoto = photoDialog.querySelector("img");
const dialogCaption = photoDialog.querySelector("figcaption");

function updateStoryControls() {
  const maxScroll = storyTrack.scrollWidth - storyTrack.clientWidth;
  storyButtons[0].disabled = storyTrack.scrollLeft <= 2;
  storyButtons[1].disabled = storyTrack.scrollLeft >= maxScroll - 2;
}

storyControls.hidden = false;
storyButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const step = storyTrack.children[1].offsetLeft - storyTrack.children[0].offsetLeft;
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    storyTrack.scrollBy({ left: Number(button.dataset.storyStep) * step, behavior: reduceMotion ? "instant" : "smooth" });
  });
});
storyTrack.addEventListener("scroll", updateStoryControls, { passive: true });
window.addEventListener("resize", updateStoryControls);
updateStoryControls();

storyTrack.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !photoDialog.showModal) return;
  event.preventDefault();
  dialogPhoto.src = link.href;
  dialogPhoto.alt = link.querySelector("img").alt;
  dialogCaption.textContent = link.querySelector("span").textContent;
  photoDialog.showModal();
});
