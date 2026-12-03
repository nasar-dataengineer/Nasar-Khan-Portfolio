const roles = ["INTELLIGENT SYSTEMS", "RESEARCH-DRIVEN IDEAS", "DATA-POWERED SOLUTIONS"];
let roleIndex = 0;
const roleWord = document.getElementById("role-word");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (roleWord && !prefersReducedMotion && typeof roleWord.animate === "function") {
  setInterval(() => {
    roleIndex = (roleIndex + 1) % roles.length;
    const fadeOut = roleWord.animate(
      [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-8px)" }],
      { duration: 180 }
    );
    fadeOut.onfinish = () => {
      roleWord.textContent = roles[roleIndex];
      roleWord.animate(
        [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "translateY(0)" }],
        { duration: 260 }
      );
    };
  }, 2400);
}

const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .12 });
  revealElements.forEach(el => observer.observe(el));
} else {
  revealElements.forEach(el => el.classList.add("visible"));
}

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();
const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".topbar nav");
if (menuButton && nav) {
  menuButton.setAttribute("aria-expanded", "false");
  const closeMenu = () => {
    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  };
  menuButton.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });
  nav.querySelectorAll("a").forEach(a => {
    a.addEventListener("click", closeMenu);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });
}

const glow = document.querySelector(".cursor-glow");
if (glow && window.matchMedia("(pointer:fine)").matches && !prefersReducedMotion) {
  let pointerFrame = 0;
  let pointerX = 0;
  let pointerY = 0;
  window.addEventListener("pointermove", event => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (pointerFrame) return;
    pointerFrame = window.requestAnimationFrame(() => {
      glow.style.transform = `translate3d(${pointerX - 180}px, ${pointerY - 180}px, 0)`;
      pointerFrame = 0;
    });
  }, { passive: true });
}

const pageLoader = document.getElementById("page-loader");
if (pageLoader) {
  const hidePageLoader = () => {
    document.documentElement.classList.remove("is-loading");
  };
  document.documentElement.classList.add("is-loading");
  if (document.readyState === "complete") {
    window.setTimeout(hidePageLoader, 180);
  } else {
    const loaderTimeout = window.setTimeout(hidePageLoader, 1600);
    window.addEventListener("load", () => {
      window.clearTimeout(loaderTimeout);
      window.setTimeout(hidePageLoader, 180);
    }, { once: true });
  }
}

const globeRotation = document.getElementById("globe-rotation");
const globeSphere = document.querySelector(".globe-sphere");
if (globeRotation && globeSphere) {
  globeRotation.addEventListener("input", () => {
    globeSphere.style.setProperty("--globe-rotation", `${globeRotation.value}deg`);
  });
}

