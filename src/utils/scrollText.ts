import { gsap } from "gsap";

function resolveColors() {
  const s = getComputedStyle(document.documentElement);
  return {
    grey: s.getPropertyValue("--text-grey").trim(),
    white: s.getPropertyValue("--text-white").trim(),
  };
}

// Wrap each non-whitespace character in a span, skipping .text-accent
function wrapChars(el: HTMLElement, charClass: string): void {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];
  let node: Node | null;
  while ((node = walker.nextNode())) {
    if ((node as Text).parentElement?.closest(".text-accent")) continue;
    textNodes.push(node as Text);
  }

  textNodes.forEach(textNode => {
    const text = textNode.nodeValue ?? "";
    const fragment = document.createDocumentFragment();
    for (const ch of text) {
      if (/\s/.test(ch)) {
        fragment.appendChild(document.createTextNode(ch));
      } else {
        const span = document.createElement("span");
        span.className = charClass;
        span.textContent = ch;
        fragment.appendChild(span);
      }
    }
    textNode.parentNode?.replaceChild(fragment, textNode);
  });
}

// Wrap words in spans with optional inner HTML builder, skipping .text-accent
function wrapWords(
  el: HTMLElement,
  wordClass: string,
  inner?: (token: string) => string
): void {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];
  let node: Node | null;
  while ((node = walker.nextNode())) {
    if ((node as Text).parentElement?.closest(".text-accent")) continue;
    textNodes.push(node as Text);
  }

  textNodes.forEach(textNode => {
    const tokens = (textNode.nodeValue ?? "").split(/(\s+)/);
    const fragment = document.createDocumentFragment();
    tokens.forEach(token => {
      if (/^\s+$/.test(token) || token === "") {
        fragment.appendChild(document.createTextNode(token));
      } else {
        const span = document.createElement("span");
        span.className = wordClass;
        span.innerHTML = inner ? inner(token) : token;
        fragment.appendChild(span);
      }
    });
    textNode.parentNode?.replaceChild(fragment, textNode);
  });
}

function injectScrollTextStyles() {
  if (document.getElementById("scroll-text-styles")) return;
  const style = document.createElement("style");
  style.id = "scroll-text-styles";
  style.textContent = `
    .scroll-char {
      transition: color var(--transition-base);
    }
  `;
  document.head.appendChild(style);
}

// ─── Char-by-char colour reveal across entire element ────────────────────

export function initScrollText(
  selector: string,
  options?: { start?: string; end?: string; scrub?: number }
): void {
  const { start = "top 85%", end = "bottom 20%", scrub = 1 } = options ?? {};
  const { grey, white } = resolveColors();

  injectScrollTextStyles();

  document.querySelectorAll<HTMLElement>(selector).forEach(el => {
    wrapChars(el, "scroll-char");

    gsap.fromTo(
      el.querySelectorAll<HTMLElement>(".scroll-char"),
      { color: grey },
      {
        color: white,
        duration: 0,
        stagger: { amount: 1, ease: "none" },
        ease: "none",
        scrollTrigger: { trigger: el, start, end, scrub },
      }
    );
  });
}

// ─── Spotlight: one word active at a time, chars reveal left-to-right ────

function injectSpotlightStyles() {
  if (document.getElementById("scroll-spotlight-styles")) return;
  const style = document.createElement("style");
  style.id = "scroll-spotlight-styles";
  style.textContent = `
    .scroll-word--spotlight {
      position: relative;
      display: inline-block;
    }
    .scroll-word__line {
      position: absolute;
      bottom: -3px;
      left: 0;
      height: 2px;
      width: 0%;
      background-color: var(--accent-primery);
      display: block;
    }
  `;
  document.head.appendChild(style);
}

export function initScrollSpotlight(
  selector: string,
  options?: { start?: string; end?: string; scrub?: number }
): void {
  const { start = "top 80%", end = "bottom 20%", scrub = 1 } = options ?? {};
  const { grey, white } = resolveColors();

  injectSpotlightStyles();

  document.querySelectorAll<HTMLElement>(selector).forEach(el => {
    wrapWords(
      el,
      "scroll-word--spotlight",
      token => `${token}<span class="scroll-word__line"></span>`
    );

    const words = Array.from(
      el.querySelectorAll<HTMLElement>(".scroll-word--spotlight")
    );
    gsap.set(words, { color: grey });

    const tl = gsap.timeline({
      scrollTrigger: { trigger: el, start, end, scrub },
    });

    words.forEach(word => {
      const line = word.querySelector<HTMLElement>(".scroll-word__line")!;

      const fade = 0.15;
      tl.to(word, { color: white, duration: fade, ease: "none" })
        .fromTo(
          line,
          { width: "0%" },
          { width: "100%", ease: "none", duration: 1 },
          "<"
        )
        .to(word, { color: grey, duration: fade, ease: "none" })
        .set(line, { width: "0%" });
    });
  });
}
