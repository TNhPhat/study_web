"use client";
import { useState, useEffect, useRef } from "react";
import { createAuthClient } from "better-auth/react";
import { usernameClient } from "better-auth/client/plugins";
import {
  Plus,
  ArrowRight,
  ChartColumn,
  Brain,
  BookOpen,
  ArrowLeft,
  Play,
  Share2,
  Copy,
  CloudUpload,
  Check,
  Pause,
  Timer,
  Languages,
  PenLine,
  X,
  ChevronDown,
} from "lucide-react";
import QRCode from "qrcode";
import { Brand, Nav } from "@/features/Nav";
import { messages } from "@/i18n";
import { issues, type Question, type Quiz } from "@/features/imports/parser";
import { loadQuiz, uploadImage } from "@/features/imports/load";
const auth = createAuthClient({ plugins: [usernameClient()] });
type Versions = { lockVersion: number; baseRevision: number };
type Sheet = Versions & {
  version: number;
  id: string;
  title: string;
  subject: string;
  count: number;
  owner: boolean;
  edit: boolean;
  copy: boolean;
  published: boolean;
};
type Summary = {
  id: string;
  quiz: string;
  count: number;
  score: number;
  answered: number;
  active: boolean;
  scope: string;
  mode: string;
};
type Attempt = {
  id: string;
  quiz: string;
  title: string;
  active: boolean;
  paused: boolean;
  existing?: boolean;
  mode: string;
  position: number;
  version: number;
  deadline: string | null;
  answers: number[][];
  checked: boolean[];
  wrong: number[];
  score: number;
  blank: number;
  questions: (Question & { multiple: boolean })[];
  contexts: Quiz["contexts"];
  images: Quiz["images"];
};
type Library = {
  subjects: { id: string; name: string; owner: boolean }[];
  quizzes: Sheet[];
  attempts: Summary[];
  locale?: string;
};
type Draft = Quiz & Partial<Versions> & { id?: string; owner?: boolean };
type Grant = { _id: string; email?: string; target: string; right: string };
const empty: Library = { subjects: [], quizzes: [], attempts: [] };
const blank = (): Question => ({
  id: crypto.randomUUID(),
  stem: "",
  options: ["", ""],
  correct: [],
  locked: false,
});
async function api<T>(
  path: string,
  b?: unknown,
  method = b ? "POST" : "GET",
): Promise<T> {
  const r = await fetch("/api/" + path, {
    method,
    headers: { "content-type": "application/json" },
    body: b ? JSON.stringify(b) : undefined,
    cache: "no-store",
  });
  const data = await r.json();
  if (!r.ok) throw Error(data.code || "ERROR");
  return data;
}
function Mountain() {
  return (
    <svg aria-hidden viewBox="0 0 500 214" className="mountain">
      <circle cx="337" cy="74" r="45" fill="#ffda8d" />
      <path d="M0 214L153 94L222 133L350 38L500 147V214Z" fill="#7399f6" />
      <path d="M260 105L350 38L410 81L362 69L343 83L327 72Z" fill="#f0f6ff" />
      <path d="M20 214Q180 120 269 161L500 83V214Z" fill="#a8e2d6" />
      <path d="M90 214Q270 115 500 167V214Z" fill="#1b377b" />
      <path
        d="M272 214Q389 175 296 166Q228 156 341 141"
        stroke="#ecf2ff"
        strokeWidth="8"
        fill="none"
      />
      <path
        d="M208 48l14 6 14-10M256 27l10 5 11-8"
        stroke="white"
        strokeWidth="3"
        fill="none"
      />
    </svg>
  );
}
function Text({ value, images }: { value: string; images: Quiz["images"] }) {
  return (
    <div className="textbody">
      {value.split(/(!\[[^\]]*\]\([^)]+\)|\{\{AI\|[^}]+\}\})/g).map((s, i) => {
        const m = s.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
        if (m && images[m[2]])
          return (
            <a
              className="figure"
              key={i}
              target="_blank"
              rel="noreferrer"
              href={"/api/assets/" + images[m[2]]}
              onClick={(e) => e.stopPropagation()}
            >
              <img src={"/api/assets/" + images[m[2]]} alt={m[1] || m[2]} />
            </a>
          );
        return s.startsWith("{{AI") ? <mark key={i}>{s}</mark> : s;
      })}
    </div>
  );
}
export default function Home({ google }: { google: boolean }) {
  const { data: session, isPending, refetch } = auth.useSession();
  const [en, E] = useState(false),
    [screen, S] = useState("home"),
    [lib, L] = useState<Library>(empty),
    [error, Err] = useState(""),
    [busy, B] = useState(false),
    [signup, R] = useState(false),
    [subject, U] = useState(""),
    [draft, D] = useState<Draft>(),
    [remote, setRemote] = useState<Draft>(),
    [full, F] = useState(false),
    [quiz, Q] = useState<Sheet>(),
    [attempt, A] = useState<Attempt>(),
    [retry, Y] = useState<Attempt>(),
    [exam, M] = useState(false),
    [timed, T] = useState(false),
    [add, H] = useState(false),
    [prompts, P] = useState<string[]>([]),
    [ai, I] = useState(false),
    [explain, J] = useState(false),
    [strict, K] = useState(false),
    [target, G] = useState(""),
    [link, W] = useState(""),
    [qr, Z] = useState(""),
    [grants, V] = useState<Grant[]>([]),
    [now, N] = useState(0),
    [edited, C] = useState(false);
  const pending = useRef(false);
  const t = (vi: string, eng: string) => (en ? eng : vi);
  const who = session?.user.id;
  async function safe(fn: () => Promise<unknown>) {
    if (pending.current) return;
    pending.current = true;
    B(true);
    Err("");
    try {
      await fn();
    } catch (e) {
      const code = e instanceof Error ? e.message : "ERROR";
      const m = messages[en ? "en" : "vi"];
      Err(
        m[code as keyof typeof m] ||
          (
            {
              CONFLICT: t(
                "Dữ liệu đã thay đổi. Nội dung bạn đang sửa vẫn được giữ lại.",
                "Version conflict. Your changes are preserved.",
              ),
              MISSING: t("Không tìm thấy dữ liệu", "Not found"),
              EMPTY: t("Không có câu phù hợp", "No matching questions"),
              STORAGE: t("Chưa cấu hình kho ảnh", "Storage is not configured"),
            } as Record<string, string>
          )[code] ||
          code,
      );
    } finally {
      pending.current = false;
      B(false);
    }
  }
  async function refresh() {
    const l = await api<Library>("me");
    L(l);
    return l;
  }
  useEffect(() => {
    queueMicrotask(() => E(localStorage.getItem("lang") === "en"));
  }, []);
  useEffect(() => {
    document.documentElement.lang = en ? "en" : "vi";
  }, [en]);
  useEffect(() => {
    if (!who) return;
    let active = true;
    async function sync() {
      const token = new URLSearchParams(location.hash.slice(1)).get("share");
      const result = token
        ? await api<{ target: string }>("shares/resolve", { token })
        : null;
      if (token) history.replaceState({}, "", "/");
      const l = await api<Library>("me");
      if (!active) return;
      L(l);
      if (l.locale) E(l.locale === "en");
      else
        await api(
          "me",
          { interfaceLocale: localStorage.getItem("lang") || "vi" },
          "PATCH",
        );
      if (result) {
        const item = l.quizzes.find((x) => x.id === result.target);
        if (item) {
          Q(item);
          S("setup");
        } else {
          U(result.target);
          S("subject");
        }
      }
    }
    sync().catch((e) => Err(e.message));
    return () => {
      active = false;
    };
  }, [who]);
  function language() {
    const next = !en;
    E(next);
    localStorage.setItem("lang", next ? "en" : "vi");
    if (who)
      void safe(() =>
        api("me", { interfaceLocale: next ? "en" : "vi" }, "PATCH"),
      );
  }
  function go(s: string) {
    if (
      edited &&
      !confirm(t("Bỏ thay đổi chưa lưu?", "Discard unsaved edits?"))
    )
      return;
    C(false);
    Err("");
    S(s);
    H(false);
    if (who) void refresh().catch(() => Err("ERROR"));
  }
  function play(a: Attempt) {
    A(a);
    S(a.active ? "play" : "score");
    N(Date.now());
  }
  async function openAttempt(id: string) {
    let a = await api<Attempt>("attempts/" + id);
    if (a.paused)
      a = await api<Attempt>("attempts/" + id + "/resume", {
        version: a.version,
      });
    play(a);
  }
  const deadline = attempt?.deadline;
  useEffect(() => {
    if (!deadline || screen !== "play" || !attempt) return;
    const interval = setInterval(() => {
      N(Date.now());
      if (Date.now() >= Date.parse(deadline) && !pending.current)
        void safe(() => openAttempt(attempt.id));
    }, 1000);
    return () => clearInterval(interval);
  }, [deadline, screen, attempt]);
  const warn = error && (
    <div role="alert" className="warn row">
      {error}
      <button aria-label="Close" onClick={() => Err("")}>
        <X size={16} />
      </button>
    </div>
  );
  if (isPending)
    return (
      <main>
        <Brand />
      </main>
    );
  if (!session)
    return (
      <div className="login">
        <aside>
          <Brand />
          <h1>
            {t(
              "Mỗi ngày,\nthêm một chút\ntiến bộ.",
              "Make progress,\none question\nat a time.",
            )}
          </h1>
          <p>
            {t(
              "Soạn đề, luyện tập và học cùng bạn bè.",
              "Build quizzes, practice and study together.",
            )}
          </p>
          <Mountain />
        </aside>
        <section>
          <button className="language" onClick={language}>
            <Languages size={18} />
            {en ? "English" : "Tiếng Việt"}
          </button>
          <form
            className="panel stack"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget),
                username = String(f.get("username")),
                password = String(f.get("password")),
                email = String(f.get("email"));
              void safe(async () => {
                const r = signup
                  ? await auth.signUp.email({
                      username,
                      name: username,
                      email,
                      password,
                    })
                  : username.includes("@")
                    ? await auth.signIn.email({ email: username, password })
                    : await auth.signIn.username({ username, password });
                if (r.error) throw Error(r.error.message);
                await refetch();
              });
            }}
          >
            <h1>
              {signup
                ? t("Tạo tài khoản", "Create account")
                : t("Đăng nhập", "Sign in")}
            </h1>
            {google && (
              <>
                <button
                  type="button"
                  className="secondary"
                  onClick={() =>
                    safe(async () => {
                      const r = await auth.signIn.social({
                        provider: "google",
                        callbackURL: location.href,
                      });
                      if (r.error) throw Error(r.error.message);
                    })
                  }
                >
                  <b className="text-blue-700">G</b>
                  {t("Tiếp tục với Google", "Continue with Google")}
                </button>
                <div className="divider">{t("hoặc", "or")}</div>
              </>
            )}
            <label>
              {signup
                ? t("Tên tài khoản", "Username")
                : t("Tên tài khoản hoặc email", "Username or email")}
              <input required name="username" autoComplete="username" />
            </label>
            {signup && (
              <label>
                Email
                <input type="email" required name="email" />
              </label>
            )}
            <label>
              {t("Mật khẩu", "Password")}
              <input
                type="password"
                required
                minLength={8}
                name="password"
                autoComplete={signup ? "new-password" : "current-password"}
              />
            </label>
            {warn}
            <button className="primary" disabled={busy}>
              {signup
                ? t("Tạo tài khoản", "Create account")
                : t("Đăng nhập", "Sign in")}
            </button>
            <div className="text-center text-sm">
              {signup
                ? t("Đã có tài khoản?", "Have an account?")
                : t("Chưa có tài khoản?", "New here?")}
              <button
                className="link"
                type="button"
                onClick={() => {
                  R(!signup);
                  Err("");
                }}
              >
                {signup ? t("Đăng nhập", "Sign in") : t("Đăng ký", "Register")}
              </button>
            </div>
          </form>
        </section>
      </div>
    );
  const current = lib.subjects.find((s) => s.id === subject),
    list = lib.quizzes.filter((s) => s.subject === subject),
    active = lib.attempts.filter((a) => a.active),
    recent = active[0],
    find = (id: string) => lib.quizzes.find((q) => q.id === id);
  function setup(item: Sheet, source?: Attempt) {
    Q(item);
    Y(source);
    M(false);
    T(false);
    S("setup");
    Err("");
  }
  function share(id: string) {
    G(id);
    W("");
    Z("");
    S("share");
    void safe(async () => V(await api<Grant[]>("grants")));
  }
  function edit(q: Draft, expanded = false) {
    setRemote(undefined);
    D(q);
    F(expanded);
    S("edit");
    C(true);
  }
  const heading = (
    title: string,
    subtitle: string,
    actions?: React.ReactNode,
  ) => (
    <div className="row head">
      <div>
        <h1>{title}</h1>
        <p className="muted">{subtitle}</p>
      </div>
      <div className="actions">{actions}</div>
    </div>
  );
  const resume = (a: Summary) => (
    <button
      className="primary"
      disabled={busy}
      onClick={() => safe(() => openAttempt(a.id))}
    >
      <Play size={16} />
      {t("Tiếp tục học", "Resume")}
    </button>
  );
  const sheet = (q: Sheet) => {
    const a = active.find((x) => x.quiz === q.id);
    return (
      <div key={q.id} className="panel row">
        <div>
          <h3>{q.title}</h3>
          <small>
            {q.count} {t("câu", "questions")} ·{" "}
            {q.published ? t("Sẵn sàng", "Ready") : t("Bản nháp", "Draft")}
          </small>
        </div>
        <div className="actions">
          {q.edit && (
            <button
              aria-label={t("Chỉnh sửa", "Edit")}
              onClick={() =>
                safe(async () =>
                  edit(await api<Draft>("quizzes/" + q.id + "/draft"), true),
                )
              }
            >
              <PenLine size={17} />
            </button>
          )}
          {q.owner && q.published && (
            <button
              aria-label={t("Chia sẻ", "Share")}
              onClick={() => share(q.id)}
            >
              <Share2 size={17} />
            </button>
          )}
          {q.copy && !q.owner && (
            <button
              onClick={() =>
                safe(async () => {
                  const dest = prompt(
                    t("Tên môn của bạn", "Your subject name"),
                  );
                  if (!dest) return;
                  const sub = lib.subjects.find(
                    (x) => x.name === dest && x.owner,
                  );
                  if (!sub) throw Error("MISSING");
                  await api("duplicates", { target: q.id, subject: sub.id });
                  go("home");
                })
              }
            >
              <Copy size={17} />
            </button>
          )}
          {a && resume(a)}
          {q.published && (
            <button
              className={a ? "secondary" : "primary"}
              onClick={() => setup(q)}
            >
              {t("Bắt đầu", "Start")}
            </button>
          )}
        </div>
      </div>
    );
  };
  let content: React.ReactNode = null;
  if (screen === "home" || screen === "shared") {
    const shared = screen === "shared",
      subs = lib.subjects.filter((s) => s.owner !== shared);
    content = (
      <>
        {heading(
          shared
            ? t("Được chia sẻ", "Shared with me")
            : t("Thư viện của tôi", "My library"),
          subs.length +
            " " +
            t("môn học", "subjects") +
            "    /    " +
            lib.quizzes.filter((q) => q.owner !== shared).length +
            " " +
            t("bài trắc nghiệm", "quizzes"),
          !shared && (
            <button className="primary" onClick={() => H(!add)}>
              <Plus size={17} />
              {t("Thêm môn học", "Add subject")}
            </button>
          ),
        )}
        {add && (
          <form
            className="panel actions mb-6"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              void safe(async () => {
                await api("subjects", { name: f.get("name") });
                await refresh();
                H(false);
              });
            }}
          >
            <div className="grow">
              <input
                autoFocus
                required
                name="name"
                placeholder={t("Tên môn học", "Subject name")}
              />
            </div>
            <button className="primary">
              {t("Tạo môn", "Create subject")}
            </button>
          </form>
        )}
        {!shared && (
          <div className="hero">
            <Mountain />
            <div>
              <b>
                {recent
                  ? t("ĐANG LUYỆN TẬP", "IN PROGRESS")
                  : t("GÓC HỌC TẬP", "STUDY SPACE")}
              </b>
              <h2>
                {recent
                  ? find(recent.quiz)?.title
                  : t("Hôm nay bạn muốn học gì?", "What will you learn today?")}
              </h2>
              {recent ? (
                <>
                  <progress value={recent.answered} max={recent.count} />{" "}
                  {recent.answered} / {recent.count}
                  <div>{resume(recent)}</div>
                </>
              ) : (
                <>
                  <p>
                    {t(
                      "Tạo đề của bạn hoặc nhập từ tài liệu có sẵn.",
                      "Create a quiz or import your learning materials.",
                    )}
                  </p>
                  <button
                    onClick={() => {
                      if (!subs.length) H(true);
                      else {
                        U(subs[0].id);
                        S("add");
                      }
                    }}
                  >
                    {subs.length
                      ? t("Thêm bài", "Add quiz")
                      : t("Tạo môn đầu tiên", "Create first subject")}
                    <ArrowRight size={17} />
                  </button>
                </>
              )}
            </div>
          </div>
        )}
        <h2 className="mb-5">{t("Môn học", "Subjects")}</h2>
        <div className="cards">
          {subs.map((s, i) => {
            const Icon = [ChartColumn, Brain, BookOpen][i % 3];
            return (
              <button
                key={s.id}
                className="panel card"
                onClick={() => {
                  U(s.id);
                  S("subject");
                }}
              >
                <span className={"badge b" + (i % 3)}>
                  <Icon size={25} />
                </span>
                <h3>{s.name}</h3>
                <small>
                  {lib.quizzes.filter((x) => x.subject === s.id).length}{" "}
                  {t("bài trắc nghiệm", "quizzes")}
                </small>
                <div className="row">
                  {t("Mở môn học", "Open subject")}
                  <ArrowRight size={19} />
                </div>
              </button>
            );
          })}
        </div>
        {!subs.length && (
          <p className="muted">{t("Chưa có môn học.", "No subjects yet.")}</p>
        )}
        {shared && (
          <div className="stack">
            {lib.quizzes
              .filter((q) => !q.owner && !subs.some((s) => s.id === q.subject))
              .map(sheet)}
          </div>
        )}
      </>
    );
  }
  if (screen === "subject")
    content = (
      <>
        {heading(
          current?.name || "",
          list.length + " " + t("bài trắc nghiệm", "quizzes"),
          current?.owner && (
            <>
              {list.some((q) => q.published) && (
                <button className="secondary" onClick={() => share(subject)}>
                  <Share2 size={16} />
                  {t("Chia sẻ môn", "Share subject")}
                </button>
              )}
              <button className="primary" onClick={() => S("add")}>
                <Plus size={17} />
                {t("Thêm bài", "Add quiz")}
              </button>
            </>
          ),
        )}
        <div className="stack">
          {list.map(sheet)}
          {!list.length && (
            <div className="panel muted">
              {t("Chưa có bài trắc nghiệm.", "No quizzes yet.")}
            </div>
          )}
        </div>
      </>
    );
  if (screen === "add") {
    const promptText = [
      prompts[0],
      ai && prompts[1],
      explain && prompts[2],
      explain && strict && "Chỉ dùng nguồn tài liệu tôi cung cấp.",
    ]
      .filter(Boolean)
      .join("\n\n");
    content = (
      <>
        {heading(
          t("Thêm bài trắc nghiệm", "Add quiz"),
          current?.name || "",
          <button
            className="secondary"
            onClick={() =>
              edit(
                { title: "", questions: [blank()], contexts: {}, images: {} },
                true,
              )
            }
          >
            {t("Soạn thủ công", "Write manually")}
          </button>,
        )}
        <div className="columns">
          <section className="panel stack">
            <h2>{t("Nhập từ Markdown", "Import Markdown")}</h2>
            <label className="drop">
              <CloudUpload size={44} />
              {t("Chọn tệp .md hoặc .zip", "Choose .md or .zip")}
              <input
                className="sr-only"
                type="file"
                accept=".zip,.md,.png,.jpg,.jpeg"
                multiple
                onChange={(e) => {
                  const files = Array.from(e.target.files || []);
                  e.target.value = "";
                  void safe(async () => edit(await loadQuiz(files)));
                }}
              />
              <span className="btn">
                {busy ? "…" : t("Chọn tệp", "Browse files")}
              </span>
            </label>
            <small>
              {t(
                "ZIP có thể chứa ảnh và lời giải riêng.",
                "ZIP may contain images and explanations.",
              )}
            </small>
            <button
              className="link"
              onClick={() =>
                safe(async () => {
                  const files = await api<string[]>("prompts");
                  const a = document.createElement("a");
                  a.href = URL.createObjectURL(new Blob([files[3]]));
                  a.download = "de-mau.md";
                  a.click();
                  URL.revokeObjectURL(a.href);
                })
              }
            >
              {t("Tải đề mẫu ↓", "Download sample ↓")}
            </button>
          </section>
          <section className="panel stack">
            <h2>{t("Tạo đề từ PDF hoặc ảnh", "Extract from PDF or images")}</h2>
            <p>
              {t(
                "Gửi prompt cùng tài liệu cho AI rồi nhập tệp kết quả.",
                "Send the prompt and documents to your AI tool, then import its output.",
              )}
            </p>
            {[
              [t("AI chọn đáp án còn thiếu", "Suggest missing answers"), ai, I],
              [t("Kèm lời giải và nguồn", "Include explanations"), explain, J],
              [
                t("Chỉ dùng nguồn đã gửi", "Use supplied sources only"),
                strict,
                K,
              ],
            ].map(([label, v, set], i) => (
              <label key={i} className="row">
                {String(label)}
                <input
                  type="checkbox"
                  checked={Boolean(v)}
                  onChange={(e) => (set as typeof I)(e.target.checked)}
                />
              </label>
            ))}
            <button
              className="primary"
              onClick={() =>
                safe(async () => P(await api<string[]>("prompts")))
              }
            >
              {t("Xem prompt tiếng Việt", "View Vietnamese prompt")}
            </button>
            {prompts.length > 0 && (
              <>
                <textarea
                  readOnly
                  value={promptText}
                  onFocus={(e) => e.target.select()}
                />
                <button
                  className="secondary"
                  onClick={() =>
                    safe(() => navigator.clipboard.writeText(promptText))
                  }
                >
                  {t("Sao chép prompt", "Copy prompt")}
                </button>
              </>
            )}
          </section>
        </div>
      </>
    );
  }
  if (screen === "edit" && draft) {
    const q = draft,
      flags = issues(q, q.images);
    const change = (patch: Partial<Quiz>) => {
      C(true);
      D({ ...q, ...patch });
    };
    const update = (i: number, patch: Partial<Question>) =>
      change({
        questions: q.questions.map((item, k) =>
          i === k ? { ...item, ...patch } : item,
        ),
      });
    function review(value: string, replace: (next: string) => void) {
      return Array.from(
        value.matchAll(/\{\{AI\|([^|{}]+)\|([^|{}]+)\}\}/g),
        (m) => {
          const resolve = (text: string) =>
            replace(
              value.slice(0, m.index) +
                text +
                value.slice(m.index + m[0].length),
            );
          return (
            <div className="warn stack" key={m.index}>
              <span>
                {m[1]} · <mark>{m[2]}</mark>
              </span>
              <div className="actions">
                <button className="secondary" onClick={() => resolve(m[2])}>
                  {t("Giữ chữ đề xuất", "Accept text")}
                </button>
                <button
                  onClick={() => resolve("[CẦN KIỂM TRA] (" + m[1] + ")")}
                >
                  {t("Từ chối", "Reject")}
                </button>
              </div>
            </div>
          );
        },
      );
    }
    async function save(publish: boolean, override?: Draft) {
      let id = q.id;
      try {
        const saved = await api<Sheet>(
          q.id
            ? "quizzes/" + q.id + "/draft"
            : "subjects/" + subject + "/quizzes",
          {
            ...q,
            override: override
              ? {
                  lockVersion: override.lockVersion,
                  baseRevision: override.baseRevision,
                }
              : undefined,
          },
          q.id ? "PATCH" : "POST",
        );
        id = saved.id;
        const versions = {
          lockVersion: saved.lockVersion,
          baseRevision: saved.baseRevision,
        };
        D({ ...q, id, ...versions });
        setRemote(undefined);
        if (publish)
          await api("quizzes/" + saved.id + "/publish", {
            ...versions,
          });
      } catch (e) {
        if (id && e instanceof Error && e.message === "CONFLICT") {
          setRemote(await api<Draft>("quizzes/" + id + "/draft"));
        }
        throw e;
      }
      C(false);
      await refresh();
      S(current?.owner ? "subject" : "shared");
    }
    content = (
      <>
        {heading(
          t("Xem trước đề", "Review quiz"),
          q.questions.length +
            " " +
            t("câu hỏi", "questions") +
            " · " +
            flags.length +
            " " +
            t("cần xác nhận", "pending"),
          <>
            <button
              className="secondary"
              disabled={busy || !!remote || !q.title}
              onClick={() => safe(() => save(false))}
            >
              {t("Lưu nháp", "Save draft")}
            </button>
            <button
              className="primary"
              disabled={
                busy ||
                !!remote ||
                !q.title ||
                !!flags.length ||
                !q.questions.length
              }
              onClick={() => safe(() => save(true))}
            >
              {t("Hoàn tất", "Publish")}
            </button>
          </>,
        )}
        {remote && (
          <section className="panel stack" role="alert">
            <h2>{t("Đề đã được người khác lưu", "Another edit was saved")}</h2>
            <p>
              {remote.owner
                ? t(
                    "Chỉ bạn có thể ghi đè bản nháp mới. Hãy so sánh trước khi lưu.",
                    "Only you can overwrite the latest draft. Compare both versions first.",
                  )
                : t(
                    "Chỉ chủ sở hữu có thể ghi đè. Hãy sao chép phần cần giữ trước khi tải lại.",
                    "Only the owner can overwrite. Copy your edits before reloading.",
                  )}
            </p>
            <div className="columns">
              {[q, remote].map((v, i) => (
                <label key={i}>
                  {i
                    ? t("Trên máy chủ", "Server")
                    : t("Bản của bạn", "Your changes")}{" "}
                  · {v.lockVersion}
                  <textarea
                    rows={10}
                    readOnly
                    value={JSON.stringify(
                      {
                        title: v.title,
                        contexts: v.contexts,
                        questions: v.questions,
                        images: v.images,
                      },
                      null,
                      2,
                    )}
                  />
                </label>
              ))}
            </div>
            <div className="actions">
              <button
                disabled={busy}
                onClick={() => {
                  if (
                    confirm(
                      t(
                        "Bỏ thay đổi cục bộ và tải bản mới?",
                        "Discard your changes and reload?",
                      ),
                    )
                  ) {
                    edit(remote, true);
                    Err("");
                    C(false);
                  }
                }}
              >
                {t("Tải bản mới", "Reload latest")}
              </button>
              {remote.owner && (
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() => {
                    if (
                      confirm(
                        t(
                          "Thay toàn bộ bản nháp trên máy chủ bằng bản của bạn?",
                          "Replace the entire server draft with your version?",
                        ),
                      )
                    )
                      void safe(() => save(false, remote));
                  }}
                >
                  {t("Ghi đè bản nháp", "Overwrite draft")}
                </button>
              )}
            </div>
          </section>
        )}
        <div className="stack">
          <input
            placeholder={t("Tên bài", "Quiz title")}
            value={q.title}
            onChange={(e) => change({ title: e.target.value })}
          />
          <div className="row">
            <b>
              {flags.length
                ? t("Cần xác nhận", "Review required")
                : t("Không có câu cần xác nhận", "Nothing to review")}
            </b>
            <button className="secondary" onClick={() => F(!full)}>
              {full ? t("Thu gọn", "Collapse") : t("Xem tất cả", "Expand all")}
              <ChevronDown size={16} />
            </button>
          </div>
          {Array.from(new Set(flags.flatMap((f) => f.flags)))
            .filter((x) => /^images\/[\w.-]+\.(png|jpe?g)$/i.test(x))
            .map((path) => (
              <label key={path}>
                {t("Bổ sung ảnh", "Attach missing image")} · {path}
                <input
                  type="file"
                  accept="image/png,image/jpeg"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file)
                      void safe(async () => {
                        const id = await uploadImage(file);
                        D((prev) =>
                          prev
                            ? {
                                ...prev,
                                images: { ...prev.images, [path]: id },
                              }
                            : prev,
                        );
                        C(true);
                      });
                  }}
                />
              </label>
            ))}
          {Object.entries(q.contexts).map(
            ([k, s]) =>
              (full ||
                flags.some((f) => q.questions[f.index].context === k)) && (
                <section className="panel stack" key={k}>
                  <h3>
                    {t("Ngữ cảnh", "Context")} {k}
                  </h3>
                  <Text value={s} images={q.images} />
                  {review(s, (text) =>
                    change({ contexts: { ...q.contexts, [k]: text } }),
                  )}
                  <textarea
                    value={s}
                    onChange={(e) =>
                      change({
                        contexts: { ...q.contexts, [k]: e.target.value },
                      })
                    }
                  />
                </section>
              ),
          )}
          {q.questions.map((v, i) => {
            const problem = flags.find((f) => f.index === i);
            if (!full && !problem) return null;
            const apply = (index: number, delta: number) => {
              const order = v.options.map((_, j) => j);
              if (delta === 0) order.splice(index, 1);
              else {
                const n = index + delta;
                if (n < 0 || n >= order.length) return;
                [order[index], order[n]] = [order[n], order[index]];
              }
              update(i, {
                options: order.map((j) => v.options[j]),
                correct: v.correct
                  .map((j) => order.indexOf(j))
                  .filter((j) => j >= 0),
                suggested: v.suggested
                  ?.map((j) => order.indexOf(j))
                  .filter((j) => j >= 0),
              });
            };
            return (
              <section key={v.id} className="panel stack">
                <div className="row">
                  <h3>
                    {t("Câu", "Question")} {i + 1}
                  </h3>
                  <button
                    onClick={() =>
                      change({ questions: q.questions.filter((x) => x !== v) })
                    }
                  >
                    {t("Xóa câu", "Delete question")}
                  </button>
                </div>
                {problem && (
                  <div className="warn">
                    {problem.flags
                      .map(
                        (x) =>
                          (
                            ({
                              key: t("Xác nhận đáp án", "Confirm key"),
                              review: t(
                                "Kiểm tra chữ AI điền",
                                "Review suggested text",
                              ),
                              content: t(
                                "Thiếu nội dung hoặc trùng phương án",
                                "Missing or duplicate content",
                              ),
                              context: t("Thiếu ngữ cảnh", "Missing context"),
                            }) as Record<string, string>
                          )[x] || x,
                      )
                      .join(" · ")}
                  </div>
                )}
                {v.context && <small>{v.context}</small>}
                {(v.stem.includes("![") || v.stem.includes("{{AI")) && (
                  <Text value={v.stem} images={q.images} />
                )}
                {review(v.stem, (stem) => update(i, { stem }))}
                <textarea
                  aria-label={t("Đề bài", "Question")}
                  placeholder={t("Đề bài", "Question")}
                  value={v.stem}
                  onChange={(e) => update(i, { stem: e.target.value })}
                />
                <label>
                  {t("Dữ liệu chung", "Shared context")}
                  <select
                    value={v.context || ""}
                    onChange={(e) =>
                      update(i, { context: e.target.value || undefined })
                    }
                  >
                    <option value="">—</option>
                    {Object.keys(q.contexts).map((k) => (
                      <option key={k}>{k}</option>
                    ))}
                  </select>
                </label>
                <b>
                  {t("Đánh dấu các đáp án đúng", "Mark all correct choices")}
                </b>
                {v.options.map((s, j) => (
                  <div className="stack" key={j}>
                    {(s.includes("![") || s.includes("{{AI")) && (
                      <Text value={s} images={q.images} />
                    )}
                    {review(s, (text) =>
                      update(i, {
                        options: v.options.map((x, k) => (k === j ? text : x)),
                      }),
                    )}
                    <div className="editline">
                      <input
                        aria-label={t("Đáp án đúng ", "Key ") + (j + 1)}
                        type="checkbox"
                        checked={v.correct.includes(j)}
                        onChange={() =>
                          update(i, {
                            correct: v.correct.includes(j)
                              ? v.correct.filter((k) => k !== j)
                              : [...v.correct, j],
                            suggested: [],
                          })
                        }
                      />
                      <input
                        aria-label={t("Phương án ", "Option ") + (j + 1)}
                        value={s}
                        onChange={(e) =>
                          update(i, {
                            options: v.options.map((x, k) =>
                              k === j ? e.target.value : x,
                            ),
                          })
                        }
                      />
                      <button onClick={() => apply(j, -1)}>↑</button>
                      <button onClick={() => apply(j, 1)}>↓</button>
                      <button onClick={() => apply(j, 0)}>×</button>
                    </div>
                  </div>
                ))}
                {!!v.suggested?.length && (
                  <button
                    className="secondary"
                    onClick={() =>
                      update(i, { correct: v.suggested, suggested: [] })
                    }
                  >
                    {t("Dùng đáp án AI đề xuất", "Accept AI suggestions")}{" "}
                    {v.suggested.map((j) => j + 1).join(", ")}
                  </button>
                )}
                <div className="actions">
                  <button
                    className="link"
                    onClick={() => update(i, { options: [...v.options, ""] })}
                  >
                    + {t("Phương án", "Choice")}
                  </button>
                  <label className="btn">
                    {t("Chèn ảnh", "Insert image")}
                    <input
                      type="file"
                      className="sr-only"
                      accept=".png,.jpg,.jpeg"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file)
                          void safe(async () => {
                            const filekey =
                              "images/" +
                              crypto.randomUUID() +
                              "." +
                              (file.type === "image/png" ? "png" : "jpg");
                            const image = await uploadImage(file);
                            change({
                              images: { ...q.images, [filekey]: image },
                              questions: q.questions.map((item, k) =>
                                i === k
                                  ? {
                                      ...item,
                                      stem:
                                        item.stem +
                                        "\n![image](" +
                                        filekey +
                                        ")",
                                    }
                                  : item,
                              ),
                            });
                          });
                      }}
                    />
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={v.locked}
                      onChange={(e) => update(i, { locked: e.target.checked })}
                    />{" "}
                    {t("Giữ thứ tự đáp án", "Lock choice order")}
                  </label>
                </div>
                <textarea
                  placeholder={t(
                    "Lời giải và nguồn (tùy chọn)",
                    "Explanation and sources (optional)",
                  )}
                  value={v.explanation || ""}
                  onChange={(e) => update(i, { explanation: e.target.value })}
                />
              </section>
            );
          })}
          <div className="actions">
            <button
              className="secondary"
              onClick={() => {
                F(true);
                change({ questions: [...q.questions, blank()] });
              }}
            >
              + {t("Thêm câu hỏi", "Add question")}
            </button>
            <button
              className="secondary"
              onClick={() => {
                F(true);
                change({
                  contexts: {
                    ...q.contexts,
                    ["C" +
                    (1 +
                      Math.max(
                        0,
                        ...Object.keys(q.contexts).map((k) =>
                          Number(k.slice(1)),
                        ),
                      ))]: "",
                  },
                });
              }}
            >
              + {t("Ngữ cảnh", "Shared context")}
            </button>
          </div>
        </div>
      </>
    );
  }
  if (screen === "setup" && quiz) {
    const count = retry?.wrong.length || quiz.count;
    content = (
      <>
        {heading(t("Bắt đầu làm bài", "Start a quiz"), quiz.title)}
        <form
          className="columns"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            void safe(async () => {
              const a = await api<Attempt>("attempts", {
                quizId: quiz.id,
                mode: exam ? "exam" : "practice",
                minutes: exam && timed ? Number(f.get("minutes")) : undefined,
                count: f.get("count") ? Number(f.get("count")) : undefined,
                shuffleQuestions: f.has("sq"),
                shuffleOptions: f.has("so"),
                filter: f.get("filter"),
                sourceAttemptId: retry?.id,
              });
              if (a.existing) {
                if (
                  confirm(
                    t("Tiếp tục bài đang làm?", "Resume the active attempt?"),
                  )
                )
                  await openAttempt(a.id);
                else if (
                  confirm(t("Bỏ lượt cũ?", "Discard previous attempt?"))
                ) {
                  await api("attempts/" + a.id + "/abandon", {
                    version: a.version,
                    confirm: true,
                  });
                  await refresh();
                }
                return;
              }
              play(a);
            });
          }}
        >
          <div className="panel stack">
            <h3>{t("Chế độ", "Mode")}</h3>
            <div className="grid grid-cols-2 gap-3">
              {[t("Luyện tập", "Practice"), t("Thi thử", "Mock Exam")].map(
                (s, i) => (
                  <button
                    type="button"
                    key={i}
                    className={exam === !!i ? "chosen" : "secondary"}
                    onClick={() => M(!!i)}
                  >
                    {s}
                  </button>
                ),
              )}
            </div>
            {exam && (
              <label className="row">
                {t("Giới hạn thời gian", "Time limit")}
                <input
                  type="checkbox"
                  checked={timed}
                  onChange={(e) => T(e.target.checked)}
                />
                {timed && (
                  <input
                    name="minutes"
                    type="number"
                    required
                    min="1"
                    max="1440"
                    defaultValue="30"
                  />
                )}
              </label>
            )}
            {!retry && (
              <>
                <label>
                  {t("Số câu hỏi", "Question count")}
                  <input
                    type="number"
                    name="count"
                    min={1}
                    max={count}
                    placeholder={t("Tất cả", "All")}
                  />
                </label>
                <select name="filter" aria-label={t("Lọc câu hỏi", "Filter")}>
                  <option value="all">
                    {t("Tất cả câu hỏi", "All questions")}
                  </option>
                  <option value="wrong">
                    {t("Từng trả lời sai", "Ever wrong")}
                  </option>
                  <option value="new">{t("Chưa từng làm", "Unseen")}</option>
                </select>
              </>
            )}
            <label className="row">
              {t("Đảo thứ tự câu hỏi", "Shuffle questions")}
              <input type="checkbox" name="sq" />
            </label>
            <label className="row">
              {t("Đảo thứ tự đáp án", "Shuffle choices")}
              <input type="checkbox" name="so" />
            </label>
          </div>
          <div className="panel stack">
            <h2>{quiz.title}</h2>
            <p>
              {count} {t("câu", "questions")}
            </p>
            <p className="muted">
              {exam
                ? t(
                    "Xem đáp án sau khi nộp. Đồng hồ vẫn chạy nếu bạn rời trang.",
                    "Feedback after submission. Timed exams continue while away.",
                  )
                : t(
                    "Kiểm tra từng câu và tạm dừng bất cứ lúc nào.",
                    "Check individual answers and pause anytime.",
                  )}
            </p>
            <button className="primary" disabled={busy}>
              {exam
                ? t("Bắt đầu thi", "Start exam")
                : t("Bắt đầu học", "Start practice")}
              <ArrowRight size={16} />
            </button>
          </div>
        </form>
      </>
    );
  }
  if (attempt && ["score", "play"].includes(screen)) {
    const a = attempt,
      n = a.questions.length,
      i = a.position,
      answered = a.answers.filter((s) => s.length).length,
      practice = a.mode === "practice",
      root = "attempts/" + a.id;
    const remaining = Math.max(
      0,
      Math.ceil((Date.parse(a.deadline || "") - now) / 1000),
    );
    const send = (suffix: string, payload: object = {}) =>
      safe(async () => {
        const next = await api<Attempt>(
          root + suffix,
          { version: a.version, ...payload },
          suffix ? "POST" : "PATCH",
        );
        play(next);
        if (!next.active) await refresh();
      });
    function render(j: number) {
      const v = a.questions[j],
        checked = !!v.correct,
        selected = a.answers[j],
        right = v.correct || [],
        good =
          right.length === selected.length &&
          right.every((x) => selected.includes(x));
      return (
        <section key={v.id} className="panel stack">
          <div className="row">
            <b>
              {t("Câu", "Question")} {j + 1} / {n}
            </b>
            <small>
              {v.multiple
                ? t("Chọn nhiều", "Choose all that apply")
                : t("Chọn một", "Choose one")}
            </small>
          </div>
          {v.context && (
            <details open>
              <summary>
                {t("Dữ liệu chung", "Shared context")} · {v.context}
              </summary>
              <Text value={a.contexts[v.context]} images={a.images} />
            </details>
          )}
          <div className="stem">
            <Text value={v.stem} images={a.images} />
          </div>
          {v.options.map((s, k) => (
            <div
              className={
                "choice " +
                (checked && right.includes(k)
                  ? "right"
                  : selected.includes(k)
                    ? checked
                      ? "wrong"
                      : "chosen"
                    : "")
              }
              key={k}
            >
              <button
                disabled={checked || busy}
                aria-pressed={selected.includes(k)}
                onClick={() =>
                  send("", {
                    selectedKeys: selected.includes(k)
                      ? selected.filter((x) => x !== k)
                      : v.multiple
                        ? [...selected, k]
                        : [k],
                  })
                }
              >
                <b>{String.fromCharCode(65 + k)}</b>
                <span>{selected.includes(k) ? "✓" : ""}</span>
              </button>
              <div
                role={checked ? undefined : "button"}
                tabIndex={checked ? -1 : 0}
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.currentTarget.click();
                }}
                onClick={(e) => {
                  if (
                    !checked &&
                    !busy &&
                    (e.target as HTMLElement).closest("a") === null
                  )
                    (
                      e.currentTarget
                        .previousElementSibling as HTMLButtonElement
                    ).click();
                }}
              >
                <Text value={s} images={a.images} />
              </div>
            </div>
          ))}
          {checked && (
            <div className={good ? "right notice" : "warn"}>
              <b>
                {!selected.length
                  ? t("Bỏ trống", "Skipped")
                  : good
                    ? t("Chính xác!", "Correct!")
                    : t("Chưa đúng", "Incorrect")}{" "}
                · {t("Đáp án", "Answer")}{" "}
                {right.map((k) => String.fromCharCode(65 + k)).join(", ")}
              </b>
              {v.explanation && (
                <details open>
                  <summary>{t("Giải thích", "Explanation")}</summary>
                  <p>{v.explanation}</p>
                </details>
              )}
            </div>
          )}
          {a.active && (
            <div className="row">
              <button
                disabled={busy || !j}
                onClick={() => send("", { position: j - 1 })}
              >
                ← {t("Câu trước", "Previous")}
              </button>
              {practice && !checked && (
                <button
                  className="primary"
                  disabled={!selected.length || busy}
                  onClick={() => send("/check")}
                >
                  <Check size={17} />
                  {t("Kiểm tra", "Check")}
                </button>
              )}
              {j < n - 1 && (
                <button
                  className="secondary"
                  disabled={busy}
                  onClick={() => send("", { position: j + 1 })}
                >
                  {t("Câu tiếp", "Next")}
                  <ArrowRight size={16} />
                </button>
              )}
            </div>
          )}
        </section>
      );
    }
    const item = find(a.quiz);
    content = a.active ? (
      <>
        {heading(
          a.title,
          practice ? t("Luyện tập", "Practice") : t("Thi thử", "Mock Exam"),
          practice ? (
            <button
              className="secondary"
              disabled={busy}
              onClick={() =>
                safe(async () => {
                  const result = await api<Attempt>(root + "/pause", {
                    version: a.version,
                  });
                  A(result);
                  await refresh();
                  S("home");
                })
              }
            >
              <Pause size={16} />
              {t("Tạm dừng", "Pause")}
            </button>
          ) : a.deadline ? (
            <b className="actions warn">
              <Timer />
              {Math.floor(remaining / 60)}:
              {String(remaining % 60).padStart(2, "0")}
            </b>
          ) : null,
        )}
        <div className="player">
          {render(i)}
          <aside className="panel stack">
            <div className="row">
              <h3>{t("Tiến độ", "Progress")}</h3>
              {answered}/{n}
            </div>
            <progress max={n} value={answered} />
            <div className="numbers">
              {a.questions.map((_, j) => (
                <button
                  disabled={busy}
                  className={
                    j === i ? "primary" : a.answers[j].length ? "right" : ""
                  }
                  key={j}
                  onClick={() => send("", { position: j })}
                >
                  {j + 1}
                </button>
              ))}
            </div>
            <small>
              {busy
                ? t("Đang lưu…", "Saving…")
                : error
                  ? t("Kiểm tra lại", "Check again")
                  : t("✓ Đã lưu", "✓ Saved")}
            </small>
            <button
              disabled={busy}
              className="secondary"
              onClick={() => {
                if (
                  answered === n ||
                  confirm(
                    n -
                      answered +
                      t(" câu trống. Nộp bài?", " unanswered. Submit?"),
                  )
                )
                  void send("/submit", { confirm: true });
              }}
            >
              {t("Nộp bài", "Submit")}
            </button>
          </aside>
        </div>
      </>
    ) : (
      <>
        {heading(
          t("Kết quả", "Results"),
          a.title,
          item && (
            <>
              {a.wrong.length > 0 && (
                <button className="primary" onClick={() => setup(item, a)}>
                  {t(
                    "Làm lại " + a.wrong.length + " câu sai",
                    "Retry " + a.wrong.length + " mistakes",
                  )}
                </button>
              )}
              <button className="secondary" onClick={() => setup(item)}>
                {t("Làm lại toàn bài", "Retry all")}
              </button>
            </>
          ),
        )}
        <div className="stack">
          <div className="panel row">
            <h1 className="link">{Math.round((a.score / n) * 100)}%</h1>
            <b>
              {a.score}/{n} {t("đúng", "correct")}
            </b>
            <b>
              {a.wrong.length} {t("sai", "wrong")}
            </b>
            <b>
              {a.blank} {t("bỏ trống", "skipped")}
            </b>
          </div>
          {a.questions.map((_, j) => render(j))}
        </div>
      </>
    );
  }
  if (screen === "results" || screen === "profile")
    content = (
      <>
        {heading(
          screen === "profile"
            ? t("Hồ sơ", "Profile")
            : t("Kết quả", "Results"),
          session.user.email,
        )}
        <div className="stack">
          {screen === "profile" && (
            <form
              className="panel stack"
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                void safe(async () => {
                  await api("me", { name: f.get("name") }, "PATCH");
                  location.reload();
                });
              }}
            >
              <input name="name" required defaultValue={session.user.name} />
              <div className="actions">
                <button className="primary">{t("Lưu", "Save")}</button>
                <button type="button" onClick={language}>
                  {en ? "Tiếng Việt" : "English"}
                </button>
                {google && (
                  <button
                    type="button"
                    onClick={() =>
                      confirm(
                        t(
                          "Liên kết tài khoản Google với hồ sơ này?",
                          "Link your Google account to this profile?",
                        ),
                      ) &&
                      auth.linkSocial({
                        provider: "google",
                        callbackURL: location.origin,
                      })
                    }
                  >
                    {t("Liên kết Google", "Link Google")}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    safe(async () => {
                      await auth.signOut();
                      location.replace("/");
                    })
                  }
                >
                  {t("Đăng xuất", "Sign out")}
                </button>
              </div>
            </form>
          )}
          {lib.attempts.length === 0 && (
            <p>{t("Chưa có lượt làm bài.", "No attempts yet.")}</p>
          )}
          {lib.attempts.map((a) => (
            <div className="panel row" key={a.id}>
              <div>
                <h3>{find(a.quiz)?.title}</h3>
                <small>
                  {a.mode === "practice"
                    ? t("Luyện tập", "Practice")
                    : t("Thi thử", "Mock Exam")}{" "}
                  ·{" "}
                  {a.scope === "retry"
                    ? t("Câu sai", "Retry")
                    : a.scope === "full"
                      ? t("Toàn bài", "Full")
                      : t("Tùy chỉnh", "Custom")}
                </small>
              </div>
              {a.active ? (
                resume(a)
              ) : (
                <button
                  className="secondary"
                  onClick={() => safe(() => openAttempt(a.id))}
                >
                  {a.score}/{a.count} →
                </button>
              )}
            </div>
          ))}
        </div>
      </>
    );
  if (screen === "share")
    content = (
      <>
        {heading(
          t("Chia sẻ", "Share"),
          find(target)?.title || current?.name || "",
        )}
        <div className="columns">
          <form
            className="panel stack"
            onSubmit={(e) => {
              e.preventDefault();
              const b = Object.fromEntries(new FormData(e.currentTarget));
              void safe(async () => {
                const r = await api<{ token: string | null }>("grants", {
                  ...b,
                  target,
                });
                if (r.token) {
                  const url = location.origin + "/#share=" + r.token;
                  W(url);
                  Z(await QRCode.toDataURL(url));
                }
                V(await api<Grant[]>("grants"));
              });
            }}
          >
            <label>
              {t(
                "Tên tài khoản hoặc email đã xác minh",
                "Username or verified email",
              )}
              <input
                name="email"
                placeholder={t(
                  "Để trống để tạo liên kết",
                  "Leave blank for a link",
                )}
              />
            </label>
            <select name="right">
              <option value="take">{t("Làm bài", "Take")}</option>
              <option value="copy">{t("Sao chép", "Duplicate")}</option>
              <option value="edit">
                {t("Sửa bản chính", "Edit original")}
              </option>
            </select>
            <button className="primary">
              {t("Cấp quyền", "Grant access")}
            </button>
            {link && (
              <>
                <input
                  value={link}
                  readOnly
                  onFocus={(e) => e.target.select()}
                />
                <button
                  type="button"
                  onClick={() => navigator.clipboard.writeText(link)}
                >
                  {t("Sao chép liên kết", "Copy link")}
                </button>
                <img alt="QR" src={qr} />
              </>
            )}
          </form>
          <section className="panel stack">
            <h2>{t("Quyền truy cập", "Access")}</h2>
            {grants
              .filter((g) => g.target === target)
              .map((g) => (
                <div key={g._id} className="row">
                  <p>
                    {g.email || t("Liên kết", "Link")}
                    <select
                      aria-label={t("Đổi quyền", "Change access")}
                      value={g.right}
                      disabled={busy}
                      onChange={(e) => {
                        const right = e.target.value;
                        void safe(async () => {
                          await api("grants/" + g._id, { right }, "PATCH");
                          V(await api<Grant[]>("grants"));
                        });
                      }}
                    >
                      <option value="take">{t("Làm bài", "Take")}</option>
                      <option value="copy">{t("Sao chép", "Duplicate")}</option>
                      <option value="edit">
                        {t("Sửa bản chính", "Edit original")}
                      </option>
                    </select>
                  </p>
                  <button
                    onClick={() =>
                      safe(async () => {
                        await api("grants/" + g._id, undefined, "DELETE");
                        share(target);
                        V(await api<Grant[]>("grants"));
                      })
                    }
                  >
                    {t("Thu hồi", "Revoke")}
                  </button>
                </div>
              ))}
          </section>
        </div>
      </>
    );
  return (
    <>
      <Nav
        en={en}
        language={language}
        active={screen}
        change={go}
        name={session.user.name}
      />
      <main>
        {!["home", "shared", "results"].includes(screen) && (
          <button className="back" onClick={() => go("home")}>
            <ArrowLeft size={16} />
            {t("Thư viện", "Library")}
          </button>
        )}
        {warn}
        {content}
      </main>
    </>
  );
}
