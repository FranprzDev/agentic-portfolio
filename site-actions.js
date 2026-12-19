// Registers this website's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
import { App } from "./script.js";

/**
 * Describes the site's operations as actions the agents can call.
 *
 * Each action wraps a function the page already uses, so the assistant and the manual
 * UI share one set of rules.
 */
class SiteActions {
  /**
   * Register every site action with the runtime.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
    actions.register(SiteActions.findProjectsAction());
    actions.register(SiteActions.showProjectAction());
  }

  /**
   * The read action that returns the page's data.
   *
   * :return: The action definition.
   */
  static readStateAction() {
    return {
      name: "get_site_state",
      description:
        "Read the projects on this page (id, name, summary, stack, links), the about facts, the contact channels and the focused project. Call it before answering any question about Francisco's work, his stack or how to reach him, and again in each turn that needs it: the visitor can also use the page.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: SiteActions.readState,
    };
  }

  /**
   * Return a fresh copy of the page state.
   *
   * :return: The page state as plain JSON data.
   */
  static readState() {
    return App.page.getState();
  }

  /**
   * Describe the read action that searches the projects.
   *
   * :return: The action definition.
   */
  static findProjectsAction() {
    return {
      name: "find_projects",
      description:
        "Search the projects on this page by free text and/or by technology. Use it when the visitor describes a need (for example a chat app, a Minecraft plugin, a translator) instead of naming a project. Returns the matching projects with their id, name, stack and summary, or ok false when nothing matches.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          query: { type: "string", maxLength: 120, description: "Words to look for in the project name, summary or stack." },
          stack: { type: "string", maxLength: 40, description: "A technology to filter by, such as Rust, Java, Next.js or MCP." },
          limit: { type: "integer", minimum: 1, maximum: 10, description: "How many matches to return at most." },
        },
      },
      execute: SiteActions.findProjects,
    };
  }

  /**
   * Search through the page's own function.
   *
   * :param args: The validated arguments.
   * :return: The matches, or {ok: false, reason}.
   */
  static findProjects(args) {
    return App.page.findProjects(args);
  }

  /**
   * Describe the reversible action that highlights a project on the page.
   *
   * :return: The action definition.
   */
  static showProjectAction() {
    return {
      name: "show_project",
      description:
        "Highlight one project card on the page and scroll to it, so the visitor sees which project you mean. Use it when you name a specific project. Takes an id from website_get_site_state or website_find_projects. Reversible: the visitor can pick another one on the page.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["id"],
        properties: {
          id: {
            type: "string",
            enum: App.page.catalogIds(),
            description: "Project id from website_get_site_state.",
          },
        },
      },
      execute: SiteActions.showProject,
    };
  }

  /**
   * Highlight the project through the page's own function.
   *
   * :param args: The validated arguments with id.
   * :return: The project, or {ok: false, reason}.
   */
  static showProject(args) {
    return App.page.showProject(args.id);
  }
}

// The runtime calls the module's registerActions export.
export const registerActions = SiteActions.registerActions;
