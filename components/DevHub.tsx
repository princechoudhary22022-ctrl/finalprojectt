"use client";

import { useMemo, useState, useSyncExternalStore } from "react";

type Level = "Beginner" | "Medium" | "Advanced";

type Resource = {
  name: string;
  url: string;
  step: number;
  level: Level;
  price: string;
  description: string;
  useWhen: string;
};

const steps = [
  "HTML, CSS and JS basics",
  "Master JavaScript",
  "Learn React",
  "Learn Next.js",
  "Animation and UI",
  "Deploy and practice",
];

const resources: Resource[] = [
  {
    name: "W3Schools",
    url: "https://www.w3schools.com",
    step: 1,
    level: "Beginner",
    price: "Free",
    description: "Short tutorials for HTML, CSS and JavaScript.",
    useWhen: "You are a complete beginner learning the basics.",
  },
  {
    name: "MDN Web Docs",
    url: "https://developer.mozilla.org",
    step: 1,
    level: "Beginner",
    price: "Free",
    description: "A trusted reference for web technologies.",
    useWhen: "You need the exact meaning of a tag or property.",
  },
  {
    name: "CodeWithHarry",
    url: "https://www.youtube.com/@CodeWithHarry",
    step: 1,
    level: "Beginner",
    price: "Free",
    description: "Hindi playlists for HTML, JavaScript and React.",
    useWhen: "You want to learn web development in Hindi.",
  },
  {
    name: "javascript.info",
    url: "https://javascript.info",
    step: 2,
    level: "Medium",
    price: "Free",
    description: "An in-depth modern JavaScript tutorial.",
    useWhen: "You want async code and closures to make sense.",
  },
  {
    name: "Chai aur Code",
    url: "https://www.youtube.com/@chaiaurcode",
    step: 2,
    level: "Medium",
    price: "Free",
    description: "Hindi JavaScript and React series with projects.",
    useWhen: "You want to learn concepts by building projects.",
  },
  {
    name: "React Docs",
    url: "https://react.dev",
    step: 3,
    level: "Medium",
    price: "Free",
    description: "Official React guides, tutorials and reference.",
    useWhen: "You are starting React or need to look up a hook.",
  },
  {
    name: "CodeSandbox",
    url: "https://codesandbox.io",
    step: 3,
    level: "Beginner",
    price: "Free",
    description: "An online editor for experimenting with React.",
    useWhen: "You want to try React without installing anything.",
  },
  {
    name: "Next.js Docs",
    url: "https://nextjs.org/docs",
    step: 4,
    level: "Medium",
    price: "Free",
    description: "Official guides to routing, rendering and more.",
    useWhen: "You are building a full-stack React website.",
  },
  {
    name: "Aceternity UI",
    url: "https://ui.aceternity.com",
    step: 5,
    level: "Medium",
    price: "Free + Paid",
    description: "Animated React and Tailwind components.",
    useWhen: "You want to add polished effects to a portfolio.",
  },
  {
    name: "Magic UI",
    url: "https://magicui.design",
    step: 5,
    level: "Medium",
    price: "Free + Paid",
    description: "Copy-ready components and animation effects.",
    useWhen: "You want motion and visual effects on a landing page.",
  },
  {
    name: "Vercel",
    url: "https://vercel.com",
    step: 6,
    level: "Beginner",
    price: "Free + Paid",
    description: "Deploy websites with tools from the Next.js team.",
    useWhen: "You are ready to put your site online.",
  },
  {
    name: "GitHub",
    url: "https://github.com",
    step: 6,
    level: "Beginner",
    price: "Free",
    description: "Store, share and collaborate on your code.",
    useWhen: "You want to save projects and build a portfolio.",
  },
];

const storageKey = "devhub-learned-resources";
const levels: Array<"All" | Level> = [
  "All",
  ...Array.from(new Set(resources.map((resource) => resource.level))),
];
const emptyLearned: string[] = [];
const learnedListeners = new Set<() => void>();
let learnedSnapshot: string[] | undefined;