const projectFilters = document.querySelectorAll(".project-filter");
const projectCards = document.querySelectorAll(".project-profile-card");
const projectFilterStatus = document.getElementById("project-filter-status");
projectFilters.forEach(button => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    let visibleCount = 0;
    projectCards.forEach(card => {
      const categories = (card.dataset.category || "").split(/\s+/);
      const isVisible = filter === "all" || categories.includes(filter);
      card.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });
    projectFilters.forEach(filterButton => {
      const isActive = filterButton === button;
      filterButton.classList.toggle("is-active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });
    if (projectFilterStatus) {
      projectFilterStatus.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? "project" : "projects"}.`;
    }
  });
});
if (projectFilterStatus && projectCards.length) {
  projectFilterStatus.textContent = `Showing ${projectCards.length} projects.`;
}

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener("click", () => {
    const target = document.getElementById(anchor.hash.slice(1));
    if (target instanceof HTMLDetailsElement) target.open = true;
  });
});

const contactForm = document.getElementById("contact-form");
if (contactForm instanceof HTMLFormElement) {
  const submitButton = contactForm.querySelector('button[type="submit"]');
  const formStatus = document.getElementById("contact-form-status");
  if (submitButton) submitButton.disabled = false;

  const updateFormStatus = (message, state) => {
    if (!formStatus) return;
    formStatus.textContent = message;
    formStatus.classList.remove("is-warning", "is-error", "is-success");
    if (state) formStatus.classList.add(`is-${state}`);
  };

  contactForm.querySelectorAll("input, textarea").forEach(field => {
    field.addEventListener("input", () => {
      field.removeAttribute("aria-invalid");
    });
  });

  contactForm.addEventListener("submit", async event => {
    event.preventDefault();
    const fields = [...contactForm.querySelectorAll("input, textarea")];
    fields.forEach(field => field.setAttribute("aria-invalid", String(!field.validity.valid)));
    if (!contactForm.checkValidity()) {
      contactForm.reportValidity();
      updateFormStatus("Please correct the highlighted fields before continuing.", "error");
      const firstInvalidField = fields.find(field => !field.validity.valid);
      if (firstInvalidField) firstInvalidField.focus();
      return;
    }

    const endpoint = contactForm.dataset.endpoint.trim();
    if (!endpoint) {
      updateFormStatus("Not sent: this form has no email or service endpoint configured. No information was transmitted.", "warning");
      return;
    }

    let endpointUrl;
    try {
      endpointUrl = new URL(endpoint);
    } catch (error) {
      updateFormStatus("Not sent: the configured form endpoint is not a valid URL.", "error");
      console.error("Invalid contact form endpoint configuration.", error);
      return;
    }
    if (endpointUrl.protocol !== "https:") {
      updateFormStatus("Not sent: the configured form endpoint must use HTTPS.", "error");
      return;
    }

    if (submitButton) submitButton.disabled = true;
    updateFormStatus("Sending your message…", "");
    try {
      const response = await fetch(endpointUrl.href, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(contactForm)
      });
      if (!response.ok) {
        throw new Error(`Contact service returned HTTP ${response.status}.`);
      }
      contactForm.reset();
      updateFormStatus("Message sent successfully. Thank you for reaching out.", "success");
    } catch (error) {
      updateFormStatus("Message not sent. Please try again later or connect via GitHub.", "error");
      console.error("Contact form submission failed.", error);
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}

const githubUsername = "nasar-dataengineer";
const githubApiRoot = `https://api.github.com/users/${githubUsername}`;
const githubStatus = document.getElementById("github-live-status");
const githubRefresh = document.getElementById("github-refresh");
const githubSection = document.getElementById("github-live");
let githubRequestInProgress = false;

function setApiState(elementId, message, isError) {
  const element = document.getElementById(elementId);
  if (!element) return;
  element.textContent = message;
  element.classList.toggle("is-error", Boolean(isError));
}

async function fetchGithubJson(url) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(url, {
      headers: {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28"
      },
      signal: controller.signal
    });
    if (!response.ok) {
      const remaining = response.headers.get("X-RateLimit-Remaining");
      const retryAfter = response.headers.get("Retry-After");
      if (response.status === 429 || (response.status === 403 && (remaining === "0" || retryAfter))) {
        const reset = Number(response.headers.get("X-RateLimit-Reset"));
        let retryMessage = "";
        if (retryAfter) {
          retryMessage = ` Retry after ${retryAfter} seconds.`;
        } else if (remaining === "0" && Number.isFinite(reset)) {
          const resetDate = new Date(reset * 1000);
          retryMessage = ` Try again after ${resetDate.toLocaleTimeString()}.`;
        }
        throw new Error(`GitHub public API rate limit reached.${retryMessage}`);
      }
      if (response.status === 403) {
        throw new Error("GitHub denied this public API request. Try again later.");
      }
      if (response.status === 404) {
        throw new Error("The requested public GitHub profile data was not found.");
      }
      throw new Error(`GitHub API returned HTTP ${response.status}.`);
    }
    return await response.json();
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("GitHub API request timed out. Check your connection and retry.");
    }
    throw error;
  } finally {
    window.clearTimeout(timeout);
  }
}

function addGithubStat(label, value) {
  const container = document.getElementById("github-stats");
  if (!container) return;
  const stat = document.createElement("div");
  const number = document.createElement("strong");
  const caption = document.createElement("span");
  stat.className = "github-stat";
  number.textContent = Number.isFinite(value) ? value.toLocaleString() : "—";
  caption.textContent = label;
  stat.append(number, caption);
  container.append(stat);
}

function githubLink(url, label) {
  const safeUrl = new URL(url);
  if (safeUrl.protocol !== "https:" || safeUrl.hostname !== "github.com") {
    throw new Error("GitHub API returned an unexpected link host.");
  }
  const link = document.createElement("a");
  link.href = safeUrl.href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = label;
  return link;
}

function renderGithubProfile(profile) {
  if (profile.login !== githubUsername) {
    throw new Error("GitHub returned a profile that did not match the configured username.");
  }
  const displayName = document.getElementById("github-display-name");
  const profileBlock = document.getElementById("github-profile-block");
  if (displayName) displayName.textContent = profile.name || profile.login;
  if (profileBlock) profileBlock.querySelectorAll(".github-bio").forEach(bio => bio.remove());
  if (profileBlock && profile.bio) {
    const bio = document.createElement("p");
    bio.className = "github-bio";
    bio.textContent = profile.bio;
    profileBlock.insertBefore(bio, document.getElementById("github-stats"));
  }
  const stats = document.getElementById("github-stats");
  if (stats) stats.replaceChildren();
  addGithubStat("PUBLIC REPOSITORIES", profile.public_repos);
  addGithubStat("FOLLOWERS", profile.followers);
  addGithubStat("FOLLOWING", profile.following);
  setApiState("github-profile-state", "Live public profile data loaded.", false);
}

function renderGithubRepositories(repositories) {
  if (!Array.isArray(repositories)) {
    throw new Error("GitHub returned an unexpected repository response.");
  }
  const list = document.getElementById("github-repository-list");
  const languages = new Map();
  if (!list) return;
  list.replaceChildren();
  const publicRepositories = repositories.filter(repository => !repository.fork).slice(0, 6);
  if (!publicRepositories.length) {
    setApiState("github-repos-state", "No non-fork public repositories were returned.", false);
    setApiState("github-languages-state", "No repository language data is available yet.", false);
    return;
  }

  publicRepositories.forEach(repository => {
    if (repository.language) {
      languages.set(repository.language, (languages.get(repository.language) || 0) + 1);
    }
    const card = document.createElement("article");
    const description = document.createElement("p");
    const metadata = document.createElement("div");
    card.className = "github-repository";
    card.append(githubLink(repository.html_url, repository.name));
    description.textContent = repository.description || "No description provided.";
    metadata.className = "github-repo-meta";
    const language = repository.language || "Language not set";
    const stars = Number.isFinite(repository.stargazers_count) ? `${repository.stargazers_count} stars` : "Stars unavailable";
    let updated = "Update date unavailable";
    if (repository.updated_at && Number.isFinite(Date.parse(repository.updated_at))) {
      updated = `Updated ${new Date(repository.updated_at).toLocaleDateString()}`;
    }
    metadata.textContent = `${language} · ${stars} · ${updated}`;
    card.append(description, metadata);
    list.append(card);
  });
  setApiState("github-repos-state", `Loaded ${publicRepositories.length} public repositories, ordered by recent updates.`, false);

  const languageList = document.getElementById("github-language-list");
  if (languageList) {
    languageList.replaceChildren();
    [...languages.entries()]
      .sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]))
      .forEach(([name, count]) => {
        const language = document.createElement("span");
        language.className = "github-language";
        language.textContent = `${name} · ${count} ${count === 1 ? "repository" : "repositories"}`;
        languageList.append(language);
      });
  }
  setApiState("github-languages-state", languages.size
    ? "Counts describe primary languages in the repositories shown, not skill levels."
    : "No primary language values were returned for these repositories.", false);
}

