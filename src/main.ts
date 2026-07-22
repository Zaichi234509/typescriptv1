import "./style.css";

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
    ${createPetals(10)}
  </div>

  <div class="site">
    <nav class="nav">
      <a class="brand" href="#">
        <span class="brand-mark">胡</span>
        <span class="brand-text">Hu Tao <span>Wangsheng</span></span>
      </a>
      <ul class="nav-links">
        <li><a href="#about">About</a></li>
        <li><a href="#traits">Traits</a></li>
        <li><a href="#profile">Profile</a></li>
      </ul>
    </nav>

    <header class="hero">
      <div class="hero-copy">
        <p class="hero-eyebrow reveal">Genshin Impact · Liyue</p>
        <h1 class="reveal reveal-delay-1">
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
          <a class="btn btn-primary" href="#about">Meet the Director</a>
          <a class="btn btn-ghost" href="#profile">View Profile</a>
        </div>
        <div class="hero-stats reveal reveal-delay-3">
          <div class="stat">
            <div class="stat-value">Pyro</div>
            <div class="stat-label">Element</div>
          </div>
          <div class="stat">
            <div class="stat-value">Polearm</div>
            <div class="stat-label">Weapon</div>
          </div>
          <div class="stat">
            <div class="stat-value">5★</div>
            <div class="stat-label">Rarity</div>
          </div>
        </div>
      </div>

      <div class="hero-visual reveal reveal-delay-1" aria-hidden="true">
        <div class="hero-visual-badge">
          <p>“Qiqi… come here… I won’t bury you this time!”</p>
          <span>Wangsheng Funeral Parlor</span>
        </div>
      </div>
    </header>

    <div class="content-panel">
      <section class="section" id="about">
        <div class="section-header reveal">
          <h2>Keeper of the Balance</h2>
          <p>
            Behind the giggles and ghost stories is a director who
            takes her duty seriously — guiding souls with care,
            and living every day with mischievous joy.
          </p>
        </div>
        <div class="cards">
          <article class="card reveal">
            <div class="card-icon">火</div>
            <h3>Pyro Vision</h3>
            <p>
              Wields flame with theatrical flair. Her Elemental Burst,
              <em>Spirit Soother</em>, turns battle into a fiery farewell performance.
            </p>
          </article>
          <article class="card reveal reveal-delay-1">
            <div class="card-icon">蝶</div>
            <h3>Butterfly Spirit</h3>
            <p>
              Plum blossoms and crimson butterflies follow her path —
              symbols of rebirth, fleeting beauty, and the cycle she guards.
            </p>
          </article>
          <article class="card reveal reveal-delay-2">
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
        <div class="banner-inner reveal">
          <blockquote>
            “The living need comfort, and the dead need peace.
            And I… need a little fun.”
          </blockquote>
          <cite>— Hu Tao</cite>
        </div>
      </div>

      <section class="section" id="profile">
        <div class="section-header reveal">
          <h2>Director’s File</h2>
          <p>A quick look at Liyue’s most unconventional funeral director.</p>
        </div>
        <dl class="profile reveal">
          <div class="profile-item">
            <dt>Title</dt>
            <dd>77th Director</dd>
          </div>
          <div class="profile-item">
            <dt>Affiliation</dt>
            <dd>Wangsheng</dd>
          </div>
          <div class="profile-item">
            <dt>Region</dt>
            <dd>Liyue</dd>
          </div>
          <div class="profile-item">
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
`;

/* Scroll reveal */
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    }
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

/* Smooth nav active feel on load */
requestAnimationFrame(() => {
  document.querySelectorAll(".hero .reveal").forEach((el) => {
    el.classList.add("visible");
  });
});
