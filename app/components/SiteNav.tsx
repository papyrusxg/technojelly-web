"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

export default function SiteNav() {
  const detailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const details = detailsRef.current;
    if (!details) return;

    const close = () => details.removeAttribute("open");
    const links = details.querySelectorAll("a");
    links.forEach((link) => link.addEventListener("click", close));

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && details.open) {
        close();
        details.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      links.forEach((link) => link.removeEventListener("click", close));
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <header className="nav-shell">
      <nav className="nav" aria-label="Main">
        <a className="nav__brand" href="#top" aria-label="TechnoJelly, back to top">
          <Image
            className="nav__brand-img"
            src="/logo/technojelly-logo-dark.png"
            alt=""
            width={1091}
            height={412}
            loading="eager"
          />
        </a>

        <div className="nav__links">
          <a className="nav__link" href="#studio">
            Studio
          </a>
          <a className="nav__link" href="#wobble">
            Wobble
          </a>
          <a className="nav__link" href="#work">
            Work
          </a>
          <a className="nav__link" href="#contact">
            Say hello
          </a>
        </div>

        <details className="nav__menu" ref={detailsRef}>
          <summary className="nav__toggle">Menu</summary>
          <div className="nav__panel">
            <a className="nav__link" href="#studio">
              Studio
            </a>
            <a className="nav__link" href="#wobble">
              Wobble
            </a>
            <a className="nav__link" href="#work">
              Work
            </a>
            <a className="nav__link" href="#contact">
              Say hello
            </a>
          </div>
        </details>
      </nav>
    </header>
  );
}
