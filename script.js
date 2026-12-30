// FranprzDev site: the projects, the about text and the assistant.
// The page's own buttons and the assistant (site-actions.js and site.js) call the same
// methods on App.page, so both follow one set of rules.

/**
 * Runs the FranprzDev page and keeps its state in page memory.
 *
 * One instance, App.page, exists per page. Its operations check their input first and
 * refuse by returning {ok: false, reason} without changing anything.
 */
export class App {
  /**
   * The projects shown on this page. Everything here is public information about
   * Francisco's own work.
   */
  static PROJECTS = [
    {
      id: "adhorarium",
      name: "AdHorarium",
      summary:
        "Planner for UTN engineering degrees: it lays out each term's schedule and the prerequisite chains behind every subject, for Civil, Electrical, Electronic, Mechanical and Systems Engineering. A browser extension imports the academic record from the campus system so the plan starts from the real state.",
      stack: ["Web app", "Browser extension", "Education"],
      links: { repo: "https://github.com/FranprzDev/AdHorarium" },
    },
    {
      id: "la-mesa",
      name: "La Mesa",
      summary:
        "Financial-debate web app where several AI analysts and a moderator discuss a question: one streaming column per analyst, a saved record per project, conversation history and a PDF export. Next.js front end, a Hono API and a per-round debate graph on LangGraph.js, running on Cloudflare Workers.",
      stack: ["Next.js", "Hono", "LangGraph.js", "Cloudflare Workers", "AI agents"],
      links: {
        repo: "https://github.com/FranprzDev/LaMesa",
        demo: "https://lamesa.franutn23.workers.dev",
      },
    },
    {
      id: "prospect-crm",
      name: "ProspectCRM",
      summary:
        "Mobile-first PWA for running outbound web sales at scale. For each prospect it shows the email that went out, the spec website built for them and the current status, from first contact to a qualified lead.",
      stack: ["PWA", "Cloudflare Workers", "Sales tooling"],
      links: { demo: "https://prospect-crm.franprzdev.workers.dev" },
    },
    {
      id: "catalogo-whatsapp",
      name: "Catalogo WhatsApp",
      summary:
        "Web catalog for clothing stores: the owner loads products in an admin panel, the customer builds a cart and one button opens WhatsApp with the order already written out. Next.js with Postgres on Neon.",
      stack: ["Next.js", "Postgres", "Neon", "WhatsApp"],
      links: { repo: "https://github.com/FranprzDev/catalogo-whatsapp" },
    },
    {
      id: "battlepass-ai",
      name: "battlepass-ai",
      summary:
        "Minecraft battle-pass plugin for Paper 1.21.4 in Java 21: seasons, XP from blocks, mobs, fishing, crafting and playtime, ten mission types, free and premium tracks, a claim screen and money rewards through Vault. Ships with 18 tests and an MCP layer.",
      stack: ["Java 21", "Paper", "MCP"],
      links: { repo: "https://github.com/FranprzDev/battlepass-ai" },
    },
    {
      id: "vibe-latex",
      name: "vibe-latex",
      summary:
        "Obsidian plugin for dictating notes in Spanish and getting Markdown back with the formulas already in LaTeX, so a spoken sentence about an integral becomes the formula itself. Built for his own university notes.",
      stack: ["Obsidian plugin", "TypeScript", "Speech", "LaTeX"],
      links: {
        repo: "https://github.com/FranprzDev/vibe-latex",
        demo: "https://vibe-latex.franprzdev.workers.dev",
      },
    },
    {
      id: "interprete",
      name: "Interprete",
      summary:
        "Live Spanish to English voice translator built so a professor could give an international talk: speech in one language goes out as text and voice in the other, with everyday vocabulary rather than technical jargon.",
      stack: ["Web app", "Speech", "Translation"],
      links: {
        repo: "https://github.com/FranprzDev/interprete",
        demo: "https://interprete-traductor.franprzdev.workers.dev",
      },
    },
    {
      id: "fortnite-shop-watch",
      name: "fortnite-shop-watch",
      summary:
        "Daily cron job that pulls the Fortnite item shop, compares it with the day before and reports what is new, what left and what is about to go, with images. Written in TypeScript.",
      stack: ["TypeScript", "Cron", "Data diffing"],
      links: { repo: "https://github.com/FranprzDev/fortnite-shop-watch" },
    },
    {
      id: "utn-mcp",
      name: "utn-mcp",
      summary:
        "MCP server for the UTN campus (Moodle). The feature he added picks a subject, filters the study material and merges it into a single PDF with a clickable index and a way back to it from every page, with a size cap and a warning.",
      stack: ["MCP", "Python tooling", "PDF"],
      links: { repo: "https://github.com/nialvape/utn-mcp" },
    },
    {
      id: "reelsmith",
      name: "Reelsmith",
      summary:
        "Video-rendering harness: an MCP server in Rust that renders videos with AI agents, with three render tiers (360p preview, 720p review, 1080p final) and a memory of lessons learned that agents load before each render.",
      stack: ["Rust", "MCP", "Video"],
      links: {},
    },
  ];

