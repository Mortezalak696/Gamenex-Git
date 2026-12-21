
"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

const SCROLL_KEY = "gamenex-scroll-after-action";

export default function ScrollManager() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;

      if (!(target instanceof Element)) return;

      const link = target.closest<HTMLAnchorElement>("a[href]");

      if (
        !link ||
        link.target === "_blank" ||
        link.hasAttribute("download")
      ) {
        return;
      }

      const url = new URL(link.href, window.location.href);

      if (url.origin !== window.location.origin) return;

      sessionStorage.removeItem(SCROLL_KEY);

      if (url.pathname === "/" || url.hash) return;

      if (
        url.pathname === window.location.pathname &&
        url.search === window.location.search
      ) {
        return;
      }

      event.preventDefault();

      router.push(`${url.pathname}${url.search}`, {
        scroll: false,
      });
    }

    function handleSubmit(event: SubmitEvent) {
      const form = event.target;

      if (!(form instanceof HTMLFormElement)) return;
      if (form.dataset.scrollManaged === "true") return;
      if (form.target && form.target !== "_self") return;

      const method = form.method.toLowerCase();
      const url = new URL(form.action || window.location.href);

      if (url.origin !== window.location.origin) return;

      if (method === "post") {
        sessionStorage.setItem(
          SCROLL_KEY,
          JSON.stringify({ y: window.scrollY })
        );
        return;
      }

      if (method !== "get" || url.pathname === "/") return;

      event.preventDefault();

      const formData = new FormData(form);
      const params = new URLSearchParams();

      formData.forEach((value, key) => {
        if (typeof value === "string") {
          params.append(key, value);
        }
      });

      const query = params.toString();

      sessionStorage.removeItem(SCROLL_KEY);

      router.push(
        query ? `${url.pathname}?${query}` : url.pathname,
        { scroll: false }
      );
    }

    document.addEventListener("click", handleClick, true);
    document.addEventListener("submit", handleSubmit, true);

    return () => {
      document.removeEventListener("click", handleClick, true);
      document.removeEventListener("submit", handleSubmit, true);
    };
  }, [router]);

  useEffect(() => {
    const saved = sessionStorage.getItem(SCROLL_KEY);

    if (!saved) return;

    if (pathname === "/") {
      sessionStorage.removeItem(SCROLL_KEY);
      return;
    }

    try {
      const data = JSON.parse(saved);
      const y = Number(data.y);

      if (!Number.isFinite(y)) {
        sessionStorage.removeItem(SCROLL_KEY);
        return;
      }

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          window.scrollTo(0, y);
          sessionStorage.removeItem(SCROLL_KEY);
        });
      });
    } catch {
      sessionStorage.removeItem(SCROLL_KEY);
    }
  }, [pathname]);

  return null;
}
