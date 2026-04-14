import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function initScrollText(
  selector: string,
  options?: { start?: string; end?: string; stagger?: number }
): void {
  const { start = "top 85%", end = "bottom 20%", stagger = 0.8 } = options ?? {};

  const rootStyle = getComputedStyle(document.documentElement);
  const colorGrey = rootStyle.getPropertyValue("--text-grey").trim();
  const colorWhite = rootStyle.getPropertyValue("--text-white").trim();

  const elements = document.querySelectorAll<HTMLElement>(selector);

  elements.forEach((el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const textNodes: Text[] = [];

    let node: Node | null;
    while ((node = walker.nextNode())) {
      const parent = (node as Text).parentElement;
      if (parent?.closest(".text-accent")) continue;
      textNodes.push(node as Text);
    }

    textNodes.forEach((textNode) => {
      const text = textNode.nodeValue ?? "";
      const tokens = text.split(/(\s+)/);
      const fragment = document.createDocumentFragment();

      tokens.forEach((token) => {
        if (/^\s+$/.test(token) || token === "") {
          fragment.appendChild(document.createTextNode(token));
        } else {
          const span = document.createElement("span");
          span.className = "scroll-word";
          span.textContent = token;
          fragment.appendChild(span);
        }
      });

      textNode.parentNode?.replaceChild(fragment, textNode);
    });

    gsap.fromTo(
      el.querySelectorAll(".scroll-word"),
      { color: colorGrey },
      {
        color: colorWhite,
        stagger,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start,
          end,
          scrub: true,
        },
      }
    );
  });
}