function readLearnedResources() {
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (!saved) return [];

    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];

    const resourceNames = new Set(resources.map((resource) => resource.name));
    return parsed.filter(
      (name): name is string =>
        typeof name === "string" && resourceNames.has(name),
    );
  } catch (error) {
    console.error("Could not load saved learning progress.", error);
    return [];
  }
}

function getLearnedSnapshot() {
  return learnedSnapshot ?? emptyLearned;
}

function subscribeToLearned(listener: () => void) {
  learnedListeners.add(listener);

  if (learnedSnapshot === undefined) {
    learnedSnapshot = readLearnedResources();
  }

  function handleStorage(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) {
      learnedSnapshot = readLearnedResources();
      learnedListeners.forEach((notify) => notify());
    }
  }

  window.addEventListener("storage", handleStorage);
  return () => {
    learnedListeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function saveLearnedResources(nextLearned: string[]) {
  learnedSnapshot = nextLearned;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(nextLearned));
  } catch (error) {
    console.error("Could not save learning progress.", error);
  }
  learnedListeners.forEach((listener) => listener());
}

export default function DevHub() {
  const [selectedStep, setSelectedStep] = useState<number | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<"All" | Level>("All");
  const [query, setQuery] = useState("");
  const learned = useSyncExternalStore(
    subscribeToLearned,
    getLearnedSnapshot,
    () => emptyLearned,
  );

  const filteredResources = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();

    return resources.filter((resource) => {
      const matchesStep =
        selectedStep === null || resource.step === selectedStep;
      const matchesLevel =
        selectedLevel === "All" || resource.level === selectedLevel;
      const matchesQuery =
        searchTerm.length === 0 ||
        Object.values(resource).some((value) =>
          String(value).toLowerCase().includes(searchTerm),
        );

      return matchesStep && matchesLevel && matchesQuery;
    });
  }, [query, selectedLevel, selectedStep]);

  function toggleLearned(resourceName: string) {
    const nextLearned = learned.includes(resourceName)
      ? learned.filter((name) => name !== resourceName)
      : [...learned, resourceName];

    saveLearnedResources(nextLearned);
  }

  const progress = Math.round((learned.length / resources.length) * 100);

  return (
    <>
      <main id="top" className="page-main">
        <section className="hero">
          <p className="pill">For students learning web development</p>
          <h1>Learn React and Next.js, step by step.</h1>
          <p className="lead">
            A six-step roadmap with the right websites for every stage, when to
            use them, and whether they are free or paid.
          </p>
          <a className="btn" href="#explorer">
            Get started <span aria-hidden="true">→</span>
          </a>
          <div className="stats" aria-label="Roadmap overview">
            <div>
              <b>{steps.length}</b>
              <span>Steps</span>
            </div>
            <div>
              <b>{resources.length}</b>
              <span>Websites</span>
            </div>
            <div>
              <b>Free</b>
              <span>Mostly free resources</span>
            </div>
          </div>
        </section>

        <section aria-label="How it works" className="how" id="how">
          {[
            ["Learn", "Start with the basics, then move on to React and Next.js."],
            ["Build", "Practice with tools and libraries as you learn."],
            ["Go live", "Deploy your work and share it in your portfolio."],
          ].map(([title, description], index) => (
            <article className="box" key={title}>
              <b>
                <span className="box-number">{index + 1}.</span> {title}
              </b>
              <span>{description}</span>
            </article>
          ))}
        </section>

        <section aria-labelledby="roadmap-title" className="explorer" id="explorer">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Your learning path</p>
              <h2 id="roadmap-title">Your roadmap</h2>
            </div>
            <button
              className="reset"
              onClick={() => setSelectedStep(null)}
              type="button"
            >
              Show all steps
            </button>
          </div>
          <div
            aria-label="Learning progress"
            aria-valuemax={100}
            aria-valuemin={0}
            aria-valuenow={progress}
            className="progress"
            role="progressbar"
          >
            <div style={{ width: `${progress}%` }} />
          </div>
          <p className="progress-text">
            {learned.length} / {resources.length} complete ({progress}%)
          </p>

          <ol className="roadmap">
            {steps.map((step, index) => {
              const stepNumber = index + 1;
              const isSelected = selectedStep === stepNumber;

              return (
                <li key={step}>
                  <button
                    aria-pressed={isSelected}
                    className={`roadmap-button${isSelected ? " on" : ""}`}
                    onClick={() =>
                      setSelectedStep(isSelected ? null : stepNumber)
                    }
                    type="button"
                  >
                    <span className="dot">{stepNumber}</span>
                    <span>{step}</span>
                    <span aria-hidden="true" className="step-arrow">
                      →
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>

        <section aria-labelledby="sites-title" className="sites" id="sites">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Curated learning resources</p>
              <h2 id="sites-title">All websites</h2>
            </div>
            <span className="result-count">
              {filteredResources.length}{" "}
              {filteredResources.length === 1 ? "resource" : "resources"}
            </span>
          </div>
          <p className="mute sec-sub">
            Pick a roadmap step or level, or search for a topic.
          </p>
          <label className="search-wrap">
            <span aria-hidden="true" className="search-icon">
              ⌕
            </span>
            <span className="sr-only">Search websites and topics</span>
            <input
              className="search"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search: animation, Hindi, deploy..."
              type="search"
              value={query}
            />
            {query && (
              <button
                aria-label="Clear search"
                className="clear-search"
                onClick={() => setQuery("")}
                type="button"
              >
                ×
              </button>
            )}
          </label>

          <div aria-label="Filter by level" className="chips">
            {levels.map((level) => (
              <button
                aria-pressed={selectedLevel === level}
                className={selectedLevel === level ? "on" : ""}
                key={level}
                onClick={() => setSelectedLevel(level)}
                type="button"
              >
                {level}
              </button>
            ))}
          </div>

          {filteredResources.length > 0 ? (
            <div className="grid">
              {filteredResources.map((resource) => (
                <article className="card" key={resource.name}>
                  <div className="tags">
                    <span>Step {resource.step}</span>
                    <span>{resource.level}</span>
                    <span>{resource.price}</span>
                  </div>
                  <h3>{resource.name}</h3>
                  <p>{resource.description}</p>
                  <p className="use-when">
                    <b>Use it when:</b> {resource.useWhen}
                  </p>
                  <div className="row">
                    <a
                      href={resource.url}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      Visit website <span aria-hidden="true">↗</span>
                    </a>
                    <label className="learned-label">
                      <input
                        checked={learned.includes(resource.name)}
                        onChange={() => toggleLearned(resource.name)}
                        type="checkbox"
                      />
                      Learned
                    </label>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span aria-hidden="true">⌕</span>
              <h3>No websites found</h3>
              <p>Try a different search or clear the selected filters.</p>
              <button
                className="reset"
                onClick={() => {
                  setQuery("");
                  setSelectedLevel("All");
                  setSelectedStep(null);
                }}
                type="button"
              >
                Clear filters
              </button>
            </div>
          )}
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <a className="logo" href="#top">
              Dev<span>Hub</span>
            </a>
            <p>
              A guided roadmap to learn React and Next.js, with the right
              websites for every step.
            </p>
          </div>
          <div className="footer-col">
            <h2>Quick links</h2>
            <ul>
              <li>
                <a href="#how">How it works</a>
              </li>
              <li>
                <a href="#explorer">Roadmap</a>
              </li>
              <li>
                <a href="#sites">Websites</a>
              </li>
            </ul>
          </div>
          <div className="footer-col">
            <h2>For learning</h2>
            <ul>
              <li>
                <a href="https://react.dev" rel="noopener noreferrer" target="_blank">
                  React Docs
                </a>
              </li>
              <li>
                <a
                  href="https://nextjs.org/docs"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Next.js Docs
                </a>
              </li>
              <li>
                <a
                  href="https://developer.mozilla.org"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  MDN Web Docs
                </a>
              </li>
              <li>
                <a href="https://github.com" rel="noopener noreferrer" target="_blank">
                  GitHub
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <div className="footer-bottom-inner">
            <p>© {new Date().getFullYear()} DevHub. Learn, build, go live.</p>
            <a href="#top">Back to top ↑</a>
          </div>
        </div>
      </footer>
    </>
  );
}
