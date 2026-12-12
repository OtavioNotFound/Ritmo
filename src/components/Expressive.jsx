import { useEffect, useRef, useState } from "react";
import {
  ArrowRight, ArrowLeft, User, BuildingOffice, Check, Sun, Moon, SpeakerHigh,
  Stop, TextAa, Waveform, ListChecks, ChatCircleDots, Eye, EyeSlash, Lock,
  House, SlidersHorizontal, Package, ClipboardText, Stack, X, Sparkle, Pause,
  CreditCard, SquaresFour, BookOpen, Users, MagnifyingGlass, Plus, CaretRight,
  Clock, PencilSimple, UploadSimple, Trash, List, Question, CheckCircle
} from "@phosphor-icons/react";
import "./Expressive.css";

const glyphs = {
  arrow: ArrowRight, back: ArrowLeft, person: User, building: BuildingOffice,
  check: Check, sun: Sun, moon: Moon, volume: SpeakerHigh, audio: SpeakerHigh,
  stop: Stop, text: TextAa, motion: Waveform, steps: ListChecks, tasks: ListChecks,
  help: ChatCircleDots, eye: Eye, eyeOff: EyeSlash, lock: Lock, home: House,
  settings: SlidersHorizontal, box: Package, clipboard: ClipboardText,
  clip: ClipboardText, layers: Stack, close: X, spark: Sparkle, pause: Pause,
  card: CreditCard, grid: SquaresFour, book: BookOpen, users: Users,
  message: ChatCircleDots, search: MagnifyingGlass, plus: Plus, chevron: CaretRight,
  clock: Clock, edit: PencilSimple, upload: UploadSimple, trash: Trash, menu: List
};

export function RitmoIcon({ n, name, size = 22, weight = "regular" }) {
  const Glyph = glyphs[n || name] || Question;
  return <Glyph size={size} weight={weight} aria-hidden="true" />;
}

export function Doodle({ name, className = "" }) {
  return <img className={"rit-doodle " + className} src={`/assets/open-doodles/${name}.svg`}
    alt="" aria-hidden="true" draggable="false" />;
}

export function Sticker({ name, className = "" }) {
  return <img className={"rit-sticker " + className} src={`/assets/doodle-icons/${name}.svg`}
    alt="" aria-hidden="true" draggable="false" />;
}

export function EntryArt() {
  return <div className="rit-entry-art" aria-hidden="true">
    <div className="rit-editorial-orbit" />
    <span className="rit-entry-index">01 / UM PASSO DE CADA VEZ</span>
    <div className="rit-art-disc" />
    <Doodle name="reading-side" className="rit-entry-person" />
    <span className="rit-paper-sticker rit-paper-list"><Sticker name="checklist" /><span>no seu<br />tempo.</span></span>
    <span className="rit-paper-sticker rit-paper-audio"><SpeakerHigh size={23} weight="duotone" /> <span>Ouça.<br />Aprenda.</span></span>
  </div>;
}

export function HeroArt({ complete }) {
  return <div className={"rit-hero-art " + (complete ? "rit-hero-done" : "")} aria-hidden="true">
    <div className="rit-hero-disc" />
    <Doodle name={complete ? "dancing" : "reading-side"} />
    <span className="rit-hero-sticker"><Sticker name={complete ? "crown" : "checklist"} /></span>
  </div>;
}

export function SuccessArt({ calm }) {
  const target = useRef(null);
  const [reduced, setReduced] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);
  useEffect(() => {
    if (calm || reduced) return;
    let mounted = true, animation;
    Promise.all([
      import("lottie-web/build/player/lottie_light"),
      import("../assets/animations/success.json")
    ]).then(([player, data]) => {
      if (!mounted || !target.current) return;
      animation = player.default.loadAnimation({
        container: target.current, renderer: "svg", loop: false, autoplay: true,
        animationData: data.default, rendererSettings: { preserveAspectRatio: "xMidYMid meet" }
      });
      animation.addEventListener("DOMLoaded", () => { if (mounted) setLoaded(true); });
    }).catch(() => { /* The static confirmation remains visible. */ });
    return () => {
      mounted = false;
      animation?.destroy();
      setLoaded(false);
    };
  }, [calm, reduced]);
  const showMotion = !calm && !reduced && loaded;
  return <div className="rit-success-art" aria-hidden="true">
    <Doodle name="dancing" />
    <div className="rit-success-seal">
      <span className="rit-success-fallback" style={{ opacity: showMotion ? 0 : 1 }}><CheckCircle size={47} weight="duotone" /></span>
      {!calm && !reduced && <div className="rit-success-lottie" ref={target} style={{ opacity: showMotion ? 1 : 0 }} />}
    </div>
  </div>;
}