  /**
   * The about text the assistant may repeat, as plain facts.
   */
  static ABOUT = {
    name: "Francisco Perez",
    handle: "FranprzDev",
    role: "Developer",
    location: "San Miguel de Tucuman, Argentina",
    studies: "Systems engineering student at UTN (Facultad Regional Tucuman)",
    focus:
      "Web apps, MCP servers and AI agents: products that run in a browser and talk to other software.",
    stacks: ["TypeScript", "Java", "Rust", "Next.js", "Cloudflare Workers", "Postgres", "MCP"],
  };

  /**
   * How to reach him. Only these channels; the assistant offers no others.
   */
  static CONTACT = {
    email: "franciscoperezdeveloper@gmail.com",
    booking: "https://cal.com/franprzdev",
    github: "https://github.com/FranprzDev",
    portfolio: "https://franprz.vercel.app",
  };

  /**
   * The page object that the page, site-actions.js and site.js share. Set once below.
   */
  static page = null;

  /**
   * Find the page's elements and render the project cards.
   */
  constructor() {
    this.selectedId = null;
    this.list = document.querySelector("#projects-list");
    this.detail = document.querySelector("#project-detail");
    this.render();
  }

  /**
   * The project ids, in page order. An enum of real ids stops the model inventing one.
   *
   * :return: The list of ids.
   */
  catalogIds() {
    return App.PROJECTS.map((project) => project.id);
  }

  /**
   * Return the page's data as plain JSON.
   *
   * :return: The about facts, the contact channels, every project and the selection.
   */
  getState() {
    return {
      about: App.ABOUT,
      contact: App.CONTACT,
      projects: App.PROJECTS.map((project) => ({
        id: project.id,
        name: project.name,
        summary: project.summary,
        stack: project.stack,
        links: project.links,
      })),
      selectedProjectId: this.selectedId,
    };
  }

  /**
   * Find projects whose text or stack matches a query.
   *
   * :param args: {query, stack, limit}.
   * :return: The matches, or {ok: false, reason} when the query is empty.
   */
  findProjects(args) {
    const query = String(args.query || "").trim().toLowerCase();
    const stack = String(args.stack || "").trim().toLowerCase();
    const limit = Math.min(Math.max(Number(args.limit) || 5, 1), 10);
    if (!query && !stack) {
      return { ok: false, reason: "Give a word to look for, or a technology." };
    }
    const words = query.split(/\s+/).filter(Boolean);
    const matches = App.PROJECTS.filter((project) => {
      const haystack = [project.name, project.summary, ...project.stack].join(" ").toLowerCase();
      const queryOk = words.every((word) => haystack.includes(word));
      const stackOk = stack ? project.stack.join(" ").toLowerCase().includes(stack) : true;
      return queryOk && stackOk;
    }).slice(0, limit);
    if (matches.length === 0) {
      return { ok: false, reason: "No project on this page matches that. Try a broader word." };
    }
    return {
      ok: true,
      matches: matches.map((project) => ({
        id: project.id,
        name: project.name,
        stack: project.stack,
        summary: project.summary,
      })),
    };
  }

  /**
   * Highlight one project card and scroll to it, so the visitor sees what the assistant
   * is talking about. Reversible: the page's own buttons do the same.
   *
   * :param id: A project id from getState.
   * :return: The project, or {ok: false, reason}.
   */
  showProject(id) {
    const project = App.PROJECTS.find((item) => item.id === id);
    if (!project) {
      return { ok: false, reason: "That project is not on this page." };
    }
    this.selectedId = id;
    this.render();
    const card = document.querySelector(`[data-project-id="${id}"]`);
    if (card) {
      card.scrollIntoView({ block: "center", behavior: "smooth" });
    }
    return { ok: true, id: project.id, name: project.name, summary: project.summary };
  }

  /**
   * Render the project cards and the selected project's detail.
   */
  render() {
    if (!this.list) {
      return;
    }
    this.list.textContent = "";
    for (const project of App.PROJECTS) {
      const card = document.createElement("article");
      card.className = "card" + (project.id === this.selectedId ? " card-selected" : "");
      card.dataset.projectId = project.id;
      const title = document.createElement("h3");
      title.textContent = project.name;
      const text = document.createElement("p");
      text.textContent = project.summary;
      const tags = document.createElement("ul");
      tags.className = "tags";
      for (const item of project.stack) {
        const tag = document.createElement("li");
        tag.textContent = item;
        tags.append(tag);
      }
      const actions = document.createElement("p");
      actions.className = "card-actions";
      for (const [label, href] of [
        ["Code", project.links.repo],
        ["Live", project.links.demo],
      ]) {
        if (href) {
          const link = document.createElement("a");
          link.href = href;
          link.rel = "noopener";
          link.textContent = label;
          actions.append(link);
        }
      }
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = "Focus";
      button.addEventListener("click", () => App.page.showProject(project.id));
      actions.append(button);
      card.append(title, text, tags, actions);
      this.list.append(card);
    }
    if (this.detail) {
      const selected = App.PROJECTS.find((project) => project.id === this.selectedId);
      this.detail.textContent = selected
        ? `Focused: ${selected.name}`
        : "Pick a project, or ask the assistant about one.";
    }
  }
}

App.page = new App();
