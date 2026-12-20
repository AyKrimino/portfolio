"use client";

import { useProgress } from "@react-three/drei";
import { useCallback, useEffect, useRef, useState } from "react";
import { EXPERIENCE } from "@/data/experience";
import { projects } from "@/data/projects";
import { setStoredMode } from "@/lib/immersive-storage";
import ImmersiveCreditsDialog from "./ImmersiveCreditsDialog";
import ImmersiveCoachmark from "./ImmersiveCoachmark";
import ImmersiveKeyboardMirror from "./ImmersiveKeyboardMirror";
import { getInteractable } from "@/lib/immersive-interactables";
import { randomSpeechLine } from "@/lib/speech-pool";
import ImmersiveHud from "./ImmersiveHud";
import ImmersiveLoadingScreen from "./ImmersiveLoadingScreen";
import ImmersiveNotice from "./ImmersiveNotice";
import ImmersiveOutline from "./ImmersiveOutline";
import AboutPanel from "./panels/AboutPanel";
import ContactPanel from "./panels/ContactPanel";
import EducationPanel from "./panels/EducationPanel";
import ExperiencePanel from "./panels/ExperiencePanel";
import ProjectPanel from "./panels/ProjectPanel";
import ResumePanel from "./panels/ResumePanel";
import SkillsPanel from "./panels/SkillsPanel";
import ImmersiveScene from "./scene/ImmersiveScene";
import StationActions, { type StationAction } from "./StationActions";
import { STATIONS, STATION_COUNT } from "./stations";
import { useEligibility } from "./useEligibility";

type PanelKind = "about" | "experience" | "education" | "projects" | "skills" | "resume" | "contact";

/** Panel shown automatically when its station is active (slice E adds more). */
const PANEL_BY_STATION: (PanelKind | null)[] = [
  null,
  "about",
  "experience",
  "education",
  "projects",
  "skills",
  "resume",
  "contact",
];

/** Project indices shown before "Show all projects" (data order). */
const FEATURED_PROJECT_INDICES = projects
  .map((project, index) => (project.isFeatured ? index : -1))
  .filter((index) => index >= 0);

/** Station action control for one diorama (focus target after close). */
const projectActionId = (index: number) =>
  `immersive-action-project-${projects[index].slug}`;

/** DOM control that reopens each panel and takes focus back on close. */
const PANEL_ACTION_ID: Record<PanelKind, string> = {
  about: "immersive-action-about",
  experience: "immersive-action-rack-1",
  education: "immersive-action-education",
  projects: projectActionId(0),
  skills: "immersive-action-skills",
  resume: "immersive-action-resume",
  contact: "immersive-action-email",
};

/**
 * Immersive mode shell: eligibility checks, loading screen, HUD with progress
 * and clickable station mini-map, keyboard stepping, tall native scroll driver,
 * DOM-only content outline, Credits panel and the fixed full-viewport scene
 * (Canvas with the scroll-driven camera path; Home station built in slice B,
 * other stations in slices C–E).
 */
