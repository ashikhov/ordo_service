import { bindAdminImageDropzones } from "../../lib/adminImageUpload.ts";
import { createCompactImageDropzone } from "../../lib/createCompactImageDropzone.ts";
import { normalizeCaseMetricsFromUnknownArr } from "../../lib/caseMetrics.ts";
import type { CaseEditorModel, TechnologyEditorModel } from "../../lib/content.ts";

const MAX_CASES = 50;
const MAX_METRICS = 20;

function emptyCase(techOptions: TechnologyEditorModel[]): CaseEditorModel {
  const ids = techOptions.map(t => t.id);
  return {
    title: "",
    logoUrl: "",
    logoAlt: "",
    logoWidth: 101,
    logoHeight: 50,
    avatarUrl: "",
    authorName: "",
    authorRole: "",
    quote: "",
    metrics: [{ value: "", unit: "", description: "" }],
    stackIds: ids.length ? [...ids] : [],
  };
}

function normalizeIncoming(raw: unknown, techOptions: TechnologyEditorModel[]): CaseEditorModel {
  const validIds = new Set(techOptions.map(t => t.id));
  if (!raw || typeof raw !== "object") return emptyCase(techOptions);
  const r = raw as Record<string, unknown>;
  const metrics = normalizeCaseMetricsFromUnknownArr(r.metrics ?? []);
  let stackIds = Array.isArray(r.stackIds)
    ? r.stackIds.map(x => Math.floor(Number(x))).filter(id => validIds.has(id))
    : [];
  /* Обратная совместимость со старым полем stackKeys */
  if (!stackIds.length && Array.isArray(r.stackKeys)) {
    const slugToId = new Map(
      techOptions.filter((t): t is TechnologyEditorModel & { slug: string } => Boolean(t.slug)).map(t => [
        t.slug,
        t.id,
      ]),
    );
    stackIds = r.stackKeys.map(k => slugToId.get(String(k))).filter((id): id is number => id !== undefined);
  }
  if (!stackIds.length && techOptions.length) stackIds = techOptions.map(t => t.id);
  const lw = Number(r.logoWidth);
  const lh = Number(r.logoHeight);
  return {
    title: String(r.title ?? ""),
    logoUrl: String(r.logoUrl ?? ""),
    logoAlt: String(r.logoAlt ?? ""),
    logoWidth: Number.isFinite(lw) && lw >= 1 ? lw : 101,
    logoHeight: Number.isFinite(lh) && lh >= 1 ? lh : 50,
    avatarUrl: String(r.avatarUrl ?? ""),
    authorName: String(r.authorName ?? ""),
    authorRole: String(r.authorRole ?? ""),
    quote: String(r.quote ?? ""),
    metrics,
    stackIds,
  };
}

