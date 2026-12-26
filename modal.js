const dialog = document.querySelector(".project-modal");
const modalTitle = dialog.querySelector(".modal-title");
const modalCategory = dialog.querySelector(".modal-category");
const modalDescription = dialog.querySelector(".modal-description");
const modalImage = dialog.querySelector(".modal-image");
const modalGallery = dialog.querySelector(".modal-gallery");
const modalCount = dialog.querySelector(".modal-count");
const modalLink = dialog.querySelector(".modal-link");
const modalDivider = dialog.querySelector(".modal-divider");
const modalDetailContents = dialog.querySelectorAll(".modal-detail-content");
const closeButton = dialog.querySelector(".modal-close");
const defaultCloseText = closeButton.textContent;
const previousButton = dialog.querySelector(".modal-previous");
const nextButton = dialog.querySelector(".modal-next");
const isProjectOverlay = dialog.classList.contains("project-overlay");
const isHebrew = document.documentElement.lang === "he";

const labels = isHebrew
  ? {
      open: "פתיחת פרטי הפרויקט",
      image: "תמונה",
      visit: "לצפייה באתר הפרויקט",
    }
  : {
      open: "Open project details",
      image: "Image",
      visit: "Visit project website",
    };

let galleryImages = [];
let galleryIndex = 0;
const projectTriggers = new WeakMap();

function showImage(index) {
  galleryIndex = (index + galleryImages.length) % galleryImages.length;
  modalImage.src = galleryImages[galleryIndex];
  modalImage.alt = `${modalTitle.textContent} — ${labels.image} ${galleryIndex + 1}`;
  modalCount.textContent = `${galleryIndex + 1} / ${galleryImages.length}`;
}

function showOverlay(project) {
  modalCategory.hidden = dialog.dataset.overlay !== "standard";
  modalGallery.replaceChildren();
  modalGallery.hidden = false;

  galleryImages.forEach((src, index) => {
    const image = document.createElement("img");
    image.className = "modal-image";
    image.src = src;
    image.alt = `${modalTitle.textContent} - ${labels.image} ${index + 1}`;
    modalGallery.append(image);
  });

  if (!galleryImages.length) {
    const placeholder = document.createElement("p");
    placeholder.className = "modal-placeholder";
    placeholder.textContent = modalTitle.textContent;
    modalGallery.append(placeholder);
  }
}

function openProject(project) {
  if (dialog.open) return;
  const title = project.querySelector(".ttl").innerText.replace(/\s+/g, " ").trim();
  const descriptionElement = project.querySelector(".desc");
  const description = isProjectOverlay
    ? descriptionElement?.innerText.replace(/\s+/g, " ").trim() ?? ""
    : descriptionElement?.textContent.trim() ?? "";
  const category = project.querySelector(".idx")?.textContent.trim() ?? "";
  const imageNames = project.dataset.gallery?.split(",").filter(Boolean);
  const coverImage = project.querySelector(".tile img.art")?.getAttribute("src");

  const detailContent = Array.from(modalDetailContents).find(
    (content) => content.dataset.detail === project.dataset.overlay
  );
  const isDetailOverlay = Boolean(detailContent);
  dialog.dataset.overlay = project.dataset.overlay ?? "standard";
  modalTitle.textContent = project.dataset.modalTitle ?? title;
  modalCategory.textContent = category;
  modalDescription.textContent = project.dataset.modalDescription ?? description;
  modalCategory.hidden = isDetailOverlay && !project.hasAttribute("data-show-category");
  closeButton.textContent = isDetailOverlay ? "×" : defaultCloseText;
  modalDetailContents.forEach((content) => {
    content.hidden = content !== detailContent;
  });
  if (modalDivider) modalDivider.hidden = !isProjectOverlay && !isDetailOverlay;
  galleryImages = imageNames?.map((image) => `assets/img/${image}`) ?? (coverImage ? [coverImage] : []);
  if (isDetailOverlay) {
    modalGallery.hidden = true;
  } else if (isProjectOverlay) {
    showOverlay(project);
  } else {
    modalGallery.hidden = galleryImages.length === 0;

    if (galleryImages.length) {
      showImage(0);
    } else {
      modalImage.removeAttribute("src");
      modalImage.alt = "";
      modalCount.textContent = "";
    }

    const showControls = galleryImages.length > 1;
    previousButton.hidden = !showControls;
    nextButton.hidden = !showControls;
    modalCount.hidden = !showControls;
  }

  modalLink.removeAttribute("aria-disabled");
  modalLink.removeAttribute("role");
  modalLink.removeAttribute("title");
  if (project.dataset.projectUrl) {
    modalLink.href = project.dataset.projectUrl;
    modalLink.textContent = project.dataset.modalLinkLabel ?? (project.dataset.overlay === "alec"
      ? (isHebrew ? "לכניסה לאתר ↖" : "Visit website ↗")
      : (isProjectOverlay && !isHebrew ? "Visit live website ↗" : labels.visit));
    modalLink.hidden = false;
  } else if (isDetailOverlay && project.dataset.modalLinkLabel) {
    // Retain the designed CTA without sending visitors to an unrelated website.
    modalLink.removeAttribute("href");
    modalLink.textContent = project.dataset.modalLinkLabel;
    modalLink.setAttribute("role", "link");
    modalLink.setAttribute("aria-disabled", "true");
    modalLink.title = isHebrew ? "קישור לפרויקט טרם הוגדר" : "Project link not yet available";
    modalLink.hidden = false;
  } else {
    modalLink.removeAttribute("href");
    modalLink.hidden = true;
  }

  projectTriggers.get(project)?.focus({ preventScroll: true });
  dialog.showModal();
  dialog.querySelector(".modal-panel").scrollTop = 0;
  closeButton.focus({ preventScroll: true });
}

document.querySelectorAll("[data-project-modal]").forEach((project) => {
  const trigger = project.querySelector(".label");
  trigger.setAttribute("role", "button");
  trigger.tabIndex = 0;
  trigger.setAttribute("aria-haspopup", "dialog");
  const title = project.querySelector(".ttl").innerText.replace(/\s+/g, " ").trim();
  trigger.setAttribute("aria-label", `${labels.open}: ${title}`);
  projectTriggers.set(project, trigger);

  trigger.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    if (!event.repeat) openProject(project);
  });

  project.addEventListener("click", (event) => {
    if (event.target.closest("a")) return;
    openProject(project);
  });
});

closeButton.addEventListener("click", () => dialog.close());
previousButton?.addEventListener("click", () => showImage(galleryIndex - 1));
nextButton?.addEventListener("click", () => showImage(galleryIndex + 1));

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

dialog.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    dialog.close();
    return;
  }
  if (isProjectOverlay || Array.from(modalDetailContents).some((content) => !content.hidden) || galleryImages.length < 2) return;
  if (event.key === "ArrowLeft") showImage(galleryIndex - 1);
  if (event.key === "ArrowRight") showImage(galleryIndex + 1);
});