export default function ImmersiveShell() {
  const eligibility = useEligibility();
  const { progress: assetProgress, total: assetTotal } = useProgress();

  const [booted, setBooted] = useState(false);
  const [station, setStation] = useState(0);
  const [progress, setProgress] = useState(0);
  const [override, setOverride] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [creditsOpen, setCreditsOpen] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [panel, setPanel] = useState<PanelKind | null>(null);
  const [speech, setSpeech] = useState<string | null>(null);
  const [discoveries, setDiscoveries] = useState(0);
  const [discoveryMsg, setDiscoveryMsg] = useState<string | null>(null);

  useEffect(() => {
    const onDiscover = () => {
      setDiscoveries((d) => d + 1);
      setDiscoveryMsg("You found a hidden gopher!");
      window.setTimeout(() => setDiscoveryMsg(null), 3000);
    };
    window.addEventListener("immersive:discover", onDiscover);
    return () => window.removeEventListener("immersive:discover", onDiscover);
  }, []);
  const [focusPanel, setFocusPanel] = useState(false);
  const [expandedRole, setExpandedRole] = useState<string | null>(
    EXPERIENCE[0].id,
  );
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [focusedProject, setFocusedProject] = useState<number | null>(null);
  const [focusShot, setFocusShot] = useState<{
    position: [number, number, number];
    target: [number, number, number];
  } | null>(null);
  // Easter egg 3: tracks the last two typed keys for the "go" trigger.
  const keyBufferRef = useRef("");

  const stationRef = useRef(0);
  // Scroll progress 0..1 read per frame by the 3D camera rig.
  const progressRef = useRef(0);
  // Station action control to refocus when a panel closes.
  const restoreActionRef = useRef<string | null>(null);

  // Remember the 3D choice and finish the boot frame.
  useEffect(() => {
    setStoredMode("3d");
    let first = 0;
    let second = 0;
    first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setBooted(true));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, []);

  // Native scroll drives progress (0..1) and the current station.
  useEffect(() => {
    let raf = 0;

    const read = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const next =
        max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progressRef.current = next;
      setProgress(next);
      const index = Math.min(
        STATION_COUNT - 1,
        Math.max(0, Math.round(next * (STATION_COUNT - 1))),
      );
      if (index !== stationRef.current) {
        stationRef.current = index;
        setStation(index);
      }
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };

    read();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  const scrollToStation = useCallback(
    (index: number, smooth = true) => {
      const clamped = Math.min(STATION_COUNT - 1, Math.max(0, index));
      const max = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const top = (clamped / (STATION_COUNT - 1)) * max;
      const behavior: ScrollBehavior =
        smooth && !eligibility.reducedMotion ? "smooth" : "auto";
      const nextProgress = clamped / (STATION_COUNT - 1);
      stationRef.current = clamped;
      progressRef.current = nextProgress;
      setStation(clamped);
      setProgress(nextProgress);
      window.scrollTo({ top, behavior });
    },
    [eligibility.reducedMotion],
  );

  const handleSelectStation = useCallback(
    (index: number) => {
      setMenuOpen(false);
      setFocusShot(null);
      scrollToStation(index);
    },
    [scrollToStation],
  );

  const handleJumpToStation = useCallback(
    (stationId: string) => {
      const index = STATIONS.findIndex((item) => item.id === stationId);
      if (index >= 0) {
        setFocusShot(null);
        scrollToStation(index);
      }
    },
    [scrollToStation],
  );

  // Keyboard stepping: arrows, PageUp/PageDown, Home/End, Space (Shift+Space
  // back) when focus is on the page body or the content outline. Tab is never
  // trapped; typing in inputs is never intercepted.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey)
        return;
      if (creditsOpen) return;

      const target = event.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          target.isContentEditable
        )
          return;
      }

      const active = document.activeElement;
      const onBody =
        active === document.body ||
        active === document.documentElement ||
        (active instanceof HTMLElement && active.id === "immersive-content");
      if (!onBody) return;

      const current = stationRef.current;
      switch (event.key) {
        case "ArrowDown":
        case "ArrowRight":
        case "PageDown":
          scrollToStation(current + 1);
          break;
        case "ArrowUp":
        case "ArrowLeft":
        case "PageUp":
          scrollToStation(current - 1);
          break;
        case "Home":
          scrollToStation(0);
          break;
        case "End":
          scrollToStation(STATION_COUNT - 1);
          break;
        case " ":
          scrollToStation(current + (event.shiftKey ? -1 : 1));
          break;
        default:
          return;
      }
      event.preventDefault();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [creditsOpen, scrollToStation]);

  // Escape closes the mobile station menu.
  useEffect(() => {
    if (!menuOpen || creditsOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen, creditsOpen]);

  // Easter egg 3: typing "go" (no panel open, not in an input) makes the
  // gopher run across the path once.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (panel || creditsOpen || menuOpen) return;
      const target = event.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          target.isContentEditable
        )
          return;
      }
      if (event.key.length !== 1) return;
      keyBufferRef.current = (keyBufferRef.current + event.key.toLowerCase()).slice(
        -2,
      );
      if (keyBufferRef.current === "go") {
        keyBufferRef.current = "";
        window.dispatchEvent(new CustomEvent("immersive:gopher-run"));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [panel, creditsOpen, menuOpen]);

  // Content opens only through the tap-to-read actions; scrolling or moving
  // never opens it on its own. Only the heading is available on arrival.
  useEffect(() => {
    setPanel(null);
    setFocusPanel(false);
    setFocusedProject(null);
    setFocusShot(null);
    if (PANEL_BY_STATION[station] === "experience") {
      setExpandedRole(EXPERIENCE[0].id);
    }
  }, [station]);

  const closePanel = useCallback(() => {
    if (panel) {
      const panelEl = document.getElementById(`immersive-panel-${panel}`);
      const active = document.activeElement;
      if (panelEl && active instanceof HTMLElement && panelEl.contains(active)) {
        restoreActionRef.current =
          panel === "projects" && focusedProject !== null
            ? projectActionId(focusedProject)
            : PANEL_ACTION_ID[panel];
      }
    }
    setPanel(null);
    setFocusPanel(false);
    setFocusedProject(null);
    setFocusShot(null);
  }, [panel, focusedProject]);

  const openPanel = useCallback(
    (kind: PanelKind, roleId: string | undefined, actionId: string) => {
      restoreActionRef.current = actionId;
      if (roleId) setExpandedRole(roleId);
      setFocusPanel(true);
      setPanel(kind);
    },
    [],
  );

  // Clicking a diorama (or its station action) focuses the camera on it and
  // opens the Projects panel (or highlights the card when it is already open).
  const handleSelectProject = useCallback(
    (index: number) => {
      const actionId = projectActionId(index);
      setFocusedProject(index);
      const entry = getInteractable(`project-${projects[index].slug}`);
      if (entry?.cameraFocus) setFocusShot(entry.cameraFocus);
      if (panel === "projects") {
        restoreActionRef.current = actionId;
      } else {
        openPanel("projects", undefined, actionId);
      }
    },
    [panel, openPanel],
  );

  // Central interaction handler: any interactable id (from canvas or keyboard
  // mirror) resolves to the same result as the DOM station actions.
  const handleInteract = useCallback(
    (id: string) => {
      const entry = getInteractable(id);
      if (!entry) return;
      if (entry.entityType === "decoration" || entry.entityType === "secret") {
        window.dispatchEvent(
          new CustomEvent("immersive:react", { detail: { id } }),
        );
        if (entry.entityType === "decoration") {
          setSpeech(randomSpeechLine());
          window.setTimeout(() => setSpeech(null), 3000);
        }
        if (entry.entityType === "secret") {
          window.dispatchEvent(
            new CustomEvent("immersive:discover", { detail: { id } }),
          );
        }
        return;
      }
      if (entry.entityType === "project" && entry.entityId) {
        const index = projects.findIndex((p) => p.slug === entry.entityId);
        if (index >= 0) handleSelectProject(index);
        if (entry.cameraFocus) setFocusShot(entry.cameraFocus);
        return;
      }
      if (entry.entityType === "role" && entry.entityId) {
        openPanel("experience", entry.entityId, id);
        setFocusShot(null);
        return;
      }
      if (entry.entityType === "skill") {
        openPanel("skills", undefined, "immersive-action-skills");
        setFocusShot(null);
        return;
      }
      if (entry.entityType === "resume") {
        openPanel("resume", undefined, "immersive-action-resume");
        setFocusShot(null);
        return;
      }
      if (entry.entityType === "contact") {
        openPanel("contact", undefined, "immersive-action-email");
        setFocusShot(null);
        return;
      }
      if (entry.entityType === "education") {
        openPanel("education", undefined, "immersive-action-education");
        setFocusShot(null);
        return;
      }
      const kind = PANEL_BY_STATION[entry.station];
      if (kind) {
        openPanel(
          kind,
          kind === "experience" ? EXPERIENCE[0].id : undefined,
          PANEL_ACTION_ID[kind],
        );
        setFocusShot(null);
      } else {
        scrollToStation(entry.station);
        setFocusShot(null);
      }
    },
    [handleSelectProject, openPanel, scrollToStation],
  );

  const toggleShowAllProjects = useCallback(() => {
    const next = !showAllProjects;
    setShowAllProjects(next);
    if (
      !next &&
      focusedProject !== null &&
      !FEATURED_PROJECT_INDICES.includes(focusedProject)
    ) {
      setFocusedProject(null);
    }
  }, [showAllProjects, focusedProject]);

  // Return focus to the station action control after a panel closes.
  useEffect(() => {
    if (panel !== null) return;
    const actionId = restoreActionRef.current;
    if (!actionId) return;
    restoreActionRef.current = null;
    const raf = requestAnimationFrame(() => {
      document.getElementById(actionId)?.focus();
    });
    return () => cancelAnimationFrame(raf);
  }, [panel]);

  // Escape closes the open station panel.
  useEffect(() => {
    if (!panel || creditsOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closePanel();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [panel, creditsOpen, closePanel]);

  // Deep links: /immersive#projects-section opens on that station. The
  // browser's native fragment jump targets the sr-only outline at the top, so
  // apply the station scroll again after load and on hash changes.
  useEffect(() => {
    if (!booted) return;
    let raf = 0;

    const ALIASES: Record<string, string> = {
      home: "hero-section",
      about: "about-section",
      experience: "experience-section",
      education: "education-section",
      projects: "projects-section",
      skills: "skills-section",
      resume: "resume-section",
      contact: "contact-section",
    };

    const applyHash = () => {
      const raw = window.location.hash.slice(1);
      if (!raw) return;
      const id = ALIASES[raw] ?? raw;
      // Deep link to a single project: projects/<slug>
      if (id.startsWith("projects/")) {
        const slug = id.slice("projects/".length);
        const index = projects.findIndex((item) => item.slug === slug);
        if (index >= 0) {
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(() => {
            scrollToStation(4, false);
            handleSelectProject(index);
          });
        }
        return;
      }
      const index = STATIONS.findIndex((item) => item.id === id);
      if (index > 0) {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => scrollToStation(index, false));
      }
      // Opening the dock for the linked station is an explicit user action
      // (deep link), so open it on arrival.
      const kind = PANEL_BY_STATION[index];
      if (kind) {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          scrollToStation(index, false);
          openPanel(kind, kind === "experience" ? EXPERIENCE[0].id : undefined, PANEL_ACTION_ID[kind]);
        });
      }
    };

    applyHash();
    window.addEventListener("load", applyHash);
    window.addEventListener("hashchange", applyHash);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("load", applyHash);
      window.removeEventListener("hashchange", applyHash);
    };
  }, [booted, scrollToStation, openPanel, handleSelectProject]);

  const closeCredits = useCallback(() => setCreditsOpen(false), []);
  const handleContextLost = useCallback(() => setContextLost(true), []);
  const reloadScene = useCallback(() => window.location.reload(), []);

  const showLoading = !booted || !eligibility.checked;
  const loadingPct =
    assetTotal > 0
      ? Math.min(100, Math.max(0, assetProgress))
      : booted
        ? eligibility.checked
          ? 100
          : 80
        : 45;

  const hard = eligibility.checked && !eligibility.webgl;
  const canRenderScene =
    eligibility.checked && eligibility.webgl && !contextLost;
  const showNotice =
    contextLost ||
    (eligibility.checked &&
      eligibility.reasons.length > 0 &&
      (hard || !override));

  // DOM controls for the current station's clickable canvas objects. They
  // show when the panel is closed and reopen it with focus moved inside.
  const actions: StationAction[] = [];
  if (panel === null) {
    if (station === 1) {
      actions.push({
        id: "immersive-action-about",
        label: "About workbench",
        onSelect: () =>
          openPanel("about", undefined, "immersive-action-about"),
      });
    } else if (station === 2) {
      actions.push(
        {
          id: "immersive-action-rack-1",
          label: "Server rack 1",
          onSelect: () =>
            openPanel(
              "experience",
              EXPERIENCE[0].id,
              "immersive-action-rack-1",
            ),
        },
        {
          id: "immersive-action-rack-2",
          label: "Server rack 2",
          onSelect: () =>
            openPanel(
              "experience",
              EXPERIENCE[1].id,
              "immersive-action-rack-2",
            ),
        },
      );
    } else if (station === 3) {
      actions.push({
        id: "immersive-action-education",
        label: "Education desk",
        onSelect: () =>
          openPanel("education", undefined, "immersive-action-education"),
      });
    } else if (station === 4) {
      const indices = showAllProjects
        ? projects.map((_, index) => index)
        : FEATURED_PROJECT_INDICES;
      for (const index of indices) {
        const project = projects[index];
        actions.push({
          id: projectActionId(index),
          label: `${project.shortTitle || project.title} diorama`,
          onSelect: () => handleSelectProject(index),
        });
      }
    } else if (station === 5) {
      actions.push({
        id: "immersive-action-skills",
        label: "Skills",
        onSelect: () => openPanel("skills", undefined, "immersive-action-skills"),
      });
    } else if (station === 6) {
      actions.push({
        id: "immersive-action-resume",
        label: "Resume",
        onSelect: () => openPanel("resume", undefined, "immersive-action-resume"),
      });
    } else if (station === 7) {
      for (const item of [
        { id: "immersive-action-email", label: "Email" },
        { id: "immersive-action-github", label: "GitHub" },
        { id: "immersive-action-linkedin", label: "LinkedIn" },
      ]) {
        actions.push({
          id: item.id,
          label: item.label,
          onSelect: () => openPanel("contact", undefined, item.id),
        });
      }
    }
  }

  return (
    <div className="immersive relative isolate min-h-screen text-foreground">
      <a
        href="#immersive-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-[4px] focus:border focus:border-border focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground"
      >
        Skip to content
      </a>

      {canRenderScene ? (
        <ImmersiveScene
          progressRef={progressRef}
          progress={progress}
          reducedMotion={eligibility.reducedMotion}
          lowEnd={eligibility.lowEnd}
          focusProject={focusedProject}
          focusShot={focusShot}
          showAllProjects={showAllProjects}
          highlightAll={false}
          onSelectProject={handleSelectProject}
          onInteract={handleInteract}
          onContextLost={handleContextLost}
        />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(60% 45% at 50% 42%, color-mix(in oklch, var(--signal) 14%, transparent), transparent 72%)",
            }}
          />
        </div>
      )}

      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {STATIONS[station].label}
      </span>

      <ImmersiveHud
        station={station}
        progress={progress}
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((open) => !open)}
        onSelectStation={handleSelectStation}
        onOpenCredits={() => setCreditsOpen(true)}
      />

      <ImmersiveOutline onJumpToStation={handleJumpToStation} />

      {panel === "about" && (
        <AboutPanel onClose={closePanel} focusOnMount={focusPanel} />
      )}
      {panel === "experience" && (
        <ExperiencePanel
          onClose={closePanel}
          focusOnMount={focusPanel}
          expandedId={expandedRole}
          onToggle={(id) =>
            setExpandedRole((current) => (current === id ? null : id))
          }
        />
      )}
      {panel === "education" && (
        <EducationPanel onClose={closePanel} focusOnMount={focusPanel} />
      )}
      {panel === "projects" && (
        <ProjectPanel
          onClose={closePanel}
          focusOnMount={focusPanel}
          showAll={showAllProjects}
          onToggleShowAll={toggleShowAllProjects}
          focusedIndex={focusedProject}
        />
      )}
      {panel === "skills" && (
        <SkillsPanel onClose={closePanel} focusOnMount={focusPanel} />
      )}
      {panel === "resume" && (
        <ResumePanel onClose={closePanel} focusOnMount={focusPanel} />
      )}
      {panel === "contact" && (
        <ContactPanel onClose={closePanel} focusOnMount={focusPanel} />
      )}
      <StationActions actions={actions} />
      <ImmersiveKeyboardMirror onInteract={handleInteract} />
      <ImmersiveCoachmark />
      {speech && (
        <div className="fixed bottom-24 left-1/2 z-40 -translate-x-1/2 rounded-[4px] border border-border bg-background/90 px-4 py-2 text-sm text-foreground backdrop-blur-md">
          {speech}
        </div>
      )}
      {discoveryMsg && (
        <div className="fixed bottom-32 left-1/2 z-40 -translate-x-1/2 rounded-[4px] border border-border bg-background/90 px-4 py-2 text-sm text-foreground backdrop-blur-md">
          {discoveryMsg}
        </div>
      )}
      <div className="fixed top-20 right-3 z-40 rounded-[4px] border border-border bg-background/85 px-3 py-1 text-xs text-foreground backdrop-blur-md sm:right-6">
        Discoveries: {discoveries}
      </div>

      {/* Tall native scroll track: 11 stops on mobile, 10 from md up. */}
      <div aria-hidden="true" className="h-[1100svh] md:h-[1000svh]" />

      {showNotice && (
        <ImmersiveNotice
          hard={hard && !contextLost}
          contextLost={contextLost}
          onReload={reloadScene}
          onContinue={() => setOverride(true)}
        />
      )}

      {creditsOpen && <ImmersiveCreditsDialog onClose={closeCredits} />}

      {showLoading && <ImmersiveLoadingScreen progress={loadingPct} />}
    </div>
  );
}
