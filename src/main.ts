import "./style.css";
import { initPreloader } from "./anim/preloader";
import { initCursor } from "./anim/cursor";
import { initTilt } from "./anim/tilt";
import { initScrollFx } from "./anim/scroll";
import { initEmbers } from "./anim/ambient";
import { initReveals, revealHero } from "./anim/reveal";
import { initRipple } from "./anim/ripple";

function createPetals(count: number): string {
  return Array.from({ length: count }, () => {
    const left = Math.random() * 100;
    const delay = Math.random() * 12;
    const duration = 10 + Math.random() * 14;
    const size = 6 + Math.random() * 8;
    return `<span class="petal" style="left:${left}%;animation-delay:${delay}s;animation-duration:${duration}s;width:${size}px;height:${size * 1.2}px;"></span>`;
  }).join("");
}

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error("Root element #app not found");
}

app.innerHTML = `
  <div class="bg-layer" aria-hidden="true">
    <div class="bg-hero"></div>
    <div class="bg-gradient"></div>
    <div class="bg-grid"></div>
    <div class="aurora aurora-a"></div>
    <div class="aurora aurora-b"></div>
    <div class="bg-petals">${createPetals(12)}</div>
  </div>

  <div class="scroll-progress" aria-hidden="true"></div>

  <div class="site">
    <nav class="nav">
      <div class="nav-inner">
        <a class="brand" href="#" data-magnetic="0.25" data-cursor="Home">
          <span class="brand-mark">胡</span>
          <span class="brand-text">Hu Tao <span>Wangsheng</span></span>
        </a>
        <ul class="nav-links">
          <li><a href="#about">About</a></li>
          <li><a href="#traits">Traits</a></li>
          <li><a href="#profile">Profile</a></li>
        </ul>
      </div>
    </nav>

    <header class="hero">
      <div class="hero-copy">
        <p class="hero-eyebrow reveal">Genshin Impact · Liyue</p>
        <h1 class="reveal reveal-delay-1" data-split="chars">
          Hu Tao
          <em>77th Director</em>
        </h1>
        <p class="hero-cn reveal reveal-delay-1">胡桃</p>
        <p class="hero-lead reveal reveal-delay-2">
          The spirited director of the Wangsheng Funeral Parlor —
          equal parts prankster, poet, and keeper of the border
          between life and death.
        </p>
        <div class="hero-actions reveal reveal-delay-2">
          <a class="btn btn-primary" href="#about" data-magnetic="0.32" data-cursor="Enter">Meet the Director</a>
          <a class="btn btn-ghost" href="#profile" data-magnetic="0.32" data-cursor="Open">View Profile</a>
        </div>
        <div class="hero-stats reveal reveal-delay-3">
          <div class="stat" data-tip="Her Vision burns crimson">
            <div class="stat-value">Pyro</div>
            <div class="stat-label">Element</div>
          </div>
          <div class="stat" data-tip="A spear of farewell flames">
            <div class="stat-value">Polearm</div>
            <div class="stat-label">Weapon</div>
          </div>
          <div class="stat" data-tip="Limited-time mischief">
            <div class="stat-value">5★</div>
            <div class="stat-label">Rarity</div>
          </div>
        </div>
      </div>

      <div class="hero-visual reveal reveal-delay-1" aria-hidden="true">
        <div class="hero-drift" data-mousedrift="14">
          <div class="hero-halo"><span class="hero-halo-core"></span></div>
          <div class="hero-visual-badge" data-tilt="9">
            <p>“Qiqi… come here… I won’t bury you this time!”</p>
            <span>Wangsheng Funeral Parlor</span>
          </div>
        </div>
      </div>
    </header>

    <div class="content-panel">
      <section class="section" id="about">
        <div class="section-header reveal">
          <h2 data-split="words">Keeper of the Balance</h2>
          <p>
            Behind the giggles and ghost stories is a director who
            takes her duty seriously — guiding souls with care,
            and living every day with mischievous joy.
          </p>
        </div>
        <div class="cards">
          <article class="card reveal" data-tilt="7">
            <div class="card-icon">火</div>
            <h3>Pyro Vision</h3>
            <p>
              Wields flame with theatrical flair. Her Elemental Burst,
              <em>Spirit Soother</em>, turns battle into a fiery farewell performance.
            </p>
          </article>
          <article class="card reveal reveal-delay-1" data-tilt="7">
            <div class="card-icon">蝶</div>
            <h3>Butterfly Spirit</h3>
            <p>
              Plum blossoms and crimson butterflies follow her path —
              symbols of rebirth, fleeting beauty, and the cycle she guards.
            </p>
          </article>
          <article class="card reveal reveal-delay-2" data-tilt="7">
            <div class="card-icon">诗</div>
            <h3>Poet of Liyue</h3>
            <p>
              A lover of verse and wordplay. Expect rhymes, riddles,
              and the occasional funeral-themed punchline.
            </p>
          </article>
        </div>
      </section>

      <div class="banner" id="traits">
        <div class="banner-inner reveal" data-tilt="4">
          <blockquote data-split="words">
            “The living need comfort, and the dead need peace.
            And I… need a little fun.”
          </blockquote>
          <cite>— Hu Tao</cite>
        </div>
      </div>

      <section class="section" id="profile">
        <div class="section-header reveal">
          <h2 data-split="words">Director’s File</h2>
          <p>A quick look at Liyue’s most unconventional funeral director.</p>
        </div>
        <dl class="profile" data-stagger="90">
          <div class="profile-item reveal" data-tilt="8">
            <dt>Title</dt>
            <dd>77th Director</dd>
          </div>
          <div class="profile-item reveal" data-tilt="8">
            <dt>Affiliation</dt>
            <dd>Wangsheng</dd>
          </div>
          <div class="profile-item reveal" data-tilt="8">
            <dt>Region</dt>
            <dd>Liyue</dd>
          </div>
          <div class="profile-item reveal" data-tilt="8">
            <dt>Constellation</dt>
            <dd>Papilio Charontis</dd>
          </div>
        </dl>
      </section>

      <footer class="footer">
        <p><strong>Hu Tao</strong> · Fan landing page</p>
        <p class="footer-note">Genshin Impact © HoYoverse · Unofficial tribute</p>
      </footer>
    </div>
  </div>

  <button class="to-top" type="button" aria-label="Back to top" data-magnetic="0.3" data-cursor="Top">
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
      <path d="M6 14l6-6 6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  </button>

  <div class="grain" aria-hidden="true"></div>
`;

/* ---- animation systems ------------------------------------- */
initReveals(); // text splitting + scroll-triggered entrances (hero excluded)
initRipple(); // tactile button ripples
initScrollFx(); // progress hairline, sticky nav, layered parallax
initCursor(); // custom cursor, magnetic elements, mouse drift (desktop)
initTilt(); // 3D tilt + interactive spotlight (desktop)
initEmbers(); // ambient pyro fireflies

/* The preloader gates the hero reveal — once per session */
initPreloader().then(() => {
  document.body.classList.add("is-loaded");
  revealHero();
});
