import { bindAdminImageDropzones } from "../../lib/adminImageUpload.ts";
import { createCompactImageDropzone } from "../../lib/createCompactImageDropzone.ts";

type TechEdit = {
  id?: number;
  label: string;
  logoUrl: string;
  logoAlt: string;
  logoWidth: number;
  logoHeight: number;
};

const MAX_TECH = 50;

function normalize(raw: unknown): TechEdit[] {
  if (!Array.isArray(raw) || !raw.length) {
    return [
      {
        label: "",
        logoUrl: "",
        logoAlt: "",
        logoWidth: 32,
        logoHeight: 32,
      },
    ];
  }
  return raw.map(x => {
    const r = x as Record<string, unknown>;
    const lw = Number(r.logoWidth);
    const lh = Number(r.logoHeight);
    const idRaw = r.id;
    const id = typeof idRaw === "number" && idRaw >= 1 ? Math.floor(idRaw) : undefined;
    return {
      id,
      label: String(r.label ?? ""),
      logoUrl: String(r.logoUrl ?? ""),
      logoAlt: String(r.logoAlt ?? ""),
      logoWidth: Number.isFinite(lw) && lw >= 1 ? lw : 32,
      logoHeight: Number.isFinite(lh) && lh >= 1 ? lh : 32,
    };
  });
}

export function mountTechnologiesEditor(initial: unknown): void {
  const root = document.getElementById("technologies-root");
  const msg = document.getElementById("technologies-msg");

  let items = normalize(initial);

  function syncFromDom() {
    if (!root) return;
    root.querySelectorAll("[data-tech-card]").forEach((article, i) => {
      if (!items[i]) return;
      const labelEl = article.querySelector('[data-tech-field="label"]');
      const urlEl = article.querySelector('[data-tech-field="logoUrl"]');
      const altEl = article.querySelector('[data-tech-field="logoAlt"]');
      const wEl = article.querySelector('[data-tech-field="logoWidth"]');
      const hEl = article.querySelector('[data-tech-field="logoHeight"]');
      if (labelEl instanceof HTMLInputElement) items[i].label = labelEl.value;
      if (urlEl instanceof HTMLInputElement) items[i].logoUrl = urlEl.value;
      if (altEl instanceof HTMLInputElement) items[i].logoAlt = altEl.value;
      if (wEl instanceof HTMLInputElement) {
        const n = parseInt(wEl.value, 10);
        items[i].logoWidth = Number.isFinite(n) && n >= 1 ? n : 1;
      }
      if (hEl instanceof HTMLInputElement) {
        const n = parseInt(hEl.value, 10);
        items[i].logoHeight = Number.isFinite(n) && n >= 1 ? n : 1;
      }
    });
  }

  function render() {
    if (!root) return;
    root.replaceChildren();

    items.forEach((t, ti) => {
      const art = document.createElement("article");
      art.className = "admin-tech-card";
      art.dataset.techCard = "";

      const head = document.createElement("div");
      head.className = "admin-case-card__head";
      const h2 = document.createElement("h2");
      h2.className = "admin-case-card__title";
      h2.textContent = t.id ? `Технология (id ${t.id})` : "Новая технология";
      const rm = document.createElement("button");
      rm.type = "button";
      rm.className = "btn btn--secondary admin-case-card__remove";
      rm.textContent = "Удалить";
      rm.disabled = items.length <= 1;
      rm.addEventListener("click", () => {
        syncFromDom();
        if (items.length <= 1) return;
        items.splice(ti, 1);
        render();
      });
      head.append(h2, rm);
      art.appendChild(head);

      const labelIn = document.createElement("input");
      labelIn.type = "text";
      labelIn.dataset.techField = "label";
      labelIn.value = t.label;
      labelIn.autocomplete = "off";

      function addField(labelText: string, input: HTMLElement, wide?: boolean) {
        const row = document.createElement("div");
        row.className = "admin-field" + (wide ? " admin-field--wide" : "");
        const lab = document.createElement("label");
        lab.textContent = labelText;
        row.append(lab, input);
        art.appendChild(row);
      }

      addField("Название на карточке", labelIn);

      const sec = document.createElement("p");
      sec.className = "admin-case-card__section";
      sec.textContent = "Логотип";
      art.appendChild(sec);

      const urlId = `tech-logo-url-${ti}`;
      const logoUrl = document.createElement("input");
      logoUrl.type = "text";
      logoUrl.id = urlId;
      logoUrl.dataset.techField = "logoUrl";
      logoUrl.value = t.logoUrl;
      logoUrl.placeholder = "/uploads/...";

      const upSec = document.createElement("div");
      upSec.className = "admin-review-avatar-section";
      const upTitle = document.createElement("p");
      upTitle.className = "admin-review-avatar-section__title";
      upTitle.textContent = "Загрузить логотип";
      upSec.append(
        upTitle,
        createCompactImageDropzone("#" + urlId, "Загрузить изображение", {
          initialUrl: t.logoUrl.trim() || undefined,
        }),
      );
      art.appendChild(upSec);

      addField("Ссылка на логотип", logoUrl);

      const altIn = document.createElement("input");
      altIn.type = "text";
      altIn.dataset.techField = "logoAlt";
      altIn.value = t.logoAlt;
      addField("Подпись / alt", altIn);

      const wIn = document.createElement("input");
      wIn.type = "number";
      wIn.min = "1";
      wIn.dataset.techField = "logoWidth";
      wIn.value = String(t.logoWidth);
      addField("Ширина (px)", wIn);

      const hIn = document.createElement("input");
      hIn.type = "number";
      hIn.min = "1";
      hIn.dataset.techField = "logoHeight";
      hIn.value = String(t.logoHeight);
      addField("Высота (px)", hIn);

      root.appendChild(art);
    });

    bindAdminImageDropzones(root);
  }

  document.getElementById("technologies-add")?.addEventListener("click", () => {
    if (items.length >= MAX_TECH) {
      if (msg) {
        msg.hidden = false;
        msg.className = "msg err";
        msg.textContent = `Не больше ${MAX_TECH} технологий`;
      }
      return;
    }
    syncFromDom();
    items.push({
      label: "",
      logoUrl: "",
      logoAlt: "",
      logoWidth: 32,
      logoHeight: 32,
    });
    render();
  });

  document.getElementById("technologies-save")?.addEventListener("click", async () => {
    syncFromDom();
    if (!msg) return;
    const payload = items.map(t => ({
      ...(t.id !== undefined ? { id: t.id } : {}),
      label: t.label.trim(),
      logoUrl: t.logoUrl.trim(),
      logoAlt: t.logoAlt.trim(),
      logoWidth: t.logoWidth,
      logoHeight: t.logoHeight,
    }));

    msg.hidden = true;
    const r = await fetch("/api/admin/technologies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ technologies: payload }),
    });
    let errText = "Ошибка сохранения";
    if (!r.ok) {
      try {
        const data = (await r.json()) as { error?: string };
        if (data && typeof data.error === "string") errText = data.error;
      } catch {
        /* ignore */
      }
    }
    msg.hidden = false;
    msg.className = "msg " + (r.ok ? "ok" : "err");
    msg.textContent = r.ok ? "Сохранено" : errText;
    if (r.ok) window.location.reload();
  });

  render();
}

function readInitialFromDom(): unknown {
  const el = document.getElementById("admin-technologies-state");
  if (!el?.textContent) return [];
  try {
    return JSON.parse(el.textContent);
  } catch {
    return [];
  }
}

mountTechnologiesEditor(readInitialFromDom());
