import Image from "next/image";
import JellySample from "./components/JellySample";
import SiteNav from "./components/SiteNav";
import WobbleDemo from "./components/WobbleDemo";

const work = [
  {
    name: "Sift",
    kind: "Tool",
    year: "2026",
    line: "Reading lists that wait their turn.",
    tone: "sugar",
  },
  {
    name: "Wobble",
    kind: "Game",
    year: "2026",
    line: "A one-button hop through a soft world.",
    tone: "coral",
  },
  {
    name: "Tally",
    kind: "Tool",
    year: "2025",
    line: "Counting things without a spreadsheet.",
    tone: "mint",
  },
  {
    name: "Pip",
    kind: "Tool",
    year: "2025",
    line: "A tiny timer with a soft landing.",
    tone: "pear",
  },
  {
    name: "Orbit",
    kind: "Game",
    year: "2024",
    line: "A little moon with a long way home.",
    tone: "sky",
  },
  {
    name: "Jam",
    kind: "Game",
    year: "2023",
    line: "Four friends, one very tall sandwich.",
    tone: "hill",
  },
];

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <SiteNav />

      <main id="main">
        <section className="hero" id="top" aria-labelledby="hero-title">
          <div className="container hero__inner">
            <div className="hero__text">
              <h1 className="hero__head" id="hero-title">
                <span>Tools.</span>
                <span>Games.</span>
                <span>A little give.</span>
              </h1>
              <p className="lead hero__lead">
                TechnoJelly is a small studio making both, and fussing over the
                feel.
              </p>
              <div className="hero__actions">
                <a className="btn btn--primary" href="#work">
                  See the work
                </a>
              </div>
            </div>
            <div className="hero__proof">
              <JellySample />
            </div>
          </div>
        </section>

        <section className="studio" id="studio" aria-labelledby="studio-title">
          <div className="container studio__grid">
            <div className="studio__intro">
              <h2 id="studio-title">A small bench with two habits.</h2>
              <p className="lead studio__lead">
                One half makes software that behaves. The other makes games that
                misbehave, in a nice way.
              </p>
            </div>

            <div className="studio__rows">
              <div className="studio__row">
                <h3>
                  <span className="swatch swatch--pear" aria-hidden="true" />
                  Tools
                </h3>
                <p>Fewer buttons. Better manners. A little weight in the hand.</p>
              </div>
              <div className="studio__row">
                <h3>
                  <span className="swatch swatch--coral" aria-hidden="true" />
                  Games
                </h3>
                <p>Toys with a hook, a wobble and somewhere to go.</p>
              </div>
              <div className="studio__row">
                <h3>
                  <span className="swatch swatch--mint" aria-hidden="true" />
                  Both
                </h3>
                <p>Built slowly, tested by playing, kept small on purpose.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="wobble" id="wobble" aria-labelledby="wobble-title">
          <div className="container wobble__grid">
            <div className="wobble__intro">
              <h2 id="wobble-title">
                One button,
                <br />
                a long way right.
              </h2>
              <p className="lead">
                Wobble is a soft thing on a long walk. Our favourite way to
                explain what a game should feel like.
              </p>
              <p className="wobble__cue">
                <span className="wobble__key">Space</span>
                <span className="wobble__cue-desktop">
                  hold to charge, let go to hop.
                </span>
                <span className="wobble__cue-touch">
                  Hold to charge, let go to hop.
                </span>
              </p>
            </div>
            <div className="wobble__demo">
              <WobbleDemo />
            </div>
          </div>
        </section>

        <section className="work" id="work" aria-labelledby="work-title">
          <div className="container">
            <header className="work__head">
              <h2 id="work-title">On the bench.</h2>
              <p className="work__note">
                A starter shelf, filled with the kind of things we make.
              </p>
            </header>

            <ul className="work__list">
              {work.map((item) => (
                <li className="work__item" key={item.name}>
                  <span
                    className={`work__poster work__poster--${item.tone}`}
                    aria-hidden="true"
                  >
                    {item.name.charAt(0)}
                  </span>
                  <span className="work__name">{item.name}</span>
                  <span className="work__line">{item.line}</span>
                  <span className="work__kind">{item.kind}</span>
                  <span className="work__year">{item.year}</span>
                </li>
              ))}
            </ul>

            <p className="work__more">
              Want the long version of any of these?{" "}
              <a href="#contact">Ask us</a>.
            </p>
          </div>
        </section>

        <section className="statement" aria-label="Studio statement">
          <div className="statement__band">
            <p>
              Software{" "}
              <span className="statement__rest">
                should behave.
                <br />
              </span>
              Games <em>shouldn&rsquo;t</em>.
            </p>
          </div>
        </section>

        <section className="contact" id="contact" aria-labelledby="contact-title">
          <div className="container">
            <div className="contact__card">
              <h2 id="contact-title">Got a thing that should feel better?</h2>
              <p>
                Tell us what it is. We&rsquo;ll say whether we&rsquo;re the right
                bench for it.
              </p>
              <a
                className="contact__email"
                href="mailto:hello@technojelly.example"
              >
                hello@<wbr />
                technojelly.example
              </a>
              <span className="contact__aside">
                No forms. No newsletter. Just a reply.
              </span>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer__grid">
          <div className="footer__brand">
            <Image
              className="footer__mark"
              src="/logo/technojelly-logo-dark.png"
              alt="TechnoJelly"
              width={1091}
              height={412}
            />
            <p>Tools and games with a little give.</p>
          </div>

          <nav className="footer__nav" aria-label="Footer">
            <a href="#studio">Studio</a>
            <a href="#wobble">Wobble</a>
            <a href="#work">Work</a>
            <a href="#contact">Contact</a>
          </nav>

          <div className="footer__colophon">
            <p>Set in Chillax. Drawn on card stock, shipped as pixels.</p>
            <p>&copy; 2026 TechnoJelly</p>
          </div>
        </div>
      </footer>
    </>
  );
}