export function mountCasesEditor(initialCases: unknown, techOptionsInput: unknown): void {
  const techOptions: TechnologyEditorModel[] = Array.isArray(techOptionsInput)
    ? (techOptionsInput as TechnologyEditorModel[])
    : [];

  const root = document.getElementById("cases-root");
  const msg = document.getElementById("cases-msg");

  let cases: CaseEditorModel[];
  if (Array.isArray(initialCases) && initialCases.length) {
    cases = initialCases.map(c => normalizeIncoming(c, techOptions));
  } else {
    cases = [emptyCase(techOptions)];
  }

  function syncFromDom() {
    const articles = root?.querySelectorAll(".admin-case-card");
    if (!articles) return;
    articles.forEach((article, ci) => {
      if (!cases[ci]) return;
      const q = (sel: string) => article.querySelector(sel);
      const titleEl = q('[data-case-field="title"]');
      const quoteEl = q('[data-case-field="quote"]');
      const logoUrlEl = q('[data-case-field="logoUrl"]');
      const logoAltEl = q('[data-case-field="logoAlt"]');
      const logoWEl = q('[data-case-field="logoWidth"]');
      const logoHEl = q('[data-case-field="logoHeight"]');
      const avatarUrlEl = q('[data-case-field="avatarUrl"]');
      const authorNameEl = q('[data-case-field="authorName"]');
      const authorRoleEl = q('[data-case-field="authorRole"]');
      if (titleEl instanceof HTMLInputElement) cases[ci].title = titleEl.value;
      if (quoteEl instanceof HTMLTextAreaElement) cases[ci].quote = quoteEl.value;
      if (logoUrlEl instanceof HTMLInputElement) cases[ci].logoUrl = logoUrlEl.value;
      if (logoAltEl instanceof HTMLInputElement) cases[ci].logoAlt = logoAltEl.value;
      if (logoWEl instanceof HTMLInputElement) {
        const n = parseInt(logoWEl.value, 10);
        cases[ci].logoWidth = Number.isFinite(n) && n >= 1 ? n : 1;
      }
      if (logoHEl instanceof HTMLInputElement) {
        const n = parseInt(logoHEl.value, 10);
        cases[ci].logoHeight = Number.isFinite(n) && n >= 1 ? n : 1;
      }
      if (avatarUrlEl instanceof HTMLInputElement) cases[ci].avatarUrl = avatarUrlEl.value;
      if (authorNameEl instanceof HTMLInputElement) cases[ci].authorName = authorNameEl.value;
      if (authorRoleEl instanceof HTMLInputElement) cases[ci].authorRole = authorRoleEl.value;

      const metricRows = article.querySelectorAll(".admin-metric-row");
      cases[ci].metrics = [...metricRows].map(row => {
        const v = row.querySelector('[data-metric-field="value"]');
        const u = row.querySelector('[data-metric-field="unit"]');
        const us = row.querySelector('[data-metric-field="unitSmall"]');
        const d = row.querySelector('[data-metric-field="description"]');
        return {
          value: v instanceof HTMLInputElement ? v.value : "",
          unit: u instanceof HTMLInputElement ? u.value : "",
          unitSmall: us instanceof HTMLInputElement ? us.checked : false,
          description: d instanceof HTMLInputElement ? d.value : "",
        };
      });

      const stackBox = article.querySelector('[data-case-field="stackIds"]');
      if (stackBox) {
        const ids: number[] = [];
        stackBox.querySelectorAll("input[data-stack-tech-id]").forEach(el => {
          if (el instanceof HTMLInputElement && el.checked) {
            const id = Math.floor(Number(el.dataset.stackTechId));
            if (Number.isFinite(id)) ids.push(id);
          }
        });
        cases[ci].stackIds = ids.length ? ids : cases[ci].stackIds;
      }
    });
  }

  function renderMetricsBlock(ci: number, c: CaseEditorModel) {
    const wrap = document.createElement("div");
    wrap.className = "admin-case-metrics";

    c.metrics.forEach((m, mi) => {
      const row = document.createElement("div");
      row.className = "admin-metric-row";
      const vLab = document.createElement("label");
      vLab.className = "admin-metric-row__cell";
      vLab.innerHTML = `<span class="admin-metric-row__lab">Значение</span>`;
      const vIn = document.createElement("input");
      vIn.type = "text";
      vIn.dataset.metricField = "value";
      vIn.value = m.value;
      vLab.appendChild(vIn);

      const uLab = document.createElement("label");
      uLab.className = "admin-metric-row__cell admin-metric-row__cell--unit";
      uLab.innerHTML = `<span class="admin-metric-row__lab">Единица</span>`;
      const uIn = document.createElement("input");
      uIn.type = "text";
      uIn.dataset.metricField = "unit";
      uIn.placeholder = "%, мин., п.п.";
      uIn.value = m.unit;
      uLab.appendChild(uIn);

      const smallLab = document.createElement("div");
      smallLab.className = "admin-metric-row__cell admin-metric-row__cell--checkbox";
      const smallTitle = document.createElement("span");
      smallTitle.className = "admin-metric-row__lab";
      smallTitle.textContent = "Размер";
      const checkRow = document.createElement("label");
      checkRow.className = "admin-metric-row__check-row";
      const smallCb = document.createElement("input");
      smallCb.type = "checkbox";
      smallCb.dataset.metricField = "unitSmall";
      smallCb.checked = Boolean(m.unitSmall);
      smallCb.title = "Меньший шрифт для единицы";
      const smallSpan = document.createElement("span");
      smallSpan.className = "admin-metric-row__check-label";
      smallSpan.textContent = "Мелкая единица";
      checkRow.append(smallCb, smallSpan);
      smallLab.append(smallTitle, checkRow);

      const dLab = document.createElement("label");
      dLab.className = "admin-metric-row__cell admin-metric-row__cell--wide";
      dLab.innerHTML = `<span class="admin-metric-row__lab">Подпись</span>`;
      const dIn = document.createElement("input");
      dIn.type = "text";
      dIn.dataset.metricField = "description";
      dIn.value = m.description;
      dLab.appendChild(dIn);

      const rm = document.createElement("button");
      rm.type = "button";
      rm.className = "btn btn--secondary admin-metric-row__remove";
      rm.textContent = "Удалить";
      rm.disabled = c.metrics.length <= 1;
      rm.title = c.metrics.length <= 1 ? "Нужна минимум одна метрика" : "Удалить строку";

      rm.addEventListener("click", () => {
        syncFromDom();
        if (cases[ci].metrics.length <= 1) return;
        cases[ci].metrics.splice(mi, 1);
        render();
      });

      row.append(vLab, uLab, smallLab, dLab, rm);
      wrap.appendChild(row);
    });

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "btn btn--secondary admin-case-metrics__add";
    addBtn.textContent = "Добавить метрику";
    addBtn.disabled = c.metrics.length >= MAX_METRICS;
    addBtn.addEventListener("click", () => {
      syncFromDom();
      if (cases[ci].metrics.length >= MAX_METRICS) return;
      cases[ci].metrics.push({ value: "", unit: "", description: "" });
      render();
    });

    wrap.appendChild(addBtn);
    return wrap;
  }

  function render() {
    if (!root) return;
    root.replaceChildren();

    cases.forEach((c, ci) => {
      const art = document.createElement("article");
      art.className = "admin-case-card";
      art.dataset.caseIndex = String(ci);

      const head = document.createElement("div");
      head.className = "admin-case-card__head";
      const h2 = document.createElement("h2");
      h2.className = "admin-case-card__title";
      h2.textContent = `Кейс ${ci + 1}`;
      const rmCase = document.createElement("button");
      rmCase.type = "button";
      rmCase.className = "btn btn--secondary admin-case-card__remove";
      rmCase.textContent = "Удалить кейс";
      rmCase.disabled = cases.length <= 1;
      rmCase.title = cases.length <= 1 ? "Нужен минимум один кейс" : "Удалить кейс";
      rmCase.addEventListener("click", () => {
        syncFromDom();
        if (cases.length <= 1) return;
        cases.splice(ci, 1);
        render();
      });
      head.append(h2, rmCase);
      art.appendChild(head);

      function addField(labelText: string, child: HTMLElement, wide?: boolean) {
        const row = document.createElement("div");
        row.className = "admin-field" + (wide ? " admin-field--wide" : "");
        const lab = document.createElement("label");
        lab.textContent = labelText;
        row.append(lab, child);
        art.appendChild(row);
      }

      const titleIn = document.createElement("input");
      titleIn.type = "text";
      titleIn.dataset.caseField = "title";
      titleIn.value = c.title;
      titleIn.autocomplete = "off";
      addField("Название", titleIn);

      const quoteTa = document.createElement("textarea");
      quoteTa.className = "admin-textarea-prose";
      quoteTa.dataset.caseField = "quote";
      quoteTa.rows = 5;
      quoteTa.value = c.quote;
      addField("Цитата / описание", quoteTa, true);

      const secLogo = document.createElement("p");
      secLogo.className = "admin-case-card__section";
      secLogo.textContent = "Логотип";
      art.appendChild(secLogo);

      const logoUrlId = `case-logo-url-${ci}`;
      const logoUrl = document.createElement("input");
      logoUrl.type = "hidden";
      logoUrl.id = logoUrlId;
      logoUrl.dataset.caseField = "logoUrl";
      logoUrl.value = c.logoUrl;

      const logoUploadSec = document.createElement("div");
      logoUploadSec.className = "admin-review-avatar-section";
      const logoUploadTitle = document.createElement("p");
      logoUploadTitle.className = "admin-review-avatar-section__title";
      logoUploadTitle.textContent = "Загрузить логотип";
      logoUploadSec.append(
        logoUploadTitle,
        createCompactImageDropzone("#" + logoUrlId, "Загрузить изображение логотипа", {
          initialUrl: c.logoUrl.trim() || undefined,
        }),
      );
      art.appendChild(logoUploadSec);
      art.appendChild(logoUrl);

      const logoAlt = document.createElement("input");
      logoAlt.type = "text";
      logoAlt.dataset.caseField = "logoAlt";
      logoAlt.value = c.logoAlt;
      addField("Alt логотипа", logoAlt);

      const logoW = document.createElement("input");
      logoW.type = "number";
      logoW.min = "1";
      logoW.dataset.caseField = "logoWidth";
      logoW.value = String(c.logoWidth);
      addField("Ширина (px)", logoW);

      const logoH = document.createElement("input");
      logoH.type = "number";
      logoH.min = "1";
      logoH.dataset.caseField = "logoHeight";
      logoH.value = String(c.logoHeight);
      addField("Высота (px)", logoH);

      const secAuth = document.createElement("p");
      secAuth.className = "admin-case-card__section";
      secAuth.textContent = "Автор отзыва";
      art.appendChild(secAuth);

      const avatarUrlId = `case-avatar-url-${ci}`;
      const avatarUrl = document.createElement("input");
      avatarUrl.type = "hidden";
      avatarUrl.id = avatarUrlId;
      avatarUrl.dataset.caseField = "avatarUrl";
      avatarUrl.value = c.avatarUrl;

      const avatarUploadSec = document.createElement("div");
      avatarUploadSec.className = "admin-review-avatar-section";
      const avatarUploadTitle = document.createElement("p");
      avatarUploadTitle.className = "admin-review-avatar-section__title";
      avatarUploadTitle.textContent = "Загрузить аватар";
      avatarUploadSec.append(
        avatarUploadTitle,
        createCompactImageDropzone("#" + avatarUrlId, "Загрузить изображение аватара", {
          initialUrl: c.avatarUrl.trim() || undefined,
          variant: "avatar",
        }),
      );
      art.appendChild(avatarUploadSec);
      art.appendChild(avatarUrl);

      const authorName = document.createElement("input");
      authorName.type = "text";
      authorName.dataset.caseField = "authorName";
      authorName.value = c.authorName;
      addField("Имя", authorName);

      const authorRole = document.createElement("input");
      authorRole.type = "text";
      authorRole.dataset.caseField = "authorRole";
      authorRole.value = c.authorRole;
      addField("Должность / роль", authorRole);

      const secStack = document.createElement("p");
      secStack.className = "admin-case-card__section";
      secStack.textContent = "Стек на карточке";
      art.appendChild(secStack);

      const stackWrap = document.createElement("div");
      stackWrap.className = "admin-stack-pick admin-stack-grid";
      stackWrap.dataset.caseField = "stackIds";

      const selectedSet = new Set(c.stackIds);
      for (const t of techOptions) {
        const item = document.createElement("label");
        item.className = "admin-stack-item";
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.dataset.stackTechId = String(t.id);
        cb.checked = selectedSet.has(t.id);
        item.appendChild(cb);
        item.appendChild(document.createTextNode(" " + (t.label || `Технология #${t.id}`)));
        stackWrap.appendChild(item);
      }

      const stackRow = document.createElement("div");
      stackRow.className = "admin-field admin-field--wide";
      const stackLab = document.createElement("label");
      const stackTitle = document.createElement("span");
      stackTitle.textContent = "Технологии";
      const hint = document.createElement("span");
      hint.className = "admin-field__hint";
      hint.textContent = " — на карточке кейса, можно несколько";
      stackLab.append(stackTitle, hint);
      stackRow.append(stackLab, stackWrap);
      art.appendChild(stackRow);

      const secMet = document.createElement("p");
      secMet.className = "admin-case-card__section";
      secMet.textContent = "Метрики";
      art.appendChild(secMet);

      art.appendChild(renderMetricsBlock(ci, c));

      root.appendChild(art);
    });

    bindAdminImageDropzones(root);
  }

  function collect(): CaseEditorModel[] {
    syncFromDom();
    return cases.map(c => ({
      title: c.title.trim(),
      logoUrl: c.logoUrl.trim(),
      logoAlt: c.logoAlt.trim(),
      logoWidth: c.logoWidth,
      logoHeight: c.logoHeight,
      avatarUrl: c.avatarUrl.trim(),
      authorName: c.authorName.trim(),
      authorRole: c.authorRole.trim(),
      quote: c.quote.trim(),
      metrics: c.metrics.map(m => ({
        value: m.value.trim(),
        unit: m.unit.trim(),
        ...(m.unitSmall ? { unitSmall: true as const } : {}),
        description: m.description.trim(),
      })),
      stackIds: [...c.stackIds],
    }));
  }

  document.getElementById("cases-add")?.addEventListener("click", () => {
    if (cases.length >= MAX_CASES) {
      if (msg) {
        msg.hidden = false;
        msg.className = "msg err";
        msg.textContent = `Не больше ${MAX_CASES} кейсов`;
      }
      return;
    }
    syncFromDom();
    cases.push(emptyCase(techOptions));
    render();
  });

  document.getElementById("cases-save")?.addEventListener("click", async () => {
    const payload = collect();
    if (!msg || !root) return;
    msg.hidden = true;
    const r = await fetch("/api/admin/cases", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ cases: payload }),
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
  });

  render();
}

function readInitialFromDom(): { cases: unknown; technologies: TechnologyEditorModel[] } {
  const el = document.getElementById("admin-cases-state");
  if (!el?.textContent) return { cases: [], technologies: [] };
  try {
    const parsed = JSON.parse(el.textContent) as unknown;
    if (Array.isArray(parsed)) {
      return { cases: parsed, technologies: [] };
    }
    if (parsed && typeof parsed === "object") {
      const o = parsed as Record<string, unknown>;
      return {
        cases: o.cases ?? [],
        technologies: Array.isArray(o.technologies) ? (o.technologies as TechnologyEditorModel[]) : [],
      };
    }
    return { cases: [], technologies: [] };
  } catch {
    return { cases: [], technologies: [] };
  }
}

const initial = readInitialFromDom();
mountCasesEditor(initial.cases, initial.technologies);
