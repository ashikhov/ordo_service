/**
 * Компактная зона загрузки изображения для админки.
 * После `bindAdminImageDropzones` успешный ответ API подставляет URL в поле по `data-fill-target` (селектор).
 */
export type CompactImageDropzoneOptions = {
  /** Текущий URL — показывается как превью над зоной загрузки */
  initialUrl?: string;
  /** Круглое превью для аватаров */
  variant?: "avatar";
};

/** Обновить превью внутри зоны загрузки (после успешного аплоада или при необходимости). */
export function setDropzonePreviewUrl(dropzoneRoot: HTMLElement, url: string): void {
  const u = url.trim();
  const wrap = dropzoneRoot.querySelector<HTMLElement>('[data-role="dropzone-preview"]');
  const img = dropzoneRoot.querySelector<HTMLImageElement>('[data-role="dropzone-preview-img"]');
  if (!wrap || !img) return;
  if (!u) {
    wrap.hidden = true;
    wrap.classList.remove("admin-file-dropzone__preview--active");
    img.removeAttribute("src");
    return;
  }
  img.src = u;
  wrap.hidden = false;
  wrap.classList.add("admin-file-dropzone__preview--active");
}

export function createCompactImageDropzone(
  fillSelector: string,
  ariaLabel = "Загрузить изображение",
  options?: CompactImageDropzoneOptions,
): HTMLElement {
  const wrap = document.createElement("div");
  wrap.className = "admin-file-dropzone admin-file-dropzone--compact";
  wrap.setAttribute("data-admin-file-dropzone", "");
  wrap.dataset.fillTarget = fillSelector;

  const nat = document.createElement("input");
  nat.type = "file";
  nat.className = "admin-file-dropzone__native";
  nat.accept = "image/png,image/jpeg,image/webp,image/svg+xml";
  nat.tabIndex = -1;
  nat.setAttribute("aria-hidden", "true");

  const previewWrap = document.createElement("div");
  previewWrap.className = "admin-file-dropzone__preview";
  previewWrap.setAttribute("data-role", "dropzone-preview");
  const previewImg = document.createElement("img");
  previewImg.className = "admin-file-dropzone__preview-img";
  previewImg.setAttribute("data-role", "dropzone-preview-img");
  previewImg.alt = "";
  previewImg.decoding = "async";
  previewImg.loading = "lazy";
  previewWrap.appendChild(previewImg);

  const initial = options?.initialUrl?.trim() ?? "";
  if (options?.variant === "avatar") {
    previewWrap.classList.add("admin-file-dropzone__preview--avatar");
  }
  if (initial) {
    previewImg.src = initial;
    previewWrap.classList.add("admin-file-dropzone__preview--active");
  } else {
    previewWrap.hidden = true;
  }

  const surface = document.createElement("div");
  surface.className = "admin-file-dropzone__surface";
  surface.setAttribute("aria-label", ariaLabel);

  const line1 = document.createElement("span");
  line1.className = "admin-file-dropzone__line";
  const strong = document.createElement("strong");
  strong.textContent = "Перетащите изображение сюда";
  line1.appendChild(strong);

  const lineOr = document.createElement("span");
  lineOr.className = "admin-file-dropzone__line admin-file-dropzone__line--muted";
  lineOr.textContent = "или";

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn btn--secondary admin-file-dropzone__choose";
  btn.textContent = "Выбрать файл";

  const fmt = document.createElement("span");
  fmt.className = "admin-file-dropzone__formats";
  fmt.textContent = "PNG · JPEG · WebP · SVG";

  surface.append(line1, lineOr, btn, fmt);

  const status = document.createElement("p");
  status.className = "admin-file-dropzone__status";
  status.setAttribute("data-role", "upload-status");
  status.hidden = true;

  wrap.append(nat, previewWrap, surface, status);
  return wrap;
}
