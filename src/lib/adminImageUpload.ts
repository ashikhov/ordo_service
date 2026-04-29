/** Инициализация зон загрузки изображений в админке (drag-and-drop + выбор файла). */

import { setDropzonePreviewUrl } from "./createCompactImageDropzone.ts";

const ACCEPT_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/svg+xml"]);

function isAllowedImage(file: File): boolean {
  if (ACCEPT_TYPES.has(file.type)) return true;
  return /\.(png|jpe?g|webp|svg)$/i.test(file.name);
}

async function postUpload(file: File): Promise<{ url?: string; error?: string }> {
  const fd = new FormData();
  fd.append("file", file);
  const r = await fetch("/api/admin/upload", {
    method: "POST",
    credentials: "same-origin",
    body: fd,
  });
  const data = (await r.json().catch(() => ({}))) as { ok?: boolean; url?: string; error?: string };
  if (data.url) return { url: data.url };
  return { error: typeof data.error === "string" ? data.error : undefined };
}

export function bindAdminImageDropzones(scope: ParentNode = document): void {
  scope.querySelectorAll<HTMLElement>("[data-admin-file-dropzone]").forEach(root => {
    if (root.dataset.uploadBound === "1") return;
    root.dataset.uploadBound = "1";

    const input = root.querySelector<HTMLInputElement>(".admin-file-dropzone__native");
    const surface = root.querySelector<HTMLElement>(".admin-file-dropzone__surface");
    const chooseBtn = root.querySelector<HTMLButtonElement>(".admin-file-dropzone__choose");
    const status = root.querySelector<HTMLElement>('[data-role="upload-status"]');

    if (!input || !surface || !chooseBtn || !status) return;

    const setDragging = (on: boolean) => {
      root.classList.toggle("admin-file-dropzone--dragover", on);
    };

    const showStatus = (text: string, err = false) => {
      status.hidden = false;
      status.textContent = text;
      status.classList.toggle("admin-file-dropzone__status--err", err);
    };

    const runUpload = async (file: File | undefined) => {
      if (!file) return;
      if (!isAllowedImage(file)) {
        showStatus("Нужен файл PNG, JPEG, WebP или SVG.", true);
        return;
      }
      showStatus("Загрузка…", false);
      const data = await postUpload(file);
      input.value = "";
      if (data.url) {
        let note = "Адрес скопирован в буфер.";
        try {
          await navigator.clipboard.writeText(data.url);
        } catch {
          note = "Скопируйте адрес вручную.";
        }
        setDropzonePreviewUrl(root, data.url);
        const fillSel = root.dataset.fillTarget?.trim();
        if (fillSel) {
          const inp = document.querySelector(fillSel);
          if (inp instanceof HTMLInputElement) {
            inp.value = data.url;
            note = "Файл загружен, превью обновлено.";
          }
        }
        showStatus(`Готово: ${data.url} · ${note}`, false);
      } else {
        const err =
          data.error === "File too large"
            ? "Файл слишком большой (максимум 8 МБ)."
            : data.error === "Unsupported type"
              ? "Неподдерживаемый тип файла."
              : data.error === "Missing file"
                ? "Файл не получен."
                : data.error === "MIME mismatch"
                  ? "Тип файла не совпадает с расширением."
                  : data.error === "Expected multipart/form-data"
                    ? "Ошибка запроса к серверу."
                    : data.error ?? "Не удалось загрузить файл.";
        showStatus(err, true);
      }
    };

    chooseBtn.addEventListener("click", e => {
      e.preventDefault();
      e.stopPropagation();
      input.click();
    });

    surface.addEventListener("click", e => {
      const t = e.target as Node;
      if (chooseBtn.contains(t)) return;
      if (t === chooseBtn) return;
      input.click();
    });

    surface.addEventListener("keydown", e => {
      if (e.key !== "Enter" && e.key !== " ") return;
      if ((e.target as HTMLElement)?.closest?.(".admin-file-dropzone__choose")) return;
      e.preventDefault();
      input.click();
    });

    surface.setAttribute("role", "button");
    surface.tabIndex = 0;

    surface.addEventListener("dragenter", e => {
      e.preventDefault();
      e.stopPropagation();
      setDragging(true);
    });

    surface.addEventListener("dragover", e => {
      e.preventDefault();
      e.stopPropagation();
      if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
    });

    surface.addEventListener("dragleave", e => {
      e.preventDefault();
      e.stopPropagation();
      const next = e.relatedTarget as Node | null;
      if (next && surface.contains(next)) return;
      setDragging(false);
    });

    surface.addEventListener("drop", e => {
      e.preventDefault();
      e.stopPropagation();
      setDragging(false);
      const file = e.dataTransfer?.files?.[0];
      void runUpload(file);
    });

    input.addEventListener("change", () => {
      const file = input.files?.[0];
      void runUpload(file);
    });
  });
}
