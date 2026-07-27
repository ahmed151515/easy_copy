import { createRouter, createWebHistory } from "vue-router";
import HomeView from "../views/HomeView.vue";
import SessionsHubView from "../views/SessionsHubView.vue";
import CreateSessionView from "../views/CreateSessionView.vue";
import JoinSessionView from "../views/JoinSessionView.vue";
import SessionDataView from "../views/SessionDataView.vue";

declare module "vue-router" {
  interface RouteMeta {
    title?: string;
    description?: string;
    noindex?: boolean;
  }
}

const routes = [
  {
    path: "/",
    name: "Home",
    component: HomeView,
    meta: {
      title: "Easy Copy — Zero-Login Ephemeral File & Note Transfers",
      description:
        "Transfer files and notes between devices instantly — no account, no login, no install. Sessions auto-expire and are permanently purged.",
    },
  },
  {
    path: "/sessions",
    name: "SessionsHub",
    component: SessionsHubView,
    meta: {
      title: "Transfer Hub — Create or Join a Session",
      description:
        "Start a new temporary session or join an existing one using your session name and password. Fast, private cross-device handoff.",
    },
  },
  {
    path: "/sessions/create",
    name: "CreateSession",
    component: CreateSessionView,
    meta: {
      title: "Create a Session — Easy Copy",
      description:
        "Set up a temporary workspace with a custom name, password, and expiry window. Supports up to 3 files and 5 notes per session.",
    },
  },
  {
    path: "/sessions/join",
    name: "JoinSession",
    component: JoinSessionView,
    meta: {
      title: "Join a Session — Easy Copy",
      description:
        "Enter your session name and password to access shared files and notes on this device. No account required.",
    },
  },
  {
    path: "/sessions/data",
    name: "SessionData",
    component: SessionDataView,
    meta: {
      title: "Session — Easy Copy",
      description: "Your active Easy Copy session.",
      noindex: true,
    },
  },
  {
    path: "/:pathMatch(.*)*",
    redirect: "/sessions",
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 };
  },
});

// Navigation guard: intercept direct access to SessionData without credentials
router.beforeEach((to) => {
  if (to.name === "SessionData" || to.path === "/sessions/data") {
    const sessionName = sessionStorage.getItem("session_name");
    const sessionPass = sessionStorage.getItem("session_pass");
    if (!sessionName || !sessionPass) {
      return { name: "SessionsHub" };
    }
  }
});

// Baseline title fallback — views override with useSeo() for full per-page meta.
router.afterEach((to) => {
  if (to.meta?.title) {
    document.title = to.meta.title as string;
  }
  if (to.meta?.noindex) {
    let el = document.head.querySelector<HTMLMetaElement>(
      'meta[name="robots"]',
    );
    if (!el) {
      el = document.createElement("meta");
      el.setAttribute("name", "robots");
      document.head.appendChild(el);
    }
    el.setAttribute("content", "noindex, nofollow");
  } else {
    const el = document.head.querySelector<HTMLMetaElement>(
      'meta[name="robots"]',
    );
    if (el) el.setAttribute("content", "index, follow");
  }
});

export default router;
