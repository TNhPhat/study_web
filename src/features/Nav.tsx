import {
  BookOpen,
  LibraryBig,
  Users,
  ChartNoAxesColumn,
  Languages,
} from "lucide-react";
export function Brand() {
  return (
    <div className="brand">
      <span>
        <BookOpen size={22} />
      </span>
      Study Web
    </div>
  );
}
export function Nav({
  en,
  language,
  change,
  active,
  name,
}: {
  en: boolean;
  language: () => void;
  change: (s: string) => void;
  active: string;
  name: string;
}) {
  return (
    <header>
      <div className="nav">
        <Brand />
        <nav>
          {["home", "shared", "results"].map((s, i) => {
            const Icon = [LibraryBig, Users, ChartNoAxesColumn][i];
            return (
              <button
                key={s}
                aria-current={s === active ? "page" : undefined}
                onClick={() => change(s)}
              >
                <Icon size={17} />
                {
                  (en
                    ? ["Library", "Shared", "Results"]
                    : ["Thư viện", "Được chia sẻ", "Kết quả"])[i]
                }
              </button>
            );
          })}
        </nav>
        <div className="tools">
          <button aria-label={en ? "Tiếng Việt" : "English"} onClick={language}>
            <Languages size={18} />
            {en ? "EN" : "VI"}
          </button>
          <button
            className="avatar"
            onClick={() => change("profile")}
            aria-label={en ? "Profile" : "Hồ sơ"}
          >
            {name.slice(0, 2).toUpperCase()}
          </button>
        </div>
      </div>
    </header>
  );
}