function renderGithubEvents(events) {
  if (!Array.isArray(events)) {
    throw new Error("GitHub returned an unexpected public events response.");
  }
  const list = document.getElementById("github-event-list");
  if (!list) return;
  list.replaceChildren();
  if (!events.length) {
    setApiState("github-events-state", "GitHub returned no recent public events.", false);
    return;
  }
  events.slice(0, 5).forEach(event => {
    const item = document.createElement("article");
    const description = document.createElement("p");
    const timestamp = document.createElement("span");
    const eventType = {
      PushEvent: "Push activity in",
      CreateEvent: "Created content in",
      PullRequestEvent: "Pull request activity in",
      IssuesEvent: "Issue activity in",
      WatchEvent: "Starred",
      ForkEvent: "Forked"
    }[event.type] || `${String(event.type || "Public activity").replace(/Event$/, "")} in`;
    item.className = "github-event";
    const repoName = event.repo && typeof event.repo.name === "string" ? event.repo.name : "";
    if (/^[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+$/.test(repoName)) {
      description.append(document.createTextNode(`${eventType} `), githubLink(`https://github.com/${repoName}`, repoName));
    } else {
      description.textContent = eventType;
    }
    const date = event.created_at && Number.isFinite(Date.parse(event.created_at))
      ? new Date(event.created_at).toLocaleDateString()
      : "Date unavailable";
    timestamp.className = "github-repo-meta";
    timestamp.textContent = date;
    item.append(description, timestamp);
    list.append(item);
  });
  setApiState("github-events-state", "Recent public events only; private activity and the full contribution graph are not available here.", false);
}

async function loadGithubData() {
  if (githubRequestInProgress || !githubStatus) return;
  githubRequestInProgress = true;
  const displayName = document.getElementById("github-display-name");
  if (displayName) displayName.textContent = "GitHub profile";
  document.querySelectorAll(".github-bio").forEach(bio => bio.remove());
  ["github-stats", "github-repository-list", "github-language-list", "github-event-list"].forEach(elementId => {
    const element = document.getElementById(elementId);
    if (element) element.replaceChildren();
  });
  if (githubRefresh) {
    githubRefresh.disabled = true;
    githubRefresh.textContent = "Refreshing…";
  }
  githubStatus.textContent = "Loading public GitHub profile, repositories, and recent public events…";
  const tasks = [
    { state: "github-profile-state", url: githubApiRoot, render: renderGithubProfile },
    { state: "github-repos-state", url: `${githubApiRoot}/repos?sort=updated&per_page=30`, render: renderGithubRepositories },
    { state: "github-events-state", url: `${githubApiRoot}/events/public?per_page=10`, render: renderGithubEvents }
  ];
  try {
    const results = await Promise.all(tasks.map(async task => {
      setApiState(task.state, "Loading live data…", false);
      try {
        const data = await fetchGithubJson(task.url);
        task.render(data);
        return true;
      } catch (error) {
        setApiState(task.state, error.message || "Unable to load this GitHub data.", true);
        console.error(`GitHub request failed for ${task.state}.`, error);
        return false;
      }
    }));
    const loadedCount = results.filter(Boolean).length;
    githubStatus.textContent = loadedCount === tasks.length
      ? "Live public GitHub data updated."
      : `${loadedCount} of ${tasks.length} GitHub data requests loaded. See individual status messages or retry.`;
  } finally {
    githubRequestInProgress = false;
    if (githubRefresh) {
      githubRefresh.disabled = false;
      githubRefresh.textContent = "Refresh data";
    }
  }
}

if (githubRefresh) githubRefresh.addEventListener("click", loadGithubData);
if (githubSection) {
  if ("IntersectionObserver" in window) {
    const githubObserver = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        loadGithubData();
        githubObserver.disconnect();
      }
    }, { rootMargin: "160px" });
    githubObserver.observe(githubSection);
  } else {
    loadGithubData();
  }
}
