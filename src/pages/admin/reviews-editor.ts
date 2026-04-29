import { reviewsEditorStateToPayload } from "../../lib/reviewsEditorPayload.ts";
import { bindAdminImageDropzones } from "../../lib/adminImageUpload.ts";
import { createCompactImageDropzone } from "../../lib/createCompactImageDropzone.ts";
import type { ReviewCardFields, ReviewsEditorState } from "../../lib/reviewsEditorTypes.ts";

function cardFields(raw: unknown): ReviewCardFields {
  if (!raw || typeof raw !== "object") {
    return { text: "", authorName: "", authorRole: "", avatarUrl: "" };
  }
  const x = raw as Record<string, unknown>;
  return {
    text: String(x.text ?? ""),
    authorName: String(x.authorName ?? ""),
    authorRole: String(x.authorRole ?? ""),
    avatarUrl: String(x.avatarUrl ?? ""),
  };
}

export function mountReviewsEditor(initialState: unknown): void {
  const root = document.getElementById("reviews-root");
  const msg = document.getElementById("reviews-msg");

  function safeState(raw: unknown): ReviewsEditorState {
    if (!raw || typeof raw !== "object") {
      return {
        left: [],
        center: { text: "", authorName: "", authorRole: "", avatarUrl: "", variant: "featured" },
        right: [],
      };
    }
    const o = raw as Record<string, unknown>;
    const centerRaw = o.center as Record<string, unknown> | undefined;
    return {
      left: Array.isArray(o.left) ? o.left.map(cardFields) : [],
      center: {
        ...cardFields(centerRaw),
        variant: centerRaw?.variant === "default" ? "default" : "featured",
      },
      right: Array.isArray(o.right) ? o.right.map(cardFields) : [],
    };
  }

  let state = safeState(initialState);

  function syncFromDom() {
    if (!root) return;
    root.querySelectorAll(".admin-review-card").forEach(article => {
      const col = article.getAttribute("data-review-col");
      const idxStr = article.getAttribute("data-review-index");
      const textEl = article.querySelector('[data-field="text"]');
      const nameEl = article.querySelector('[data-field="authorName"]');
      const roleEl = article.querySelector('[data-field="authorRole"]');
      const avEl = article.querySelector('[data-field="avatarUrl"]');
      const text = textEl instanceof HTMLTextAreaElement ? textEl.value : "";
      const authorName = nameEl instanceof HTMLInputElement ? nameEl.value : "";
      const authorRole = roleEl instanceof HTMLInputElement ? roleEl.value : "";
      const avatarUrl = avEl instanceof HTMLInputElement ? avEl.value : "";
      if (col === "center") {
        const varEl = article.querySelector('[data-field="variant"]');
        const variant =
          varEl instanceof HTMLSelectElement && varEl.value === "default" ? "default" : "featured";
        state.center = { ...state.center, text, authorName, authorRole, avatarUrl, variant };
        return;
      }
      const idx = Number(idxStr);
      if (!Number.isFinite(idx)) return;
      const arr = col === "left" ? state.left : state.right;
      if (!arr[idx]) return;
      arr[idx] = { text, authorName, authorRole, avatarUrl };
    });
  }

  function addLabeledField(parent: HTMLElement, labelText: string, inputEl: HTMLElement, wide?: boolean) {
    const row = document.createElement("div");
    row.className = "admin-field" + (wide ? " admin-field--wide" : "");
    const lab = document.createElement("label");
    lab.textContent = labelText;
    row.append(lab, inputEl);
    parent.appendChild(row);
  }

  function fillCardBody(article: HTMLElement, card: ReviewsEditorState["left"][number], avatarInputId: string) {
    const ta = document.createElement("textarea");
    ta.className = "admin-textarea-prose";
    ta.dataset.field = "text";
    ta.rows = 5;
    ta.value = card.text;
    addLabeledField(article, "Текст отзыва", ta, true);

    const nameIn = document.createElement("input");
    nameIn.type = "text";
    nameIn.dataset.field = "authorName";
    nameIn.value = card.authorName;
    nameIn.autocomplete = "off";
    addLabeledField(article, "Имя клиента", nameIn);

    const roleIn = document.createElement("input");
    roleIn.type = "text";
    roleIn.dataset.field = "authorRole";
    roleIn.value = card.authorRole;
    roleIn.autocomplete = "off";
    addLabeledField(article, "Компания", roleIn);

    const avIn = document.createElement("input");
    avIn.type = "hidden";
    avIn.id = avatarInputId;
    avIn.dataset.field = "avatarUrl";
    avIn.value = card.avatarUrl;
    const fillSel = "#" + avatarInputId;

    const avSec = document.createElement("div");
    avSec.className = "admin-review-avatar-section";
    const avTitle = document.createElement("p");
    avTitle.className = "admin-review-avatar-section__title";
    avTitle.textContent = "Аватар";
    avSec.appendChild(avTitle);
    avSec.appendChild(
      createCompactImageDropzone(fillSel, "Загрузить изображение аватара", {
        initialUrl: card.avatarUrl.trim() || undefined,
        variant: "avatar",
      }),
    );
    article.appendChild(avSec);
    article.appendChild(avIn);
  }

  function renderSideCard(
    col: "left" | "right",
    index: number,
    card: ReviewsEditorState["left"][number],
  ) {
    const article = document.createElement("article");
    article.className = "admin-review-card";
    article.dataset.reviewCol = col;
    article.dataset.reviewIndex = String(index);

    const head = document.createElement("div");
    head.className = "admin-review-card__head";
    const title = document.createElement("h4");
    title.className = "admin-review-card__title";
    title.textContent = col === "left" ? `Слева · ${index + 1}` : `Справа · ${index + 1}`;
    head.appendChild(title);
    article.appendChild(head);

    const id = "review-avatar-" + col + "-" + index;
    fillCardBody(article, card, id);
    return article;
  }

  function renderCenterCard() {
    const article = document.createElement("article");
    article.className = "admin-review-card admin-review-card--center";
    article.dataset.reviewCol = "center";

    const head = document.createElement("div");
    head.className = "admin-review-card__head";
    const title = document.createElement("h4");
    title.className = "admin-review-card__title";
    title.textContent = "Центр (главная карточка)";
    head.appendChild(title);
    article.appendChild(head);

    const varRow = document.createElement("div");
    varRow.className = "admin-field";
    const varLab = document.createElement("label");
    varLab.textContent = "Оформление";
    const sel = document.createElement("select");
    sel.dataset.field = "variant";
    sel.className = "admin-field-select";
    for (const opt of [
      { v: "featured", t: "Крупная карточка (featured)" },
      { v: "default", t: "Обычная" },
    ]) {
      const o = document.createElement("option");
      o.value = opt.v;
      o.textContent = opt.t;
      if (opt.v === state.center.variant) o.selected = true;
      sel.appendChild(o);
    }
    varRow.append(varLab, sel);
    article.appendChild(varRow);

    fillCardBody(article, state.center, "review-avatar-center");
    return article;
  }

  function render() {
    if (!root) return;
    root.replaceChildren();

    const inner = document.createElement("div");
    inner.className = "admin-reviews-layout-inner";

    function columnSection(titleRu: string, colKey: "left" | "right", list: ReviewsEditorState["left"]) {
      const sec = document.createElement("section");
      sec.className = "admin-reviews-column";
      const h3 = document.createElement("h3");
      h3.className = "admin-reviews-column__title";
      h3.textContent = titleRu;
      const stack = document.createElement("div");
      stack.className = "admin-reviews-column__cards";
      list.forEach((card, i) => stack.appendChild(renderSideCard(colKey, i, card)));
      sec.append(h3, stack);
      return sec;
    }

    inner.append(
      columnSection("Левая колонка", "left", state.left),
      (() => {
        const sec = document.createElement("section");
        sec.className = "admin-reviews-column admin-reviews-column--center";
        const h3 = document.createElement("h3");
        h3.className = "admin-reviews-column__title";
        h3.textContent = "Центр";
        const wrap = document.createElement("div");
        wrap.className = "admin-reviews-column__cards";
        wrap.appendChild(renderCenterCard());
        sec.append(h3, wrap);
        return sec;
      })(),
      columnSection("Правая колонка", "right", state.right),
    );

    root.appendChild(inner);
    bindAdminImageDropzones(root);
  }

  document.getElementById("reviews-save")?.addEventListener("click", async () => {
    syncFromDom();
    if (!msg || !root) return;
    msg.hidden = true;
    const payload = reviewsEditorStateToPayload(state);
    const r = await fetch("/api/admin/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ reviews: payload }),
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

function readInitialFromDom(): unknown {
  const el = document.getElementById("admin-reviews-state");
  if (!el?.textContent) return {};
  try {
    return JSON.parse(el.textContent);
  } catch {
    return {};
  }
}

mountReviewsEditor(readInitialFromDom());
