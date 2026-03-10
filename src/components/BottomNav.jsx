import {
  BookIcon,
  HeartIcon,
  HiveIcon,
  JarIcon,
  SunIcon,
  UsersIcon,
} from "./Icons";

const ITEMS = [
  { key: "dashboard", label: "Voelker", Icon: HiveIcon },
  { key: "planner", label: "Plan", Icon: HeartIcon },
  { key: "conditions", label: "Wetter", Icon: SunIcon },
  { key: "learn", label: "Lernen", Icon: BookIcon },
  { key: "community", label: "Kiez", Icon: UsersIcon },
  { key: "business", label: "Honig", Icon: JarIcon },
];

export default function BottomNav({ active, onChange }) {
  return (
    <nav className="bottom-nav" aria-label="Hauptnavigation">
      {ITEMS.map(({ key, label, Icon }) => (
        <button
          key={key}
          type="button"
          className={`bottom-nav__item ${active === key ? "is-active" : ""}`}
          onClick={() => onChange(key)}
        >
          <Icon size={18} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
