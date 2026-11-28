import type { ReactNode } from "react";
import Ask from "./screens/Ask";
import {
  Bars,
  Book,
  ChevronDown,
  Grid,
  Home,
  Logo,
  Magnify,
  Nodes,
  Person,
  Plus,
  Rocket,
  Search,
  Settings,
  ShieldCheck,
  Sigma,
  Star,
} from "./components/Icons";

/** Icon rail items, in the demo's order. Only Ask is wired up in this replica. */
const rail: { label: string; icon: ReactNode; separator?: boolean; active?: boolean }[] = [
  { label: "Home", icon: <Home /> },
  { label: "Intelligence model", icon: <Bars />, separator: true },
  { label: "Ontology", icon: <Nodes /> },
  { label: "Model canvas", icon: <Grid /> },
  { label: "Measures", icon: <Sigma />, separator: true },
  { label: "Quality", icon: <ShieldCheck /> },
  { label: "Release", icon: <Rocket />, separator: true },
  { label: "Ask", icon: <Plus />, active: true },
  { label: "360 views", icon: <Magnify /> },
  { label: "Guide", icon: <Book />, separator: true },
  { label: "Sources", icon: <Settings /> },
  { label: "Mapping", icon: <Person /> },
];

export default function App() {
  return (
    <>
      <header className="topbar">
        <button className="iconbtn" aria-label="Add Ask to favourites" title="Add Ask to favourites">
          <Star />
        </button>

        <button className="topbar__brand" type="button" title="Switch product">
          <Logo />
          PrecisionData
          <ChevronDown size={15} className="chev" />
        </button>

        <span className="topbar__spacer" />

        <button className="iconbtn" aria-label="Search sources, tables and measures" title="Search">
          <Search />
        </button>
        <button className="btn btn--primary" type="button">
          <Plus size={15} />
          Ask
        </button>
        <button className="avatar" type="button" aria-label="Account menu for Ajay Kunnumal" title="Ajay Kunnumal">
          AK
        </button>
      </header>

      <div className="shell">
        <nav className="rail" aria-label="Workspace">
          {rail.map((item) => (
            <span key={item.label} style={{ display: "contents" }}>
              {item.separator && <span className="rail__sep" />}
              <button
                className={`rail__btn ${item.active ? "is-on" : ""} ${item.active ? "" : "is-static"}`}
                type="button"
                aria-label={item.label}
                aria-current={item.active ? "page" : undefined}
                title={item.label}
                disabled={!item.active}
              >
                {item.icon}
              </button>
            </span>
          ))}
        </nav>

        <main>
          <Ask />
        </main>
      </div>
    </>
  );
}
