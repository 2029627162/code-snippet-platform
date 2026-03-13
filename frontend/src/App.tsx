import { useDeferredValue, useEffect, useRef, useState } from "react";
import "./style.css";

type PageKey =
  | "login"
  | "explore"
  | "exploreDetail"
  | "community"
  | "admin"
  | "dashboard"
  | "snippets"
  | "profile";
type AuthMode = "login" | "register";

const STORAGE_LAST_SEEN_ANNOUNCEMENT = "codesnippet-last-seen-announcement";

type UserProfile = {
  id: number;
  email: string;
  displayName: string;
  role: string;
  organization: string;
  location: string;
  bio: string;
  createdAt: string;
};

type AuthPayload = {
  token: string;
  user: UserProfile;
};

type SystemModule = {
  name: string;
  status: string;
  description: string;
};

type SystemOverview = {
  projectName: string;
  phase: string;
  designLanguage: string;
  modules: SystemModule[];
};

type DashboardSummary = {
  totalSnippets: number;
  publicSnippets: number;
  draftSnippets: number;
  recentActivities: {
    title: string;
    language: string;
    visibility: string;
    updatedAt: string;
  }[];
};

type Snippet = {
  id: number;
  title: string;
  language: string;
  techCategory: string;
  visibility: string;
  difficulty: string;
  description: string;
  excerpt: string;
  usageScenario: string;
  contentMarkdown: string;
  codeContent: string;
  coverImageUrl: string | null;
  tags: string[];
  authorDisplayName: string;
  starCount: number;
  viewCount: number;
  favoriteCount: number;
  starred: boolean;
  favorited: boolean;
  createdAt: string;
  updatedAt: string;
};

type FacetItem = {
  label: string;
  count: number;
};

type ExploreMeta = {
  categories: FacetItem[];
  languages: FacetItem[];
  popularTags: FacetItem[];
  hotKeywords: FacetItem[];
};

type ExploreSnippetPage = {
  content: Snippet[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
};

type SearchHistoryItem = {
  keyword: string;
  searchedAt: string;
};

type CommunityComment = {
  id: number;
  snippetId: number;
  parentCommentId: number | null;
  authorDisplayName: string;
  authorRole: string;
  content: string;
  createdAt: string;
  ownedByCurrentUser: boolean;
};

type Announcement = {
  id: number;
  title: string;
  content: string;
  level: string;
  authorDisplayName: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  revokedAt: string | null;
};

type AdminOverview = {
  totalUsers: number;
  totalPublicSnippets: number;
  totalReports: number;
  pendingReports: number;
  resolvedReports: number;
  rejectedReports: number;
  totalComments: number;
  totalFavorites: number;
  totalStars: number;
  activeAnnouncements: number;
};

type CommunityReport = {
  id: number;
  snippetId: number;
  snippetTitle: string;
  snippetLanguage: string;
  snippetTechCategory: string;
  snippetVisibility: string;
  snippetExcerpt: string;
  snippetAuthorDisplayName: string;
  reporterDisplayName: string;
  reporterEmail: string;
  reason: string;
  status: string;
  reviewNote: string;
  reviewerDisplayName: string;
  createdAt: string;
  reviewedAt: string | null;
};

type AuthorLeaderboardItem = {
  displayName: string;
  publicSnippetCount: number;
  totalStars: number;
};

type CommunityLeaderboard = {
  topSnippets: Snippet[];
  topAuthors: AuthorLeaderboardItem[];
};

type CommunityFeedComment = {
  commentId: number;
  snippetId: number;
  parentCommentId: number | null;
  snippetTitle: string;
  snippetLanguage: string;
  snippetAuthorDisplayName: string;
  commenterDisplayName: string;
  commenterRole: string;
  content: string;
  createdAt: string;
};

type CommunityFeed = {
  recentComments: CommunityFeedComment[];
  activeDiscussions: Snippet[];
};

type SnippetVersion = {
  id: number;
  versionNumber: number;
  title: string;
  language: string;
  techCategory: string;
  visibility: string;
  difficulty: string;
  description: string;
  excerpt: string;
  usageScenario: string;
  contentMarkdown: string;
  codeContent: string;
  coverImageUrl: string | null;
  tags: string[];
  createdAt: string;
};

type SnippetForm = {
  title: string;
  language: string;
  techCategory: string;
  visibility: string;
  difficulty: string;
  description: string;
  excerpt: string;
  usageScenario: string;
  contentMarkdown: string;
  coverImageUrl: string;
  tags: string;
  codeContent: string;
};

const API_BASE = "http://127.0.0.1:8080/api/v1";
const STORAGE_TOKEN = "code-snippet-token";
const STORAGE_USER = "code-snippet-user";

const emptySnippetForm: SnippetForm = {
  title: "",
  language: "Java",
  techCategory: "Backend",
  visibility: "DRAFT",
  difficulty: "INTERMEDIATE",
  description: "",
  excerpt: "",
  usageScenario: "",
  contentMarkdown: "",
  coverImageUrl: "",
  tags: "",
  codeContent: "",
};

const pages: { key: PageKey; label: string; hint: string }[] = [
  { key: "login", label: "首页", hint: "登录 / 介绍" },
  { key: "explore", label: "发现", hint: "公共内容流" },
  { key: "community", label: "社区", hint: "评论 / 排行" },
  { key: "admin", label: "管理", hint: "统计 / 公告" },
  { key: "dashboard", label: "工作台", hint: "个人总览" },
  { key: "snippets", label: "片段", hint: "列表 / 编辑" },
  { key: "profile", label: "我的", hint: "个人中心" },
];

function toForm(snippet: Snippet): SnippetForm {
  return {
    title: snippet.title,
    language: snippet.language,
    techCategory: snippet.techCategory,
    visibility: snippet.visibility,
    difficulty: snippet.difficulty,
    description: snippet.description,
    excerpt: snippet.excerpt,
    usageScenario: snippet.usageScenario,
    contentMarkdown: snippet.contentMarkdown,
    coverImageUrl: snippet.coverImageUrl ?? "",
    tags: snippet.tags.join(","),
    codeContent: snippet.codeContent,
  };
}

function splitRichContent(content: string) {
  return content
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);
}

function normalizeLanguage(language: string) {
  return language.trim().toLowerCase();
}

function normalizeHighlightLanguage(language: string) {
  switch (normalizeLanguage(language)) {
    case "ts":
    case "typescript":
      return "ts";
    case "js":
    case "javascript":
    case "jsx":
      return "js";
    case "yml":
    case "yaml":
      return "yaml";
    case "py":
    case "python":
      return "python";
    default:
      return normalizeLanguage(language);
  }
}

let detailCodeHighlighterPromise: Promise<{
  codeToHtml: (
    code: string,
    options: { lang: string; theme: string },
  ) => string;
}> | null = null;

async function getDetailCodeHighlighter() {
  if (!detailCodeHighlighterPromise) {
    detailCodeHighlighterPromise = Promise.all([
      import("shiki/core"),
      import("shiki/engine/javascript"),
      import("@shikijs/themes/dark-plus"),
      import("@shikijs/langs/yaml"),
      import("@shikijs/langs/java"),
      import("@shikijs/langs/typescript"),
      import("@shikijs/langs/javascript"),
      import("@shikijs/langs/css"),
      import("@shikijs/langs/sql"),
      import("@shikijs/langs/python"),
      import("@shikijs/langs/json"),
    ]).then(
      ([
        { createHighlighterCore },
        { createJavaScriptRegexEngine },
        { default: darkPlus },
        { default: yaml },
        { default: java },
        { default: typescript },
        { default: javascript },
        { default: css },
        { default: sql },
        { default: python },
        { default: json },
      ]) =>
        createHighlighterCore({
          engine: createJavaScriptRegexEngine(),
          themes: [darkPlus],
          langs: [yaml, java, typescript, javascript, css, sql, python, json],
        }),
    );
  }

  return detailCodeHighlighterPromise;
}

async function formatCodeByLanguage(code: string, language: string) {
  const source = code.trim();

  if (!source) {
    return { code: "", formatted: false };
  }

  try {
    switch (normalizeLanguage(language)) {
      case "java": {
        const [{ default: prettier }, { default: prettierPluginJava }] =
          await Promise.all([
            import("prettier/standalone"),
            import("prettier-plugin-java"),
          ]);

        return {
          code: (
            await prettier.format(source, {
              parser: "java",
              plugins: [prettierPluginJava],
              printWidth: 100,
              tabWidth: 2,
            })
          ).trimEnd(),
          formatted: true,
        };
      }
      case "typescript":
      case "ts": {
        const [
          { default: prettier },
          { default: prettierPluginEstree },
          { default: prettierPluginTypeScript },
        ] = await Promise.all([
          import("prettier/standalone"),
          import("prettier/plugins/estree"),
          import("prettier/plugins/typescript"),
        ]);

        return {
          code: (
            await prettier.format(source, {
              parser: "typescript",
              plugins: [prettierPluginTypeScript, prettierPluginEstree],
              printWidth: 100,
              tabWidth: 2,
            })
          ).trimEnd(),
          formatted: true,
        };
      }
      case "css": {
        const [{ default: prettier }, { default: prettierPluginPostcss }] =
          await Promise.all([
            import("prettier/standalone"),
            import("prettier/plugins/postcss"),
          ]);

        return {
          code: (
            await prettier.format(source, {
              parser: "css",
              plugins: [prettierPluginPostcss],
              printWidth: 100,
              tabWidth: 2,
            })
          ).trimEnd(),
          formatted: true,
        };
      }
      case "sql": {
        const { format } = await import("sql-formatter");

        return {
          code: format(source, {
            language: "sql",
            tabWidth: 2,
          }).trimEnd(),
          formatted: true,
        };
      }
      case "yaml":
      case "yml": {
        const YAML = await import("yaml");

        return {
          code: YAML.stringify(YAML.parse(source), {
            indent: 2,
          }).trimEnd(),
          formatted: true,
        };
      }
      case "javascript":
      case "js":
      case "jsx": {
        const [{ default: prettier }, { default: prettierPluginEstree }] =
          await Promise.all([
            import("prettier/standalone"),
            import("prettier/plugins/estree"),
          ]);

        return {
          code: (
            await prettier.format(source, {
              parser: "babel",
              plugins: [prettierPluginEstree],
              printWidth: 100,
              tabWidth: 2,
            })
          ).trimEnd(),
          formatted: true,
        };
      }
      default:
        return { code, formatted: false };
    }
  } catch {
    return { code, formatted: false };
  }
}

async function highlightCodeByLanguage(code: string, language: string) {
  const source = code.trim();

  if (!source) {
    return "";
  }

  try {
    const highlighter = await getDetailCodeHighlighter();

    return highlighter.codeToHtml(source, {
      lang: normalizeHighlightLanguage(language),
      theme: "dark-plus",
    });
  } catch {
    return "";
  }
}

function replaceSnippetInList(items: Snippet[], updated: Snippet) {
  return items.map((item) => (item.id === updated.id ? updated : item));
}

function moduleStatusLabel(status: string) {
  switch (status) {
    case "complete":
      return "已完成";
    case "in_progress":
      return "进行中";
    default:
      return "待开始";
  }
}

function visibilityLabel(value: string) {
  switch (value) {
    case "PUBLIC":
      return "公开";
    case "DRAFT":
      return "草稿";
    case "PRIVATE":
      return "草稿";
    default:
      return value;
  }
}

function difficultyLabel(value: string) {
  switch (value) {
    case "BEGINNER":
      return "入门";
    case "INTERMEDIATE":
      return "中级";
    case "ADVANCED":
      return "高级";
    default:
      return value;
  }
}

function reportStatusLabel(value: string) {
  switch (value) {
    case "PENDING":
      return "待审核";
    case "RESOLVED":
      return "已通过";
    case "REJECTED":
      return "已驳回";
    default:
      return value;
  }
}

function roleLabel(value: string) {
  switch (value) {
    case "ADMIN":
      return "管理员";
    case "CONTRIBUTOR":
      return "贡献者";
    case "USER":
      return "普通用户";
    default:
      return value;
  }
}

type UiIconName =
  | "heart"
  | "bookmark"
  | "message"
  | "reply"
  | "bell"
  | "refresh"
  | "send"
  | "flag"
  | "chevronLeft"
  | "chevronRight";

function UiIcon({
  name,
  className = "inline-icon",
}: {
  name: UiIconName;
  className?: string;
}) {
  switch (name) {
    case "heart":
      return (
        <svg
          aria-hidden="true"
          className={className}
          fill="none"
          viewBox="0 0 24 24"
        >
          <path
            d="M12 20.5 4.9 13.8a4.5 4.5 0 0 1 6.4-6.3L12 8.2l.7-.7a4.5 4.5 0 0 1 6.4 6.3L12 20.5Z"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.9"
          />
        </svg>
      );
    case "bookmark":
      return (
        <svg
          aria-hidden="true"
          className={className}
          fill="none"
          viewBox="0 0 24 24"
        >
          <path
            d="M7 4.5h10a1 1 0 0 1 1 1V20l-6-3-6 3V5.5a1 1 0 0 1 1-1Z"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.9"
          />
        </svg>
      );
    case "message":
      return (
        <svg
          aria-hidden="true"
          className={className}
          fill="none"
          viewBox="0 0 24 24"
        >
          <path
            d="M6 18.5h9l3.5 2v-2.8a4 4 0 0 0 1.5-3.2V8.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v6a4 4 0 0 0 4 4Z"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.9"
          />
        </svg>
      );
    case "reply":
      return (
        <svg
          aria-hidden="true"
          className={className}
          fill="none"
          viewBox="0 0 24 24"
        >
          <path
            d="m9 8-5 4 5 4"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.9"
          />
          <path
            d="M20 18c0-4.4-3.1-7-8-7H4"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.9"
          />
        </svg>
      );
    case "bell":
      return (
        <svg
          aria-hidden="true"
          className={className}
          fill="none"
          viewBox="0 0 24 24"
        >
          <path
            d="M9 18h6"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.9"
          />
          <path
            d="M10 20a2 2 0 0 0 4 0"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.9"
          />
          <path
            d="M5 17h14l-1.7-2.4a4 4 0 0 1-.8-2.3V10a4.5 4.5 0 1 0-9 0v2.3a4 4 0 0 1-.8 2.3L5 17Z"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.9"
          />
        </svg>
      );
    case "refresh":
      return (
        <svg
          aria-hidden="true"
          className={className}
          fill="none"
          viewBox="0 0 24 24"
        >
          <path
            d="M20 6v5h-5"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.9"
          />
          <path
            d="M20 11a8 8 0 1 0 2 5.3"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.9"
          />
        </svg>
      );
    case "send":
      return (
        <svg
          aria-hidden="true"
          className={className}
          fill="none"
          viewBox="0 0 24 24"
        >
          <path
            d="M21 3 10 14"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.9"
          />
          <path
            d="m21 3-7 18-4-7-7-4 18-7Z"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.9"
          />
        </svg>
      );
    case "flag":
      return (
        <svg
          aria-hidden="true"
          className={className}
          fill="none"
          viewBox="0 0 24 24"
        >
          <path
            d="M5 20V4"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.9"
          />
          <path
            d="M5 5h10l-1.5 3L15 11H5"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.9"
          />
        </svg>
      );
    case "chevronLeft":
      return (
        <svg
          aria-hidden="true"
          className={className}
          fill="none"
          viewBox="0 0 24 24"
        >
          <path
            d="m15 18-6-6 6-6"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.9"
          />
        </svg>
      );
    case "chevronRight":
      return (
        <svg
          aria-hidden="true"
          className={className}
          fill="none"
          viewBox="0 0 24 24"
        >
          <path
            d="m9 18 6-6-6-6"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.9"
          />
        </svg>
      );
    default:
      return null;
  }
}

function App() {
  const [activePage, setActivePage] = useState<PageKey>("login");
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("user@codesnippet.dev");
  const [password, setPassword] = useState("123456");
  const [displayName, setDisplayName] = useState("Demo User");
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(STORAGE_TOKEN),
  );
  const [user, setUser] = useState<UserProfile | null>(() => {
    const raw = localStorage.getItem(STORAGE_USER);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  });
  const [profileName, setProfileName] = useState("");
  const [profileOrganization, setProfileOrganization] = useState("");
  const [profileLocation, setProfileLocation] = useState("");
  const [profileBio, setProfileBio] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [systemOverview, setSystemOverview] = useState<SystemOverview | null>(
    null,
  );
  const [dashboard, setDashboard] = useState<DashboardSummary | null>(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [exploreSearch, setExploreSearch] = useState("");
  const [exploreLanguage, setExploreLanguage] = useState("All");
  const [exploreCategory, setExploreCategory] = useState("All");
  const [exploreTag, setExploreTag] = useState("All");
  const [exploreSort, setExploreSort] = useState("recent");
  const [exploreMeta, setExploreMeta] = useState<ExploreMeta | null>(null);
  const [exploreSnippets, setExploreSnippets] = useState<Snippet[]>([]);
  const [explorePage, setExplorePage] = useState(1);
  const [exploreTotalItems, setExploreTotalItems] = useState(0);
  const [exploreTotalPages, setExploreTotalPages] = useState(1);
  const [exploreDetailSnippetId, setExploreDetailSnippetId] = useState<
    number | null
  >(null);
  const [exploreDetailSnippet, setExploreDetailSnippet] =
    useState<Snippet | null>(null);
  const [exploreDetailLoading, setExploreDetailLoading] = useState(false);
  const [formattedDetailCode, setFormattedDetailCode] = useState("");
  const [highlightedDetailCode, setHighlightedDetailCode] = useState("");
  const [detailCodeFormatting, setDetailCodeFormatting] = useState(false);
  const [detailCodeWasFormatted, setDetailCodeWasFormatted] = useState(false);
  const [favoriteSnippets, setFavoriteSnippets] = useState<Snippet[]>([]);
  const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>([]);
  const [exploreLoading, setExploreLoading] = useState(false);
  const [favoritesLoading, setFavoritesLoading] = useState(false);
  const [exploreError, setExploreError] = useState("");
  const [toggleLoading, setToggleLoading] = useState<string | null>(null);
  const [communityLeaderboard, setCommunityLeaderboard] =
    useState<CommunityLeaderboard | null>(null);
  const [communityFeed, setCommunityFeed] = useState<CommunityFeed | null>(
    null,
  );
  const [communitySnippets, setCommunitySnippets] = useState<Snippet[]>([]);
  const [communitySelectedId, setCommunitySelectedId] = useState<number | null>(
    null,
  );
  const [communityComments, setCommunityComments] = useState<
    CommunityComment[]
  >([]);
  const [communityCommentText, setCommunityCommentText] = useState("");
  const [communityReplyTargetId, setCommunityReplyTargetId] = useState<
    number | null
  >(null);
  const [communityReportReason, setCommunityReportReason] = useState("");
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [adminAnnouncements, setAdminAnnouncements] = useState<Announcement[]>(
    [],
  );
  const [announcementPanelOpen, setAnnouncementPanelOpen] = useState(false);
  const [selectedAnnouncementId, setSelectedAnnouncementId] = useState<
    number | null
  >(null);
  const [lastSeenAnnouncementId, setLastSeenAnnouncementId] = useState<number>(
    () => {
      const raw = localStorage.getItem(STORAGE_LAST_SEEN_ANNOUNCEMENT);
      return raw ? Number(raw) || 0 : 0;
    },
  );
  const [communityReports, setCommunityReports] = useState<CommunityReport[]>(
    [],
  );
  const [communityReportFilter, setCommunityReportFilter] = useState("PENDING");
  const [adminSelectedReportId, setAdminSelectedReportId] = useState<
    number | null
  >(null);
  const [adminReviewNote, setAdminReviewNote] = useState("");
  const [communityLoading, setCommunityLoading] = useState(false);
  const [communityCommentsLoading, setCommunityCommentsLoading] =
    useState(false);
  const [communityReportsLoading, setCommunityReportsLoading] = useState(false);
  const [communityError, setCommunityError] = useState("");
  const [communityActionLoading, setCommunityActionLoading] = useState<
    string | null
  >(null);
  const [adminOverview, setAdminOverview] = useState<AdminOverview | null>(
    null,
  );
  const [adminLoading, setAdminLoading] = useState(false);
  const [announcementTitle, setAnnouncementTitle] = useState("");
  const [announcementContent, setAnnouncementContent] = useState("");
  const [announcementLevel, setAnnouncementLevel] = useState("INFO");
  const [editingAnnouncementId, setEditingAnnouncementId] = useState<
    number | null
  >(null);
  const [search, setSearch] = useState("");
  const [language, setLanguage] = useState("All");
  const [visibility, setVisibility] = useState("All");
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [snippetsLoading, setSnippetsLoading] = useState(false);
  const [snippetError, setSnippetError] = useState("");
  const [snippetForm, setSnippetForm] = useState<SnippetForm>(emptySnippetForm);
  const [createLoading, setCreateLoading] = useState(false);
  const [selectedSnippetId, setSelectedSnippetId] = useState<number | null>(
    null,
  );
  const [selectedSnippet, setSelectedSnippet] = useState<Snippet | null>(null);
  const [selectedVersions, setSelectedVersions] = useState<SnippetVersion[]>(
    [],
  );
  const [detailLoading, setDetailLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [restoreLoading, setRestoreLoading] = useState<number | null>(null);
  const [deleteVersionLoading, setDeleteVersionLoading] = useState<
    number | null
  >(null);
  const [profileSaving, setProfileSaving] = useState(false);
  const exploreRequestIdRef = useRef(0);
  const exploreQueryKeyRef = useRef("");
  const exploreFeedRef = useRef<HTMLElement | null>(null);
  const announcementEntryRef = useRef<HTMLDivElement | null>(null);

  const deferredSearch = useDeferredValue(search);
  const deferredExploreSearch = useDeferredValue(exploreSearch);

  useEffect(() => {
    void loadSystemOverview();
    void loadAnnouncements();
  }, []);

  useEffect(() => {
    setProfileName(user?.displayName ?? "");
    setProfileOrganization(user?.organization ?? "");
    setProfileLocation(user?.location ?? "");
    setProfileBio(user?.bio ?? "");
  }, [user]);

  useEffect(() => {
    if (!token) {
      setActivePage("login");
      setDashboard(null);
      setSnippets([]);
      setSelectedSnippetId(null);
      setSelectedSnippet(null);
      setSelectedVersions([]);
      setSnippetForm(emptySnippetForm);
      setCommunityReports([]);
      return;
    }

    void loadProfile(token);

    setActivePage((current) => (current === "login" ? "dashboard" : current));
  }, [token]);

  useEffect(() => {
    setAnnouncementPanelOpen(false);
  }, [activePage]);

  useEffect(() => {
    if (!announcementPanelOpen) {
      return;
    }

    function handlePointerDown(event: MouseEvent) {
      if (!announcementEntryRef.current?.contains(event.target as Node)) {
        setAnnouncementPanelOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setAnnouncementPanelOpen(false);
      }
    }

    window.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [announcementPanelOpen]);

  useEffect(() => {
    if (
      !announcementPanelOpen ||
      !announcements[0] ||
      announcements[0].id <= lastSeenAnnouncementId
    ) {
      return;
    }

    const seenId = announcements[0].id;
    setLastSeenAnnouncementId(seenId);
    localStorage.setItem(STORAGE_LAST_SEEN_ANNOUNCEMENT, String(seenId));
  }, [announcementPanelOpen, announcements, lastSeenAnnouncementId]);

  useEffect(() => {
    if (!announcements.length) {
      setSelectedAnnouncementId(null);
      return;
    }

    if (
      selectedAnnouncementId === null ||
      !announcements.some((item) => item.id === selectedAnnouncementId)
    ) {
      setSelectedAnnouncementId(announcements[0].id);
    }
  }, [announcements, selectedAnnouncementId]);

  useEffect(() => {
    if (!token) {
      return;
    }

    if (activePage === "dashboard" || activePage === "profile") {
      void loadDashboard(token);
    }
  }, [token, activePage]);

  useEffect(() => {
    if (activePage !== "explore") {
      return;
    }

    void loadExploreMeta();

    if (token) {
      void loadExploreCollections(token);
    }
  }, [activePage, token]);

  useEffect(() => {
    if (activePage !== "explore") {
      return;
    }

    const queryKey = [
      deferredExploreSearch,
      exploreLanguage,
      exploreCategory,
      exploreTag,
      exploreSort,
    ].join("|");
    const filtersChanged = exploreQueryKeyRef.current !== queryKey;

    if (filtersChanged) {
      exploreQueryKeyRef.current = queryKey;

      if (explorePage !== 1) {
        setExplorePage(1);
        return;
      }
    }

    void loadExplore(
      token,
      deferredExploreSearch,
      exploreLanguage,
      exploreCategory,
      exploreTag,
      exploreSort,
      explorePage,
    );
  }, [
    activePage,
    token,
    deferredExploreSearch,
    exploreLanguage,
    exploreCategory,
    exploreTag,
    exploreSort,
    explorePage,
  ]);

  useEffect(() => {
    if (activePage !== "community") {
      return;
    }

    void loadCommunity(token);
  }, [activePage, token]);

  useEffect(() => {
    if (activePage !== "exploreDetail" || !exploreDetailSnippetId) {
      return;
    }

    void loadExploreDetail(token, exploreDetailSnippetId);
  }, [activePage, token, exploreDetailSnippetId]);

  useEffect(() => {
    const codeContent = exploreDetailSnippet?.codeContent ?? "";
    const language = exploreDetailSnippet?.language ?? "";

    if (!codeContent.trim()) {
      setFormattedDetailCode("");
      setHighlightedDetailCode("");
      setDetailCodeFormatting(false);
      setDetailCodeWasFormatted(false);
      return;
    }

    let cancelled = false;
    setFormattedDetailCode(codeContent);
    setHighlightedDetailCode("");
    setDetailCodeFormatting(true);
    setDetailCodeWasFormatted(false);

    void formatCodeByLanguage(codeContent, language).then(async (result) => {
      if (cancelled) {
        return;
      }

      setFormattedDetailCode(result.code);
      setDetailCodeWasFormatted(result.formatted);

      const highlighted = await highlightCodeByLanguage(result.code, language);

      if (cancelled) {
        return;
      }

      setHighlightedDetailCode(highlighted);
      setDetailCodeFormatting(false);
    });

    return () => {
      cancelled = true;
    };
  }, [exploreDetailSnippet?.codeContent, exploreDetailSnippet?.language]);

  useEffect(() => {
    if (activePage !== "explore" || exploreLoading) {
      return;
    }

    if (!exploreFeedRef.current) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const top =
      exploreFeedRef.current.getBoundingClientRect().top + window.scrollY - 96;

    window.scrollTo({
      top: Math.max(0, top),
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }, [activePage, exploreLoading, explorePage]);

  useEffect(() => {
    if (activePage !== "admin" || !token || user?.role !== "ADMIN") {
      return;
    }

    void loadAdminPanel(token);
  }, [activePage, token, user?.role]);

  useEffect(() => {
    if (activePage !== "exploreDetail" || !communitySelectedId) {
      return;
    }

    void loadCommunityComments(token, communitySelectedId);
  }, [activePage, token, communitySelectedId]);

  useEffect(() => {
    if (activePage !== "admin" || !token || user?.role !== "ADMIN") {
      return;
    }

    void loadCommunityReports(token, communityReportFilter);
  }, [activePage, token, user?.role, communityReportFilter]);

  useEffect(() => {
    if (
      activePage !== "admin" ||
      adminSelectedReportId === null ||
      communityReportsLoading
    ) {
      return;
    }

    if (!communityReports.some((item) => item.id === adminSelectedReportId)) {
      setAdminSelectedReportId(null);
      setAdminReviewNote("");
    }
  }, [
    activePage,
    adminSelectedReportId,
    communityReports,
    communityReportsLoading,
  ]);

  useEffect(() => {
    if (!token || activePage !== "snippets") {
      return;
    }

    void loadSnippets(token, deferredSearch, language, visibility);
  }, [token, activePage, deferredSearch, language, visibility]);

  useEffect(() => {
    if (!token || !selectedSnippetId) {
      return;
    }

    void loadSnippetDetailBundle(token, selectedSnippetId);
  }, [token, selectedSnippetId]);

  async function request<T>(
    path: string,
    options?: RequestInit,
    authToken?: string,
  ) {
    const headers = new Headers(options?.headers);
    headers.set("Content-Type", "application/json");
    if (authToken) {
      headers.set("Authorization", `Bearer ${authToken}`);
    }

    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorBody = (await response.json().catch(() => null)) as {
        message?: string;
      } | null;
      throw new Error(errorBody?.message || "Request failed");
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return (await response.json()) as T;
  }

  async function handleAuthSubmit() {
    setAuthLoading(true);
    setAuthError("");

    try {
      const path = authMode === "login" ? "/auth/login" : "/auth/register";
      const payload =
        authMode === "login"
          ? { email, password }
          : {
              email,
              password,
              displayName,
            };

      const data = await request<AuthPayload>(path, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      persistAuth(data);
      setActivePage("dashboard");
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : "Authentication failed",
      );
    } finally {
      setAuthLoading(false);
    }
  }

  function persistAuth(data: AuthPayload) {
    setToken(data.token);
    setUser(data.user);
    setProfileName(data.user.displayName);
    setProfileOrganization(data.user.organization ?? "");
    setProfileLocation(data.user.location ?? "");
    setProfileBio(data.user.bio ?? "");
    setAuthError("");
    localStorage.setItem(STORAGE_TOKEN, data.token);
    localStorage.setItem(STORAGE_USER, JSON.stringify(data.user));
  }

  function clearAuth() {
    setToken(null);
    setUser(null);
    setProfileName("");
    setProfileOrganization("");
    setProfileLocation("");
    setProfileBio("");
    setAuthError("");
    localStorage.removeItem(STORAGE_TOKEN);
    localStorage.removeItem(STORAGE_USER);
  }

  async function loadProfile(authToken: string) {
    try {
      const data = await request<UserProfile>("/auth/me", undefined, authToken);
      setUser(data);
      localStorage.setItem(STORAGE_USER, JSON.stringify(data));
    } catch {
      clearAuth();
    }
  }

  async function loadSystemOverview() {
    try {
      const data = await request<SystemOverview>("/system/overview");
      setSystemOverview(data);
    } catch {
      setSystemOverview(null);
    }
  }

  async function loadAnnouncements() {
    try {
      const data = await request<Announcement[]>("/community/announcements");
      setAnnouncements(data);
    } catch {
      setAnnouncements([]);
    }
  }

  async function loadDashboard(authToken: string) {
    setDashboardLoading(true);
    try {
      const data = await request<DashboardSummary>(
        "/dashboard/summary",
        undefined,
        authToken,
      );
      setDashboard(data);
    } finally {
      setDashboardLoading(false);
    }
  }

  async function loadExploreMeta() {
    try {
      const data = await request<ExploreMeta>("/explore/meta");
      setExploreMeta(data);
    } catch (error) {
      setExploreError(
        error instanceof Error ? error.message : "Failed to load explore meta",
      );
    }
  }

  async function loadExplore(
    authToken: string | null,
    keyword: string,
    currentLanguage: string,
    currentCategory: string,
    currentTag: string,
    currentSort: string,
    page: number,
  ) {
    const requestId = ++exploreRequestIdRef.current;
    setExploreLoading(true);
    setExploreError("");

    try {
      const params = new URLSearchParams();
      if (keyword.trim()) {
        params.set("q", keyword.trim());
      }
      if (currentLanguage !== "All") {
        params.set("language", currentLanguage);
      }
      if (currentCategory !== "All") {
        params.set("techCategory", currentCategory);
      }
      if (currentTag !== "All") {
        params.set("tag", currentTag);
      }
      params.set("sort", currentSort);
      params.set("page", String(page));
      params.set("size", "5");
      const data = await request<ExploreSnippetPage>(
        `/explore/snippets?${params.toString()}`,
        undefined,
        authToken ?? undefined,
      );

      if (requestId !== exploreRequestIdRef.current) {
        return;
      }

      if (data.totalPages > 0 && page > data.totalPages) {
        setExplorePage(data.totalPages);
        return;
      }

      setExploreSnippets(data.content);
      setExploreTotalItems(data.totalElements);
      setExploreTotalPages(data.totalPages);
    } catch (error) {
      if (requestId === exploreRequestIdRef.current) {
        setExploreError(
          error instanceof Error
            ? error.message
            : "Failed to load public snippets",
        );
      }
    } finally {
      if (requestId === exploreRequestIdRef.current) {
        setExploreLoading(false);
      }
    }
  }

  async function loadExploreCollections(authToken: string) {
    setFavoritesLoading(true);
    try {
      const [favorites, history] = await Promise.all([
        request<Snippet[]>("/explore/favorites", undefined, authToken),
        request<SearchHistoryItem[]>("/explore/history", undefined, authToken),
      ]);
      setFavoriteSnippets(favorites);
      setSearchHistory(history);
    } catch {
      setFavoriteSnippets([]);
      setSearchHistory([]);
    } finally {
      setFavoritesLoading(false);
    }
  }

  async function loadExploreDetail(
    authToken: string | null,
    snippetId: number,
  ) {
    setExploreDetailLoading(true);
    setExploreError("");

    try {
      const data = await request<Snippet>(
        `/explore/snippets/${snippetId}`,
        undefined,
        authToken ?? undefined,
      );
      setExploreDetailSnippet(data);
      setExploreSnippets((current) => replaceSnippetInList(current, data));
      setFavoriteSnippets((current) => replaceSnippetInList(current, data));
      setCommunitySnippets((current) => replaceSnippetInList(current, data));
      setCommunityFeed((current) =>
        current
          ? {
              ...current,
              activeDiscussions: replaceSnippetInList(
                current.activeDiscussions,
                data,
              ),
            }
          : current,
      );
    } catch (error) {
      setExploreError(
        error instanceof Error
          ? error.message
          : "Failed to load snippet detail",
      );
    } finally {
      setExploreDetailLoading(false);
    }
  }

  async function loadCommunity(authToken: string | null) {
    setCommunityLoading(true);
    setCommunityError("");

    try {
      const [leaderboard, feed, snippetsPage, announcementFeed] =
        await Promise.all([
          request<CommunityLeaderboard>(
            "/community/leaderboard",
            undefined,
            authToken ?? undefined,
          ),
          request<CommunityFeed>(
            "/community/feed",
            undefined,
            authToken ?? undefined,
          ),
          request<ExploreSnippetPage>(
            "/explore/snippets?sort=popular&page=1&size=5",
            undefined,
            authToken ?? undefined,
          ),
          request<Announcement[]>("/community/announcements"),
        ]);
      const snippets = snippetsPage.content;
      setCommunityLeaderboard(leaderboard);
      setCommunityFeed(feed);
      setCommunitySnippets(snippets);
      setAnnouncements(announcementFeed);
    } catch (error) {
      setCommunityError(
        error instanceof Error
          ? error.message
          : "Failed to load community view",
      );
    } finally {
      setCommunityLoading(false);
    }
  }

  async function loadAdminPanel(authToken: string) {
    setAdminLoading(true);
    setCommunityError("");

    try {
      const [overview, adminAnnouncementFeed, reports] = await Promise.all([
        request<AdminOverview>(
          "/community/admin/overview",
          undefined,
          authToken,
        ),
        request<Announcement[]>(
          "/community/admin/announcements",
          undefined,
          authToken,
        ),
        request<CommunityReport[]>(
          `/community/reports?status=${encodeURIComponent(communityReportFilter)}`,
          undefined,
          authToken,
        ),
      ]);
      setAdminOverview(overview);
      setAdminAnnouncements(adminAnnouncementFeed);
      setCommunityReports(reports);
    } catch (error) {
      setCommunityError(
        error instanceof Error ? error.message : "Failed to load admin panel",
      );
    } finally {
      setAdminLoading(false);
    }
  }

  async function loadCommunityComments(
    authToken: string | null,
    snippetId: number,
  ) {
    setCommunityCommentsLoading(true);
    setCommunityError("");

    try {
      const data = await request<CommunityComment[]>(
        `/community/snippets/${snippetId}/comments`,
        undefined,
        authToken ?? undefined,
      );
      setCommunityComments(data);
    } catch (error) {
      setCommunityError(
        error instanceof Error ? error.message : "Failed to load comments",
      );
    } finally {
      setCommunityCommentsLoading(false);
    }
  }

  async function loadCommunityReports(authToken: string, status: string) {
    setCommunityReportsLoading(true);

    try {
      const data = await request<CommunityReport[]>(
        `/community/reports?status=${encodeURIComponent(status)}`,
        undefined,
        authToken,
      );
      setCommunityReports(data);
    } catch (error) {
      setCommunityError(
        error instanceof Error
          ? error.message
          : "Failed to load moderation queue",
      );
    } finally {
      setCommunityReportsLoading(false);
    }
  }

  async function loadSnippets(
    authToken: string,
    keyword: string,
    currentLanguage: string,
    currentVisibility: string,
  ) {
    setSnippetsLoading(true);
    setSnippetError("");

    try {
      const params = new URLSearchParams();
      if (keyword.trim()) {
        params.set("q", keyword.trim());
      }
      if (currentLanguage !== "All") {
        params.set("language", currentLanguage);
      }
      if (currentVisibility !== "All") {
        params.set("visibility", currentVisibility);
      }

      const suffix = params.size > 0 ? `?${params.toString()}` : "";
      const data = await request<Snippet[]>(
        `/snippets${suffix}`,
        undefined,
        authToken,
      );
      setSnippets(data);
      if (data.length === 0) {
        setSelectedSnippetId(null);
        setSelectedSnippet(null);
        setSelectedVersions([]);
        return;
      }

      const currentExists =
        selectedSnippetId && data.some((item) => item.id === selectedSnippetId);
      if (!currentExists) {
        setSelectedSnippetId(data[0].id);
      }
    } catch (error) {
      setSnippetError(
        error instanceof Error ? error.message : "Failed to load snippets",
      );
    } finally {
      setSnippetsLoading(false);
    }
  }

  async function loadSnippetDetailBundle(authToken: string, snippetId: number) {
    setDetailLoading(true);
    setSnippetError("");

    try {
      const [detail, versions] = await Promise.all([
        request<Snippet>(`/snippets/${snippetId}`, undefined, authToken),
        request<SnippetVersion[]>(
          `/snippets/${snippetId}/versions`,
          undefined,
          authToken,
        ),
      ]);
      setSelectedSnippet(detail);
      setSelectedVersions(versions);
      setSnippetForm(toForm(detail));
    } catch (error) {
      setSnippetError(
        error instanceof Error
          ? error.message
          : "Failed to load snippet detail",
      );
    } finally {
      setDetailLoading(false);
    }
  }

  function buildSnippetPayload(overrideVisibility?: string) {
    return {
      ...snippetForm,
      visibility: overrideVisibility ?? snippetForm.visibility,
      tags: snippetForm.tags
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    };
  }

  async function handleCreateSnippet(targetVisibility?: "PUBLIC" | "DRAFT") {
    if (!token) {
      return;
    }

    setCreateLoading(true);
    setSnippetError("");

    try {
      const created = await request<Snippet>(
        "/snippets",
        {
          method: "POST",
          body: JSON.stringify(buildSnippetPayload(targetVisibility)),
        },
        token,
      );

      setSnippetForm(emptySnippetForm);
      await loadSnippets(token, deferredSearch, language, visibility);
      await loadDashboard(token);
      setSelectedSnippetId(created.id);
      setActivePage("snippets");
    } catch (error) {
      setSnippetError(
        error instanceof Error ? error.message : "Failed to create snippet",
      );
    } finally {
      setCreateLoading(false);
    }
  }

  async function handleUpdateSnippet(targetVisibility?: "PUBLIC" | "DRAFT") {
    if (!token || !selectedSnippet) {
      return;
    }

    setUpdateLoading(true);
    setSnippetError("");

    try {
      await request<Snippet>(
        `/snippets/${selectedSnippet.id}`,
        {
          method: "PUT",
          body: JSON.stringify(buildSnippetPayload(targetVisibility)),
        },
        token,
      );
      await loadSnippetDetailBundle(token, selectedSnippet.id);
      await loadSnippets(token, deferredSearch, language, visibility);
      await loadDashboard(token);
    } catch (error) {
      setSnippetError(
        error instanceof Error ? error.message : "Failed to update snippet",
      );
    } finally {
      setUpdateLoading(false);
    }
  }

  async function handleDeleteSnippet() {
    if (!token || !selectedSnippet) {
      return;
    }

    const confirmed = window.confirm(
      `Delete snippet "${selectedSnippet.title}"? This action cannot be undone.`,
    );
    if (!confirmed) {
      return;
    }

    setDeleteLoading(true);
    setSnippetError("");

    try {
      await request<void>(
        `/snippets/${selectedSnippet.id}`,
        {
          method: "DELETE",
        },
        token,
      );
      setSelectedSnippetId(null);
      setSelectedSnippet(null);
      setSelectedVersions([]);
      setSnippetForm(emptySnippetForm);
      await loadSnippets(token, deferredSearch, language, visibility);
      await loadDashboard(token);
    } catch (error) {
      setSnippetError(
        error instanceof Error ? error.message : "Failed to delete snippet",
      );
    } finally {
      setDeleteLoading(false);
    }
  }

  async function handleRestoreVersion(versionId: number) {
    if (!token || !selectedSnippet) {
      return;
    }

    setRestoreLoading(versionId);
    setSnippetError("");

    try {
      await request<Snippet>(
        `/snippets/${selectedSnippet.id}/versions/${versionId}/restore`,
        {
          method: "POST",
        },
        token,
      );
      await loadSnippetDetailBundle(token, selectedSnippet.id);
      await loadSnippets(token, deferredSearch, language, visibility);
      await loadDashboard(token);
    } catch (error) {
      setSnippetError(
        error instanceof Error
          ? error.message
          : "Failed to restore snippet version",
      );
    } finally {
      setRestoreLoading(null);
    }
  }

  async function handleDeleteVersion(versionId: number) {
    if (!token || !selectedSnippet) {
      return;
    }

    const confirmed = window.confirm(
      "删除这条历史版本后将无法恢复，是否继续？",
    );
    if (!confirmed) {
      return;
    }

    setDeleteVersionLoading(versionId);
    setSnippetError("");

    try {
      await request<void>(
        `/snippets/${selectedSnippet.id}/versions/${versionId}`,
        {
          method: "DELETE",
        },
        token,
      );
      await loadSnippetDetailBundle(token, selectedSnippet.id);
    } catch (error) {
      setSnippetError(
        error instanceof Error
          ? error.message
          : "Failed to delete snippet version",
      );
    } finally {
      setDeleteVersionLoading(null);
    }
  }

  async function handleProfileSave() {
    if (!token) {
      return;
    }

    setProfileSaving(true);
    setAuthError("");

    try {
      const updated = await request<UserProfile>(
        "/auth/me",
        {
          method: "PUT",
          body: JSON.stringify({
            displayName: profileName,
            organization: profileOrganization,
            location: profileLocation,
            bio: profileBio,
          }),
        },
        token,
      );
      setUser(updated);
      localStorage.setItem(STORAGE_USER, JSON.stringify(updated));
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : "Failed to update profile",
      );
    } finally {
      setProfileSaving(false);
    }
  }

  async function handleToggleExplore(
    snippetId: number,
    action: "favorite" | "star",
  ) {
    if (!token) {
      setActivePage("login");
      return;
    }

    setToggleLoading(`${action}-${snippetId}`);
    setExploreError("");

    try {
      await request<{ active: boolean }>(
        `/explore/snippets/${snippetId}/${action}`,
        {
          method: "POST",
        },
        token,
      );
      await loadExplore(
        token,
        deferredExploreSearch,
        exploreLanguage,
        exploreCategory,
        exploreTag,
        exploreSort,
        explorePage,
      );
      await loadExploreCollections(token);
      if (
        activePage === "exploreDetail" &&
        exploreDetailSnippetId === snippetId
      ) {
        await loadExploreDetail(token, snippetId);
      }
    } catch (error) {
      setExploreError(
        error instanceof Error ? error.message : `Failed to ${action} snippet`,
      );
    } finally {
      setToggleLoading(null);
    }
  }

  async function handleCommunityCommentSubmit() {
    if (!token || !communitySelectedId || !communityCommentText.trim()) {
      if (!token) {
        setActivePage("login");
      }
      return;
    }

    setCommunityActionLoading("comment");
    setCommunityError("");

    try {
      await request<CommunityComment>(
        `/community/snippets/${communitySelectedId}/comments`,
        {
          method: "POST",
          body: JSON.stringify({
            parentCommentId: communityReplyTargetId,
            content: communityCommentText,
          }),
        },
        token,
      );
      setCommunityCommentText("");
      setCommunityReplyTargetId(null);
      await loadCommunityComments(token, communitySelectedId);
    } catch (error) {
      setCommunityError(
        error instanceof Error ? error.message : "Failed to publish comment",
      );
    } finally {
      setCommunityActionLoading(null);
    }
  }

  async function handleCommunityReportSubmit() {
    if (!token || !communitySelectedId || !communityReportReason.trim()) {
      if (!token) {
        setActivePage("login");
      }
      return;
    }

    setCommunityActionLoading("report");
    setCommunityError("");

    try {
      await request<CommunityReport>(
        `/community/snippets/${communitySelectedId}/reports`,
        {
          method: "POST",
          body: JSON.stringify({ reason: communityReportReason }),
        },
        token,
      );
      setCommunityReportReason("");
      if (user?.role === "ADMIN") {
        await loadCommunityReports(token, communityReportFilter);
      }
    } catch (error) {
      setCommunityError(
        error instanceof Error ? error.message : "Failed to submit report",
      );
    } finally {
      setCommunityActionLoading(null);
    }
  }

  async function handleAnnouncementSave() {
    if (!token || user?.role !== "ADMIN") {
      return;
    }
    if (!announcementTitle.trim() || !announcementContent.trim()) {
      return;
    }

    setCommunityActionLoading("announcement");
    setCommunityError("");

    try {
      await request<Announcement>(
        editingAnnouncementId === null
          ? "/community/admin/announcements"
          : `/community/admin/announcements/${editingAnnouncementId}`,
        {
          method: editingAnnouncementId === null ? "POST" : "PUT",
          body: JSON.stringify({
            title: announcementTitle,
            content: announcementContent,
            level: announcementLevel,
          }),
        },
        token,
      );
      setAnnouncementTitle("");
      setAnnouncementContent("");
      setAnnouncementLevel("INFO");
      setEditingAnnouncementId(null);
      await loadAdminPanel(token);
      await loadAnnouncements();
    } catch (error) {
      setCommunityError(
        error instanceof Error
          ? error.message
          : editingAnnouncementId === null
            ? "Failed to publish announcement"
            : "Failed to update announcement",
      );
    } finally {
      setCommunityActionLoading(null);
    }
  }

  async function handleAnnouncementRevoke(announcementId: number) {
    if (!token || user?.role !== "ADMIN") {
      return;
    }

    setCommunityActionLoading(`announcement-revoke-${announcementId}`);
    setCommunityError("");

    try {
      await request<Announcement>(
        `/community/admin/announcements/${announcementId}/revoke`,
        {
          method: "PUT",
        },
        token,
      );
      if (editingAnnouncementId === announcementId) {
        setEditingAnnouncementId(null);
        setAnnouncementTitle("");
        setAnnouncementContent("");
        setAnnouncementLevel("INFO");
      }
      await loadAdminPanel(token);
      await loadAnnouncements();
    } catch (error) {
      setCommunityError(
        error instanceof Error
          ? error.message
          : "Failed to revoke announcement",
      );
    } finally {
      setCommunityActionLoading(null);
    }
  }

  function startAnnouncementEdit(item: Announcement) {
    setEditingAnnouncementId(item.id);
    setAnnouncementTitle(item.title);
    setAnnouncementContent(item.content);
    setAnnouncementLevel(item.level);
    setCommunityError("");
  }

  function resetAnnouncementForm() {
    setEditingAnnouncementId(null);
    setAnnouncementTitle("");
    setAnnouncementContent("");
    setAnnouncementLevel("INFO");
  }

  async function handleCommunityReportReview(
    reportId: number,
    status: "RESOLVED" | "REJECTED",
  ) {
    if (!token) {
      return;
    }

    if (!adminReviewNote.trim()) {
      setCommunityError("审核备注不能为空，请先填写处理说明。");
      return;
    }

    setCommunityActionLoading(`review-${reportId}`);
    setCommunityError("");

    try {
      await request<CommunityReport>(
        `/community/reports/${reportId}`,
        {
          method: "PUT",
          body: JSON.stringify({
            status,
            reviewNote: adminReviewNote.trim(),
          }),
        },
        token,
      );
      setAdminSelectedReportId(null);
      setAdminReviewNote("");
      await loadAdminPanel(token);
    } catch (error) {
      setCommunityError(
        error instanceof Error ? error.message : "Failed to review report",
      );
    } finally {
      setCommunityActionLoading(null);
    }
  }

  function openProtectedPage(page: PageKey) {
    if (
      !token &&
      page !== "login" &&
      page !== "explore" &&
      page !== "community"
    ) {
      setActivePage("login");
      return;
    }
    setActivePage(page);
  }

  function openExploreDetail(snippet: Snippet) {
    setExploreDetailSnippetId(snippet.id);
    setExploreDetailSnippet(snippet);
    setCommunitySelectedId(snippet.id);
    setCommunityReplyTargetId(null);
    setCommunityCommentText("");
    setCommunityReportReason("");
    setActivePage("exploreDetail");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openExploreDetailById(snippetId: number) {
    setExploreDetailSnippetId(snippetId);
    setExploreDetailSnippet(null);
    setCommunitySelectedId(snippetId);
    setCommunityReplyTargetId(null);
    setCommunityCommentText("");
    setCommunityReportReason("");
    setActivePage("exploreDetail");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openAdminReport(report: CommunityReport) {
    setAdminSelectedReportId(report.id);
    setAdminReviewNote(report.reviewNote ?? "");
    setCommunityError("");
  }

  function closeAdminReport() {
    setAdminSelectedReportId(null);
    setAdminReviewNote("");
  }

  const communitySelectedSnippet =
    communitySnippets.find((item) => item.id === communitySelectedId) ?? null;
  const commentThreadSnippet =
    activePage === "exploreDetail"
      ? exploreDetailSnippet
      : communitySelectedSnippet;
  const topLevelComments = communityComments.filter(
    (item) => item.parentCommentId === null,
  );
  const replyTarget =
    communityComments.find((item) => item.id === communityReplyTargetId) ??
    null;
  const adminSelectedReport =
    communityReports.find((item) => item.id === adminSelectedReportId) ?? null;
  const featuredSnippets = exploreSnippets.slice(0, 3);
  const detailContentBlocks = splitRichContent(
    exploreDetailSnippet?.contentMarkdown ?? "",
  );
  const hotKeywordVolume = (exploreMeta?.hotKeywords ?? []).reduce(
    (sum, item) => sum + item.count,
    0,
  );
  const snippetVisibility = snippetForm.visibility as "PUBLIC" | "DRAFT";
  const snippetPrimaryActionLabelResolved = selectedSnippet
    ? snippetVisibility === "PUBLIC"
      ? "更新发布内容"
      : "发布为公开内容"
    : "发布内容";
  const snippetCurrentActionLabelResolved = selectedSnippet
    ? "保存草稿版本"
    : "保存草稿";
  const snippetAlternativeActionResolved = {
    visibility:
      snippetVisibility === "DRAFT" ? ("PUBLIC" as const) : ("DRAFT" as const),
    label: snippetVisibility === "DRAFT" ? "发布内容" : "转为草稿",
  };
  const selectedAnnouncement =
    announcements.find((item) => item.id === selectedAnnouncementId) ??
    announcements[0] ??
    null;
  const unreadAnnouncementCount = announcements.filter(
    (item) => item.id > lastSeenAnnouncementId,
  ).length;
  const currentPageHint =
    activePage === "exploreDetail"
      ? "内容详情"
      : (pages.find((item) => item.key === activePage)?.hint ?? "页面导航");

  return (
    <div className="app-shell">
      <div className="grid-overlay" aria-hidden="true" />
      <div className="beam beam-left" aria-hidden="true" />
      <div className="beam beam-right" aria-hidden="true" />

      <header className="command-bar frame">
        <div className="brand-block">
          <span className="brand-mark" />
          <div>
            <p className="micro-label">开发者社区</p>
            <h1>代码片段社区</h1>
          </div>
        </div>

        <div className="top-status">
          <span className="signal-chip">
            {token
              ? `当前已登录：${user?.displayName ?? "未命名用户"}`
              : "未登录"}
          </span>
          <div className="announcement-entry" ref={announcementEntryRef}>
            <button
              aria-expanded={announcementPanelOpen}
              className={`signal-chip announcement-chip ${unreadAnnouncementCount > 0 ? "announcement-chip-unread" : ""}`}
              onClick={() => {
                const nextOpen = !announcementPanelOpen;
                setAnnouncementPanelOpen(nextOpen);
                if (nextOpen) {
                  void loadAnnouncements();
                }
              }}
              type="button"
            >
              <span className="button-content">
                <UiIcon name="bell" />
                社区公告
              </span>
              {unreadAnnouncementCount > 0 ? (
                <span
                  className="announcement-unread-badge"
                  aria-label={`${unreadAnnouncementCount} 条未读公告`}
                >
                  {unreadAnnouncementCount > 9 ? "9+" : unreadAnnouncementCount}
                </span>
              ) : null}
            </button>

            {announcementPanelOpen ? (
              <div className="announcement-popover frame">
                <div className="panel-header">
                  <span>公告列表</span>
                  <span>点击查看详情</span>
                </div>
                {selectedAnnouncement ? (
                  <div className="announcement-popover-layout">
                    <div className="announcement-popover-list">
                      {announcements.slice(0, 5).map((item) => (
                        <button
                          className={`announcement-popover-item ${selectedAnnouncement.id === item.id ? "announcement-popover-item-active" : ""}`}
                          key={`top-announcement-${item.id}`}
                          onClick={() => setSelectedAnnouncementId(item.id)}
                          type="button"
                        >
                          <div className="announcement-popover-meta">
                            <span
                              className={`status-chip announcement-level-${item.level.toLowerCase()}`}
                            >
                              {item.level}
                            </span>
                            <span>
                              {new Date(item.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <h4>{item.title}</h4>
                        </button>
                      ))}
                    </div>

                    <article className="announcement-detail-panel inset-frame">
                      <div className="announcement-popover-meta">
                        <span
                          className={`status-chip announcement-level-${selectedAnnouncement.level.toLowerCase()}`}
                        >
                          {selectedAnnouncement.level}
                        </span>
                        <span>
                          {new Date(
                            selectedAnnouncement.createdAt,
                          ).toLocaleString()}
                        </span>
                      </div>
                      <h4>{selectedAnnouncement.title}</h4>
                      <p>{selectedAnnouncement.authorDisplayName}</p>
                      <p>{selectedAnnouncement.content}</p>
                    </article>
                  </div>
                ) : (
                  <p className="muted-empty">暂无可查看的公告</p>
                )}
              </div>
            ) : null}
          </div>
          <span className="signal-chip signal-chip-muted">
            {currentPageHint}
          </span>
          {token ? (
            <button className="ghost-button" onClick={clearAuth} type="button">
              退出登录
            </button>
          ) : null}
        </div>

        <div className="page-switcher" role="tablist" aria-label="绯荤粺椤甸潰">
          {pages.map((page) => (
            <button
              key={page.key}
              className={`page-tab ${activePage === page.key ? "page-tab-active" : ""}`}
              onClick={() => openProtectedPage(page.key)}
              role="tab"
              aria-selected={activePage === page.key}
              type="button"
            >
              <span>{page.label}</span>
              <small>{page.hint}</small>
            </button>
          ))}
        </div>
      </header>

      <main className="main-grid">
        {activePage === "login" && (
          <section className="page-layout login-layout">
            <section className="login-intro frame">
              <p className="section-kicker">欢迎使用</p>
              <h2 className="login-hero-title">代码片段检索平台</h2>
              <p className="hero-text">
                登录后可以管理个人片段、参与社区讨论和查看系统数据；如果只是浏览内容，也可以直接进入发现页和社区页。
              </p>

              <div className="demo-box inset-frame">
                <span className="summary-label">演示账号</span>
                <p>普通用户：user@codesnippet.dev / 123456</p>
                <p>管理员：admin@codesnippet.dev / 123456</p>
                <p>当前数据已切换到 MySQL 演示库。</p>
              </div>

              <div className="hero-actions">
                <button
                  className="primary-button"
                  onClick={() => setActivePage("explore")}
                  type="button"
                >
                  先看内容流
                </button>
                <button
                  className="ghost-button"
                  onClick={() => setActivePage("community")}
                  type="button"
                >
                  进入社区讨论
                </button>
              </div>

              <section className="landing-grid">
                {(systemOverview?.modules ?? []).map((item) => (
                  <article
                    className="module-card frame inset-frame"
                    key={item.name}
                  >
                    <div className="module-top">
                      <span
                        className={`status-chip status-${
                          item.status === "complete"
                            ? "current"
                            : item.status === "in_progress"
                              ? "next"
                              : "later"
                        }`}
                      >
                        {moduleStatusLabel(item.status)}
                      </span>
                      <span className="phase-code">{item.name}</span>
                    </div>
                    <p>{item.description}</p>
                  </article>
                ))}
              </section>

              <div className="summary-box inset-frame">
                <span className="summary-label">推荐演示路线</span>
                <p>1. 先在登录页查看系统定位和演示账号。</p>
                <p>2. 进入发现页浏览公开片段、热门标签和互动数据。</p>
                <p>3. 打开详情页查看正文、代码内容和评论讨论。</p>
                <p>4. 登录后进入工作台、片段管理和后台审核。</p>
              </div>
            </section>

            <section className="login-form frame">
              <div className="panel-header">
                <span>账号入口</span>
                <span>{authMode === "login" ? "登录" : "注册"}</span>
              </div>

              <div className="mode-switch">
                <button
                  className={`mini-tab ${authMode === "login" ? "mini-tab-active" : ""}`}
                  onClick={() => setAuthMode("login")}
                  type="button"
                >
                  登录
                </button>
                <button
                  className={`mini-tab ${authMode === "register" ? "mini-tab-active" : ""}`}
                  onClick={() => setAuthMode("register")}
                  type="button"
                >
                  注册
                </button>
              </div>

              <div className="form-stack">
                {authMode === "register" && (
                  <label className="field">
                    <span>昵称</span>
                    <input
                      value={displayName}
                      onChange={(event) => setDisplayName(event.target.value)}
                      type="text"
                    />
                  </label>
                )}

                <label className="field">
                  <span>邮箱</span>
                  <input
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    type="email"
                  />
                </label>

                <label className="field">
                  <span>密码</span>
                  <input
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    type="password"
                  />
                </label>

                {authError ? <p className="error-text">{authError}</p> : null}

                <button
                  className="primary-button wide-button"
                  disabled={authLoading}
                  onClick={handleAuthSubmit}
                  type="button"
                >
                  {authLoading
                    ? "提交中..."
                    : authMode === "login"
                      ? "进入系统"
                      : "创建账号"}
                </button>
              </div>
            </section>
          </section>
        )}

        {activePage === "explore" && (
          <section className="page-layout explore-layout">
            <section className="frame filters-panel">
              <div className="panel-header">
                <span>筛选与导航</span>
                <span>{exploreTotalItems} 条公开内容</span>
              </div>

              <div className="filters-grid">
                <label className="field">
                  <span>搜索关键词</span>
                  <input
                    value={exploreSearch}
                    onChange={(event) => setExploreSearch(event.target.value)}
                    placeholder="例如：JWT / 虚拟滚动 / 导出"
                    type="search"
                  />
                </label>

                <label className="field">
                  <span>语言</span>
                  <select
                    value={exploreLanguage}
                    onChange={(event) => setExploreLanguage(event.target.value)}
                  >
                    <option value="All">全部</option>
                    {exploreMeta?.languages.map((item) => (
                      <option key={item.label}>{item.label}</option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span>领域分类</span>
                  <select
                    value={exploreCategory}
                    onChange={(event) => setExploreCategory(event.target.value)}
                  >
                    <option value="All">全部</option>
                    {exploreMeta?.categories.map((item) => (
                      <option key={item.label}>{item.label}</option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span>排序方式</span>
                  <select
                    value={exploreSort}
                    onChange={(event) => setExploreSort(event.target.value)}
                  >
                    <option value="recent">最新发布</option>
                    <option value="popular">热度优先</option>
                  </select>
                </label>
              </div>

              <div className="summary-box inset-frame">
                <span className="summary-label">热门搜索</span>
                <div className="facet-cloud">
                  {(exploreMeta?.hotKeywords ?? []).map((item) => (
                    <button
                      className={`tag-chip facet-chip ${exploreSearch === item.label ? "facet-chip-active" : ""}`}
                      key={item.label}
                      onClick={() => setExploreSearch(item.label)}
                      type="button"
                    >
                      <span>{item.label}</span>
                      <span className="facet-count-badge">{item.count}次</span>
                    </button>
                  ))}
                  {(exploreMeta?.hotKeywords.length ?? 0) === 0 ? (
                    <p className="muted-empty">暂无热门搜索</p>
                  ) : null}
                </div>
              </div>

              <div className="summary-box inset-frame">
                <span className="summary-label">热门标签</span>
                <div className="facet-cloud">
                  {(exploreMeta?.popularTags ?? []).map((item) => (
                    <button
                      className={`tag-chip facet-chip ${exploreTag === item.label ? "facet-chip-active" : ""}`}
                      key={item.label}
                      onClick={() =>
                        setExploreTag((current) =>
                          current === item.label ? "All" : item.label,
                        )
                      }
                      type="button"
                    >
                      <span>{item.label}</span>
                      <span className="facet-count-badge">{item.count}个</span>
                    </button>
                  ))}
                </div>
              </div>

              {token ? (
                <div className="summary-box inset-frame">
                  <span className="summary-label">我的搜索记录</span>
                  <div className="timeline-list compact-list">
                    {favoritesLoading ? (
                      <p className="muted-empty">正在加载搜索记录...</p>
                    ) : searchHistory.length === 0 ? (
                      <p className="muted-empty">还没有搜索记录</p>
                    ) : (
                      searchHistory.map((item) => (
                        <button
                          className="history-row"
                          key={`${item.keyword}-${item.searchedAt}`}
                          onClick={() => setExploreSearch(item.keyword)}
                          type="button"
                        >
                          <span>{item.keyword}</span>
                          <small>
                            {new Date(item.searchedAt).toLocaleString()}
                          </small>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              ) : null}
            </section>

            <section className="explore-main">
              <section className="hero-panel frame explore-hero">
                <p className="section-kicker">内容发现</p>
                <h2>发现优质代码片段</h2>
                <p className="hero-text">
                  按语言、分类、标签和热度浏览公开内容，快速找到适合当前项目的代码方案，并把有价值的片段收藏到个人片段库。
                </p>

                <div className="hero-actions">
                  {!token ? (
                    <button
                      className="primary-button"
                      onClick={() => setActivePage("login")}
                      type="button"
                    >
                      登录后收藏
                    </button>
                  ) : (
                    <button
                      className="primary-button"
                      onClick={() => setActivePage("snippets")}
                      type="button"
                    >
                      打开我的片段库
                    </button>
                  )}
                  <button
                    className="ghost-button"
                    onClick={() => {
                      setExploreSearch("");
                      setExploreLanguage("All");
                      setExploreCategory("All");
                      setExploreTag("All");
                      setExploreSort("recent");
                    }}
                    type="button"
                  >
                    重置筛选
                  </button>
                </div>
              </section>

              {exploreError ? (
                <p className="error-text">{exploreError}</p>
              ) : null}

              <section className="explore-summary-strip">
                <article className="frame summary-tile">
                  <span className="summary-label">公开内容</span>
                  <strong>{exploreTotalItems}</strong>
                  <p>当前可浏览的公开片段数量</p>
                </article>
                <article className="frame summary-tile">
                  <span className="summary-label">热门标签</span>
                  <strong>{exploreMeta?.popularTags.length ?? 0}</strong>
                  <p>用于快速切换主题方向</p>
                </article>
                <article className="frame summary-tile">
                  <span className="summary-label">热搜热度</span>
                  <strong>{hotKeywordVolume}</strong>
                  <p>当前热搜词累计出现次数</p>
                </article>
              </section>

              <section className="explore-grid">
                <article className="frame content-panel" ref={exploreFeedRef}>
                  <div className="panel-header">
                    <span>公共内容流</span>
                    <span>
                      第 {explorePage} / {exploreTotalPages} 页 · 共{" "}
                      {exploreTotalItems} 条
                    </span>
                  </div>

                  <section className="snippet-grid explore-cards">
                    {exploreLoading ? (
                      <p className="muted-empty">正在加载公开片段...</p>
                    ) : exploreSnippets.length === 0 ? (
                      <p className="muted-empty">
                        当前筛选条件下没有匹配内容。
                      </p>
                    ) : (
                      exploreSnippets.map((item) => (
                        <article
                          className="module-card frame inset-frame explore-card"
                          key={item.id}
                        >
                          <div className="feed-card-header">
                            <div className="feed-author">
                              <span className="feed-avatar" aria-hidden="true">
                                {item.authorDisplayName.slice(0, 1)}
                              </span>
                              <div>
                                <strong>{item.authorDisplayName}</strong>
                                <p>
                                  {new Date(
                                    item.createdAt,
                                  ).toLocaleDateString()}{" "}
                                  发布
                                </p>
                              </div>
                            </div>
                            <span className="status-chip status-current">
                              {item.language}
                            </span>
                          </div>
                          <button
                            className="card-title-button"
                            onClick={() => openExploreDetail(item)}
                            type="button"
                          >
                            {item.title}
                          </button>
                          <p className="explore-summary-text">{item.excerpt}</p>
                          <div className="tag-row">
                            {item.tags.map((tag) => (
                              <button
                                className={`tag-chip facet-chip ${exploreTag === tag ? "facet-chip-active" : ""}`}
                                key={`${item.id}-${tag}`}
                                onClick={() =>
                                  setExploreTag((current) =>
                                    current === tag ? "All" : tag,
                                  )
                                }
                                type="button"
                              >
                                {tag}
                              </button>
                            ))}
                          </div>
                          <div className="snippet-meta">
                            <span>{item.techCategory}</span>
                            <span>{item.difficulty}</span>
                            <span className="meta-with-icon">
                              <UiIcon name="heart" />
                              {item.starCount} 点赞
                            </span>
                            <span className="meta-with-icon">
                              <UiIcon name="bookmark" />
                              {item.favoriteCount} 收藏
                            </span>
                          </div>
                          <div className="feed-card-footer">
                            <span>
                              {item.techCategory} /{" "}
                              {difficultyLabel(item.difficulty)} /{" "}
                              {item.viewCount} 阅读
                            </span>
                            <button
                              className="text-link-button"
                              onClick={() => openExploreDetail(item)}
                              type="button"
                            >
                              查看详情
                            </button>
                          </div>
                          <div className="toolbar-actions">
                            <button
                              className={`ghost-button compact-action ${item.starred ? "compact-action-active" : ""}`}
                              disabled={toggleLoading === `star-${item.id}`}
                              onClick={() =>
                                void handleToggleExplore(item.id, "star")
                              }
                              type="button"
                            >
                              <span className="button-content">
                                <UiIcon name="heart" />
                                {toggleLoading === `star-${item.id}`
                                  ? "处理中..."
                                  : item.starred
                                    ? "已点赞"
                                    : "点赞"}
                              </span>
                            </button>
                            <button
                              className={`ghost-button compact-action ${item.favorited ? "compact-action-active" : ""}`}
                              disabled={toggleLoading === `favorite-${item.id}`}
                              onClick={() =>
                                void handleToggleExplore(item.id, "favorite")
                              }
                              type="button"
                            >
                              <span className="button-content">
                                <UiIcon name="bookmark" />
                                {toggleLoading === `favorite-${item.id}`
                                  ? "处理中..."
                                  : item.favorited
                                    ? "已收藏"
                                    : "收藏"}
                              </span>
                            </button>
                          </div>
                        </article>
                      ))
                    )}
                  </section>

                  {!exploreLoading && exploreSnippets.length > 0 ? (
                    <div className="pagination-bar" aria-label="内容分页导航">
                      <button
                        className="ghost-button compact-action"
                        disabled={explorePage === 1}
                        onClick={() =>
                          setExplorePage((current) => Math.max(1, current - 1))
                        }
                        type="button"
                      >
                        <span className="button-content">
                          <UiIcon name="chevronLeft" />
                          上一页
                        </span>
                      </button>

                      <div className="pagination-pages">
                        {Array.from(
                          { length: exploreTotalPages },
                          (_, index) => index + 1,
                        ).map((page) => (
                          <button
                            className={`pagination-page ${page === explorePage ? "pagination-page-active" : ""}`}
                            key={`explore-page-${page}`}
                            onClick={() => setExplorePage(page)}
                            type="button"
                          >
                            {page}
                          </button>
                        ))}
                      </div>

                      <button
                        className="ghost-button compact-action"
                        disabled={explorePage === exploreTotalPages}
                        onClick={() =>
                          setExplorePage((current) =>
                            Math.min(exploreTotalPages, current + 1),
                          )
                        }
                        type="button"
                      >
                        <span className="button-content">
                          下一页
                          <UiIcon name="chevronRight" />
                        </span>
                      </button>
                    </div>
                  ) : null}
                </article>

                <section className="explore-side-column">
                  <article className="frame content-panel">
                    <div className="panel-header">
                      <span>我的收藏</span>
                      <span>{token ? favoriteSnippets.length : 0} 条</span>
                    </div>

                    {!token ? (
                      <p className="muted-empty">
                        登录后可以同步你的收藏内容。
                      </p>
                    ) : favoritesLoading ? (
                      <p className="muted-empty">正在加载收藏内容...</p>
                    ) : favoriteSnippets.length === 0 ? (
                      <p className="muted-empty">
                        你还没有收藏，先从左侧内容流挑几个常用片段吧。
                      </p>
                    ) : (
                      <div className="timeline-list compact-list">
                        {favoriteSnippets.slice(0, 5).map((item) => (
                          <article
                            className="timeline-item"
                            key={`favorite-${item.id}`}
                          >
                            <div className="timeline-code">{item.language}</div>
                            <div>
                              <h4>{item.title}</h4>
                              <p>
                                {item.authorDisplayName} / {item.techCategory} /{" "}
                                {item.favoriteCount} 次收藏
                              </p>
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </article>

                  <article className="frame content-panel">
                    <div className="panel-header">
                      <span>推荐标签</span>
                      <span>{exploreMeta?.popularTags.length ?? 0} 个</span>
                    </div>

                    <div className="facet-cloud">
                      {(exploreMeta?.popularTags ?? [])
                        .slice(0, 8)
                        .map((item) => (
                          <button
                            className={`tag-chip facet-chip ${exploreTag === item.label ? "facet-chip-active" : ""}`}
                            key={`side-tag-${item.label}`}
                            onClick={() =>
                              setExploreTag((current) =>
                                current === item.label ? "All" : item.label,
                              )
                            }
                            type="button"
                          >
                            <span>{item.label}</span>
                            <span className="facet-count-badge">
                              {item.count}个
                            </span>
                          </button>
                        ))}
                    </div>
                  </article>

                  <article className="frame content-panel">
                    <div className="panel-header">
                      <span>今日热议</span>
                      <span>{featuredSnippets.length} 条</span>
                    </div>

                    <div className="timeline-list compact-list">
                      {featuredSnippets.length === 0 ? (
                        <p className="muted-empty">今天还没有热议内容</p>
                      ) : (
                        featuredSnippets.map((item) => (
                          <article
                            className="timeline-item"
                            key={`featured-${item.id}`}
                          >
                            <div className="timeline-code">
                              {item.starCount}
                            </div>
                            <div>
                              <h4>{item.title}</h4>
                              <p>
                                {item.authorDisplayName} / {item.language} /{" "}
                                {item.techCategory}
                              </p>
                            </div>
                          </article>
                        ))
                      )}
                    </div>
                  </article>
                </section>
              </section>
            </section>
          </section>
        )}

        {activePage === "exploreDetail" && (
          <section className="page-layout detail-page-layout">
            <section className="detail-main">
              <article className="frame content-panel detail-hero">
                <div className="panel-header">
                  <span>公开内容详情</span>
                  <span>
                    {exploreDetailSnippet
                      ? `ID ${exploreDetailSnippet.id}`
                      : "正在加载"}
                  </span>
                </div>

                <div className="hero-actions">
                  <button
                    className="ghost-button"
                    onClick={() => setActivePage("explore")}
                    type="button"
                  >
                    <span className="button-content">
                      <UiIcon name="chevronLeft" />
                      返回发现页
                    </span>
                  </button>
                  <button
                    className="ghost-button"
                    onClick={() => setActivePage("community")}
                    type="button"
                  >
                    去社区页
                  </button>
                </div>

                {exploreDetailLoading && !exploreDetailSnippet ? (
                  <p className="muted-empty">正在加载详情内容...</p>
                ) : exploreDetailSnippet ? (
                  <>
                    <div className="detail-article">
                      <div className="detail-article-header">
                        <div className="feed-author">
                          <span className="feed-avatar" aria-hidden="true">
                            {exploreDetailSnippet.authorDisplayName.slice(0, 1)}
                          </span>
                          <div>
                            <strong>
                              {exploreDetailSnippet.authorDisplayName}
                            </strong>
                            <p>
                              {new Date(
                                exploreDetailSnippet.createdAt,
                              ).toLocaleString()}{" "}
                              发布
                            </p>
                          </div>
                        </div>
                        <span className="status-chip status-current">
                          {exploreDetailSnippet.language}
                        </span>
                      </div>

                      <h2>{exploreDetailSnippet.title}</h2>
                      <p className="detail-lead">
                        {exploreDetailSnippet.description}
                      </p>

                      {exploreDetailSnippet.coverImageUrl ? (
                        <img
                          alt={exploreDetailSnippet.title}
                          className="detail-cover"
                          src={exploreDetailSnippet.coverImageUrl}
                        />
                      ) : null}

                      <div className="tag-row">
                        {exploreDetailSnippet.tags.map((tag) => (
                          <button
                            className={`tag-chip facet-chip ${exploreTag === tag ? "facet-chip-active" : ""}`}
                            key={`detail-tag-${tag}`}
                            onClick={() => {
                              setExploreTag(tag);
                              setActivePage("explore");
                            }}
                            type="button"
                          >
                            {tag}
                          </button>
                        ))}
                      </div>

                      <div className="snippet-meta">
                        <span>{exploreDetailSnippet.techCategory}</span>
                        <span>
                          {difficultyLabel(exploreDetailSnippet.difficulty)}
                        </span>
                        <span>{exploreDetailSnippet.viewCount} 阅读</span>
                        <span className="meta-with-icon">
                          <UiIcon name="heart" />
                          {exploreDetailSnippet.starCount} 点赞
                        </span>
                        <span className="meta-with-icon">
                          <UiIcon name="bookmark" />
                          {exploreDetailSnippet.favoriteCount} 收藏
                        </span>
                      </div>

                      <section className="detail-section">
                        <h3>适用场景</h3>
                        <p>{exploreDetailSnippet.usageScenario}</p>
                      </section>

                      <section className="detail-section">
                        <h3>正文说明</h3>
                        <div className="detail-richtext">
                          {detailContentBlocks.length === 0 ? (
                            <p>{exploreDetailSnippet.description}</p>
                          ) : (
                            detailContentBlocks.map((block, index) =>
                              block.startsWith("## ") ? (
                                <h4 key={`detail-block-${index}`}>
                                  {block.replace(/^##\s*/, "")}
                                </h4>
                              ) : (
                                <p key={`detail-block-${index}`}>{block}</p>
                              ),
                            )
                          )}
                        </div>
                      </section>

                      <section className="detail-section">
                        <div className="detail-code-header">
                          <h3>完整代码</h3>
                          <span>
                            {detailCodeFormatting
                              ? "代码渲染中..."
                              : detailCodeWasFormatted
                                ? `${exploreDetailSnippet.language} 已排版`
                                : `${exploreDetailSnippet.language} 原始代码`}
                          </span>
                        </div>
                        {highlightedDetailCode ? (
                          <div
                            className="explore-code-preview detail-code-block detail-code-highlighted"
                            dangerouslySetInnerHTML={{
                              __html: highlightedDetailCode,
                            }}
                          />
                        ) : (
                          <pre className="explore-code-preview detail-code-block">
                            <code>{formattedDetailCode}</code>
                          </pre>
                        )}
                      </section>

                      <div className="toolbar-actions">
                        <button
                          className={`ghost-button compact-action ${exploreDetailSnippet.starred ? "compact-action-active" : ""}`}
                          disabled={
                            toggleLoading === `star-${exploreDetailSnippet.id}`
                          }
                          onClick={() =>
                            void handleToggleExplore(
                              exploreDetailSnippet.id,
                              "star",
                            )
                          }
                          type="button"
                        >
                          <span className="button-content">
                            <UiIcon name="heart" />
                            {toggleLoading === `star-${exploreDetailSnippet.id}`
                              ? "处理中..."
                              : exploreDetailSnippet.starred
                                ? "已点赞"
                                : "点赞"}
                          </span>
                        </button>
                        <button
                          className={`ghost-button compact-action ${exploreDetailSnippet.favorited ? "compact-action-active" : ""}`}
                          disabled={
                            toggleLoading ===
                            `favorite-${exploreDetailSnippet.id}`
                          }
                          onClick={() =>
                            void handleToggleExplore(
                              exploreDetailSnippet.id,
                              "favorite",
                            )
                          }
                          type="button"
                        >
                          <span className="button-content">
                            <UiIcon name="bookmark" />
                            {toggleLoading ===
                            `favorite-${exploreDetailSnippet.id}`
                              ? "处理中..."
                              : exploreDetailSnippet.favorited
                                ? "已收藏"
                                : "收藏"}
                          </span>
                        </button>
                      </div>
                    </div>

                    <section className="frame content-panel detail-discussion-panel">
                      <div className="panel-header">
                        <span>内容讨论</span>
                        <span>{communityComments.length} 条评论</span>
                      </div>

                      {commentThreadSnippet ? (
                        <p className="muted-empty">
                          当前讨论内容：{commentThreadSnippet.title} /{" "}
                          {commentThreadSnippet.authorDisplayName}
                        </p>
                      ) : null}

                      <div className="timeline-list">
                        {communityCommentsLoading ? (
                          <p className="muted-empty">正在加载评论...</p>
                        ) : topLevelComments.length === 0 ? (
                          <p className="muted-empty">
                            这条内容还没有评论，欢迎留下第一条看法。
                          </p>
                        ) : (
                          topLevelComments.map((item) => (
                            <article
                              className="timeline-item"
                              key={`detail-comment-${item.id}`}
                            >
                              <div className="timeline-code">
                                {roleLabel(item.authorRole)}
                              </div>
                              <div>
                                <h4>{item.authorDisplayName}</h4>
                                <p>
                                  {new Date(item.createdAt).toLocaleString()}
                                </p>
                                <p>{item.content}</p>
                                <div className="timeline-actions">
                                  <button
                                    className={`ghost-button compact-action ${communityReplyTargetId === item.id ? "compact-action-active" : ""}`}
                                    onClick={() =>
                                      setCommunityReplyTargetId((current) =>
                                        current === item.id ? null : item.id,
                                      )
                                    }
                                    type="button"
                                  >
                                    <span className="button-content">
                                      <UiIcon name="reply" />
                                      {communityReplyTargetId === item.id
                                        ? "取消回复"
                                        : "回复"}
                                    </span>
                                  </button>
                                </div>
                                {communityComments
                                  .filter(
                                    (reply) =>
                                      reply.parentCommentId === item.id,
                                  )
                                  .map((reply) => (
                                    <div
                                      className="comment-reply"
                                      key={`detail-reply-${reply.id}`}
                                    >
                                      <h4>{reply.authorDisplayName}</h4>
                                      <p>
                                        {new Date(
                                          reply.createdAt,
                                        ).toLocaleString()}
                                      </p>
                                      <p>{reply.content}</p>
                                    </div>
                                  ))}
                              </div>
                            </article>
                          ))
                        )}
                      </div>

                      <div className="community-forms">
                        <label className="field">
                          <span>
                            {replyTarget
                              ? `回复 ${replyTarget.authorDisplayName}`
                              : "发表评论"}
                          </span>
                          <textarea
                            value={communityCommentText}
                            onChange={(event) =>
                              setCommunityCommentText(event.target.value)
                            }
                            placeholder={
                              replyTarget
                                ? "输入回复内容"
                                : "写下你对这段内容的看法"
                            }
                          />
                        </label>
                        {replyTarget ? (
                          <p className="muted-empty">
                            回复目标：{replyTarget.content}
                          </p>
                        ) : null}
                        <div className="toolbar-actions">
                          <button
                            className="primary-button"
                            disabled={communityActionLoading === "comment"}
                            onClick={handleCommunityCommentSubmit}
                            type="button"
                          >
                            <span className="button-content">
                              <UiIcon name="send" />
                              {communityActionLoading === "comment"
                                ? "发布中..."
                                : "发布评论"}
                            </span>
                          </button>
                        </div>
                      </div>
                    </section>
                  </>
                ) : (
                  <p className="muted-empty">
                    内容详情暂时不可用，请返回列表重新进入。
                  </p>
                )}
              </article>
            </section>

            <aside className="detail-side">
              <article className="frame content-panel">
                <div className="panel-header">
                  <span>内容信息</span>
                  <span>{exploreDetailSnippet?.language ?? "--"}</span>
                </div>
                <div className="timeline-list compact-list">
                  <article className="timeline-item">
                    <div className="timeline-code">作者</div>
                    <div>
                      <h4>{exploreDetailSnippet?.authorDisplayName ?? "--"}</h4>
                      <p>内容贡献者</p>
                    </div>
                  </article>
                  <article className="timeline-item">
                    <div className="timeline-code">发布时间</div>
                    <div>
                      <h4>
                        {exploreDetailSnippet?.createdAt
                          ? new Date(
                              exploreDetailSnippet.createdAt,
                            ).toLocaleDateString()
                          : "--"}
                      </h4>
                      <p>
                        {exploreDetailSnippet?.updatedAt
                          ? `最近更新：${new Date(exploreDetailSnippet.updatedAt).toLocaleDateString()}`
                          : "暂无更新记录"}
                      </p>
                    </div>
                  </article>
                  <article className="timeline-item">
                    <div className="timeline-code">状态</div>
                    <div>
                      <h4>
                        {visibilityLabel(
                          exploreDetailSnippet?.visibility ?? "PUBLIC",
                        )}
                      </h4>
                      <p>当前为社区可浏览内容</p>
                    </div>
                  </article>
                </div>
              </article>

              <article className="frame content-panel">
                <div className="panel-header">
                  <span>相关推荐</span>
                  <span>{featuredSnippets.length} 条</span>
                </div>
                <div className="timeline-list compact-list">
                  {featuredSnippets
                    .filter((item) => item.id !== exploreDetailSnippet?.id)
                    .slice(0, 3)
                    .map((item) => (
                      <button
                        className="history-row detail-related-button"
                        key={`detail-related-${item.id}`}
                        onClick={() => openExploreDetail(item)}
                        type="button"
                      >
                        <span>{item.title}</span>
                        <small>{item.language}</small>
                      </button>
                    ))}
                  {featuredSnippets.filter(
                    (item) => item.id !== exploreDetailSnippet?.id,
                  ).length === 0 ? (
                    <p className="muted-empty">暂无更多相关推荐</p>
                  ) : null}
                </div>
              </article>
              <article className="frame content-panel">
                <div className="panel-header">
                  <span>内容反馈</span>
                  <span>举报</span>
                </div>
                <div className="community-forms">
                  <label className="field">
                    <span>举报原因</span>
                    <textarea
                      value={communityReportReason}
                      onChange={(event) =>
                        setCommunityReportReason(event.target.value)
                      }
                      placeholder="请填写举报原因，管理员会在后台审核处理"
                    />
                  </label>
                  <div className="toolbar-actions">
                    <button
                      className="ghost-button"
                      disabled={communityActionLoading === "report"}
                      onClick={handleCommunityReportSubmit}
                      type="button"
                    >
                      <span className="button-content">
                        <UiIcon name="flag" />
                        {communityActionLoading === "report"
                          ? "提交中..."
                          : "提交举报"}
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            </aside>
          </section>
        )}

        {activePage === "community" && (
          <section className="page-layout community-layout">
            <section className="community-main">
              <section className="hero-panel frame compact-hero">
                <p className="section-kicker">社区广场</p>
                <h2>浏览最新评论和热门讨论</h2>
                <p className="hero-text">
                  这里集中展示全站最新评论、活跃讨论和作者动态。具体评论、回复与举报会在内容详情页处理，社区页主要用于浏览趋势和发现热点。
                </p>

                <div className="hero-actions">
                  <button
                    className="primary-button"
                    onClick={() => setActivePage("explore")}
                    type="button"
                  >
                    去发现内容
                  </button>
                  <button
                    className="ghost-button"
                    onClick={() => void loadCommunity(token)}
                    type="button"
                  >
                    <span className="button-content">
                      <UiIcon name="refresh" />
                      刷新社区
                    </span>
                  </button>
                </div>
              </section>

              {communityError ? (
                <p className="error-text">{communityError}</p>
              ) : null}

              <section className="admin-stats-grid community-overview-grid">
                <article className="frame stat-box community-overview-card">
                  <span className="stat-label">最新评论</span>
                  <strong>{communityFeed?.recentComments.length ?? 0}</strong>
                  <p>刚刚加入讨论的评论和回复</p>
                </article>
                <article className="frame stat-box community-overview-card">
                  <span className="stat-label">活跃讨论</span>
                  <strong>
                    {communityFeed?.activeDiscussions.length ?? 0}
                  </strong>
                  <p>评论互动最集中的公开内容</p>
                </article>
                <article className="frame stat-box community-overview-card">
                  <span className="stat-label">热门片段</span>
                  <strong>
                    {communityLeaderboard?.topSnippets.length ?? 0}
                  </strong>
                  <p>由点赞和收藏沉淀出的社区热门内容</p>
                </article>
              </section>

              <section className="community-grid">
                <article className="frame content-panel">
                  <div className="panel-header">
                    <span>最新评论流</span>
                    <span>{communityFeed?.recentComments.length ?? 0} 条</span>
                  </div>
                  <div className="timeline-list">
                    {communityLoading ? (
                      <p className="muted-empty">正在加载社区动态...</p>
                    ) : (communityFeed?.recentComments.length ?? 0) === 0 ? (
                      <p className="muted-empty">暂时还没有最新评论</p>
                    ) : (
                      communityFeed?.recentComments.map((item) => {
                        const target =
                          communitySnippets.find(
                            (snippet) => snippet.id === item.snippetId,
                          ) ??
                          communityLeaderboard?.topSnippets.find(
                            (snippet) => snippet.id === item.snippetId,
                          ) ??
                          communityFeed?.activeDiscussions.find(
                            (snippet) => snippet.id === item.snippetId,
                          );

                        return (
                          <article
                            className="timeline-item"
                            key={`community-feed-${item.commentId}`}
                          >
                            <div className="timeline-code">
                              {roleLabel(item.commenterRole)}
                            </div>
                            <div>
                              <h4>{item.snippetTitle}</h4>
                              <p>
                                {item.commenterDisplayName} 评论了{" "}
                                {item.snippetAuthorDisplayName} 的内容
                              </p>
                              <p>{item.content}</p>
                              <div className="feed-card-footer">
                                <span>
                                  {item.snippetLanguage} /{" "}
                                  {new Date(item.createdAt).toLocaleString()}
                                </span>
                                {target ? (
                                  <button
                                    className="text-link-button"
                                    onClick={() => openExploreDetail(target)}
                                    type="button"
                                  >
                                    查看详情
                                  </button>
                                ) : null}
                              </div>
                            </div>
                          </article>
                        );
                      })
                    )}
                  </div>
                </article>

                <article className="frame content-panel">
                  <div className="panel-header">
                    <span>热门讨论</span>
                    <span>
                      {communityFeed?.activeDiscussions.length ?? 0} 条
                    </span>
                  </div>
                  <div className="signal-grid">
                    {(communityFeed?.activeDiscussions ?? []).map((item) => (
                      <button
                        className="signal-card community-signal-card"
                        key={`community-active-${item.id}`}
                        onClick={() => openExploreDetail(item)}
                        type="button"
                      >
                        <h3>{item.title}</h3>
                        <div className="hot-discussion-meta">
                          <span className="status-chip status-current hot-discussion-chip">
                            {item.language}
                          </span>
                          <span className="phase-code hot-discussion-views">
                            {item.viewCount} 阅读
                          </span>
                        </div>
                        <p>{item.excerpt}</p>
                        <div className="tag-row">
                          {item.tags.slice(0, 3).map((tag) => (
                            <span
                              className="tag"
                              key={`community-active-${item.id}-${tag}`}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </button>
                    ))}
                    {(communityFeed?.activeDiscussions.length ?? 0) === 0 ? (
                      <p className="muted-empty">
                        当前还没有形成明显的讨论热点。
                      </p>
                    ) : null}
                  </div>
                </article>

                <section className="community-side">
                  <article className="frame content-panel">
                    <div className="panel-header">
                      <span>热门片段</span>
                      <span>
                        {communityLeaderboard?.topSnippets.length ?? 0} 条上榜
                      </span>
                    </div>
                    <div className="timeline-list compact-list">
                      {(communityLeaderboard?.topSnippets ?? []).map((item) => (
                        <button
                          className="history-row detail-related-button"
                          key={`rank-${item.id}`}
                          onClick={() => openExploreDetail(item)}
                          type="button"
                        >
                          <span>{item.title}</span>
                          <small>
                            {item.starCount} 点赞 / {item.favoriteCount} 收藏
                          </small>
                        </button>
                      ))}
                    </div>
                  </article>

                  <article className="frame content-panel">
                    <div className="panel-header">
                      <span>活跃作者</span>
                      <span>
                        {communityLeaderboard?.topAuthors.length ?? 0} 位
                      </span>
                    </div>
                    <div className="timeline-list compact-list">
                      {(communityLeaderboard?.topAuthors ?? []).map((item) => (
                        <article
                          className="timeline-item"
                          key={`author-${item.displayName}`}
                        >
                          <div className="timeline-code">{item.totalStars}</div>
                          <div>
                            <h4>{item.displayName}</h4>
                            <p>{item.publicSnippetCount} 条公开片段</p>
                          </div>
                        </article>
                      ))}
                    </div>
                  </article>
                </section>
              </section>
            </section>
          </section>
        )}

        {activePage === "admin" && (
          <section className="page-layout admin-layout">
            {user?.role !== "ADMIN" ? (
              <article className="frame content-panel">
                <div className="panel-header">
                  <span>管理后台</span>
                  <span>权限受限</span>
                </div>
                <p className="muted-empty">
                  当前账号没有后台权限，请使用管理员账号登录。
                </p>
              </article>
            ) : (
              <>
                <section className="hero-panel frame compact-hero">
                  <p className="section-kicker">后台运营</p>
                  <h2>社区管理后台</h2>
                  <p className="hero-text">
                    查看平台概况、发布公告、处理举报和审核记录，维护社区内容秩序与日常运营。
                  </p>

                  <div className="hero-actions">
                    <button
                      className="primary-button"
                      onClick={() => token && void loadAdminPanel(token)}
                      type="button"
                    >
                      <span className="button-content">
                        <UiIcon name="refresh" />
                        刷新后台数据
                      </span>
                    </button>
                    <button
                      className="ghost-button"
                      onClick={() => setActivePage("community")}
                      type="button"
                    >
                      查看社区广场
                    </button>
                  </div>
                </section>

                {communityError ? (
                  <p className="error-text">{communityError}</p>
                ) : null}

                <section className="admin-grid">
                  <article className="frame content-panel">
                    <div className="panel-header">
                      <span>平台概况</span>
                      <span>{adminLoading ? "加载中..." : "实时数据"}</span>
                    </div>

                    <div className="stats-grid admin-stats-grid">
                      <article className="stat-box frame">
                        <span className="stat-label">用户数</span>
                        <strong>{adminOverview?.totalUsers ?? 0}</strong>
                        <p>当前注册账号总量</p>
                      </article>
                      <article className="stat-box frame">
                        <span className="stat-label">公开片段</span>
                        <strong>
                          {adminOverview?.totalPublicSnippets ?? 0}
                        </strong>
                        <p>社区可浏览内容</p>
                      </article>
                      <article className="stat-box frame">
                        <span className="stat-label">待审核</span>
                        <strong>{adminOverview?.pendingReports ?? 0}</strong>
                        <p>等待处理的举报</p>
                      </article>
                      <article className="stat-box frame">
                        <span className="stat-label">评论数</span>
                        <strong>{adminOverview?.totalComments ?? 0}</strong>
                        <p>累计讨论记录</p>
                      </article>
                      <article className="stat-box frame">
                        <span className="stat-label">收藏数</span>
                        <strong>{adminOverview?.totalFavorites ?? 0}</strong>
                        <p>用户收藏行为</p>
                      </article>
                      <article className="stat-box frame">
                        <span className="stat-label">点赞数</span>
                        <strong>{adminOverview?.totalStars ?? 0}</strong>
                        <p>社区热度反馈</p>
                      </article>
                      <article className="stat-box frame">
                        <span className="stat-label">公告数</span>
                        <strong>
                          {adminOverview?.activeAnnouncements ?? 0}
                        </strong>
                        <p>当前有效公告</p>
                      </article>
                    </div>
                  </article>

                  <article className="frame content-panel">
                    <div className="panel-header">
                      <span>
                        {editingAnnouncementId === null
                          ? "发布公告"
                          : "编辑公告"}
                      </span>
                      <span>
                        {editingAnnouncementId === null
                          ? "管理员操作"
                          : `公告 #${editingAnnouncementId}`}
                      </span>
                    </div>

                    <div className="community-forms">
                      <label className="field">
                        <span>公告标题</span>
                        <input
                          value={announcementTitle}
                          onChange={(event) =>
                            setAnnouncementTitle(event.target.value)
                          }
                          type="text"
                        />
                      </label>
                      <label className="field">
                        <span>公告级别</span>
                        <select
                          value={announcementLevel}
                          onChange={(event) =>
                            setAnnouncementLevel(event.target.value)
                          }
                        >
                          <option value="INFO">INFO</option>
                          <option value="WARNING">WARNING</option>
                          <option value="ALERT">ALERT</option>
                        </select>
                      </label>
                      <label className="field">
                        <span>公告内容</span>
                        <textarea
                          value={announcementContent}
                          onChange={(event) =>
                            setAnnouncementContent(event.target.value)
                          }
                        />
                      </label>
                      <div className="toolbar-actions">
                        {editingAnnouncementId !== null ? (
                          <button
                            className="ghost-button"
                            onClick={resetAnnouncementForm}
                            type="button"
                          >
                            取消编辑
                          </button>
                        ) : null}
                        <button
                          className="primary-button"
                          disabled={communityActionLoading === "announcement"}
                          onClick={handleAnnouncementSave}
                          type="button"
                        >
                          {communityActionLoading === "announcement"
                            ? editingAnnouncementId === null
                              ? "发布中..."
                              : "保存中..."
                            : editingAnnouncementId === null
                              ? "发布公告"
                              : "保存修改"}
                        </button>
                      </div>
                    </div>
                  </article>

                  <article className="frame content-panel">
                    <div className="panel-header">
                      <span>公告列表</span>
                      <span>{adminAnnouncements.length} 条</span>
                    </div>

                    <div className="timeline-list compact-list">
                      {adminAnnouncements.map((item) => (
                        <article
                          className="timeline-item"
                          key={`admin-announcement-${item.id}`}
                        >
                          <div className="timeline-code">
                            {item.active ? item.level : "撤回"}
                          </div>
                          <div>
                            <h4>{item.title}</h4>
                            <p>
                              {item.authorDisplayName} /{" "}
                              {new Date(item.createdAt).toLocaleString()}
                            </p>
                            <p>{item.content}</p>
                            <p>
                              {item.active
                                ? "当前生效"
                                : `已于 ${item.revokedAt ? new Date(item.revokedAt).toLocaleString() : "未知时间"} 撤回`}
                              {" / "}
                              最后更新：
                              {new Date(item.updatedAt).toLocaleString()}
                            </p>
                          </div>
                          <div className="toolbar-actions">
                            <button
                              className="ghost-button"
                              onClick={() => startAnnouncementEdit(item)}
                              type="button"
                            >
                              编辑
                            </button>
                            <button
                              className="ghost-button"
                              disabled={
                                !item.active ||
                                communityActionLoading ===
                                  `announcement-revoke-${item.id}`
                              }
                              onClick={() =>
                                void handleAnnouncementRevoke(item.id)
                              }
                              type="button"
                            >
                              {communityActionLoading ===
                              `announcement-revoke-${item.id}`
                                ? "撤回中..."
                                : "撤回"}
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  </article>

                  <article className="frame content-panel">
                    <div className="panel-header">
                      <span>审核队列</span>
                      <span>
                        {adminOverview?.totalReports ?? communityReports.length}{" "}
                        条举报
                      </span>
                    </div>

                    <div className="report-filter-bar">
                      {[
                        {
                          value: "PENDING",
                          label: "待审核",
                          count: adminOverview?.pendingReports ?? 0,
                        },
                        {
                          value: "RESOLVED",
                          label: "已通过",
                          count: adminOverview?.resolvedReports ?? 0,
                        },
                        {
                          value: "REJECTED",
                          label: "已驳回",
                          count: adminOverview?.rejectedReports ?? 0,
                        },
                        {
                          value: "ALL",
                          label: "全部",
                          count:
                            adminOverview?.totalReports ??
                            communityReports.length,
                        },
                      ].map((item) => (
                        <button
                          key={item.value}
                          className={`report-filter-chip ${communityReportFilter === item.value ? "report-filter-chip-active" : ""}`}
                          onClick={() => setCommunityReportFilter(item.value)}
                          type="button"
                        >
                          <span>{item.label}</span>
                          <strong>{item.count}</strong>
                        </button>
                      ))}
                    </div>

                    <div className="report-queue">
                      {communityReportsLoading ? (
                        <p className="muted-empty">正在加载举报记录...</p>
                      ) : communityReports.length === 0 ? (
                        <p className="muted-empty">
                          当前筛选条件下没有举报记录。
                        </p>
                      ) : (
                        communityReports.map((item) => (
                          <article
                            className={`report-card ${adminSelectedReportId === item.id ? "report-card-active" : ""}`}
                            key={`admin-report-${item.id}`}
                          >
                            <div className="report-card-head">
                              <div className="report-card-copy">
                                <div className="report-card-title-row">
                                  <span
                                    className={`report-status-pill report-status-${item.status.toLowerCase()}`}
                                  >
                                    {reportStatusLabel(item.status)}
                                  </span>
                                  <span className="report-meta-chip">
                                    {item.snippetLanguage}
                                  </span>
                                  <span className="report-meta-chip">
                                    {item.snippetTechCategory}
                                  </span>
                                  <span className="report-meta-chip">
                                    {visibilityLabel(item.snippetVisibility)}
                                  </span>
                                </div>
                                <h4>{item.snippetTitle}</h4>
                                <p>{item.reason}</p>
                              </div>
                              <button
                                className="ghost-button report-detail-button"
                                onClick={() => openAdminReport(item)}
                                type="button"
                              >
                                查看详情
                              </button>
                            </div>

                            <div className="report-card-footer">
                              <span>{item.reporterDisplayName}</span>
                              <span>
                                {new Date(item.createdAt).toLocaleString()}
                              </span>
                              <span>
                                内容作者：{item.snippetAuthorDisplayName}
                              </span>
                              {item.reviewerDisplayName ? (
                                <span>审核人：{item.reviewerDisplayName}</span>
                              ) : null}
                            </div>
                          </article>
                        ))
                      )}
                    </div>
                  </article>
                </section>

                {adminSelectedReport ? (
                  <div
                    aria-modal="true"
                    className="report-drawer-backdrop"
                    onClick={closeAdminReport}
                    role="dialog"
                  >
                    <aside
                      className="report-drawer frame"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <div className="report-drawer-header">
                        <div>
                          <p className="section-kicker">举报详情</p>
                          <h3>{adminSelectedReport.snippetTitle}</h3>
                        </div>
                        <button
                          className="ghost-button"
                          onClick={closeAdminReport}
                          type="button"
                        >
                          关闭
                        </button>
                      </div>

                      <div className="report-drawer-meta">
                        <article className="report-detail-card">
                          <span className="summary-label">处理状态</span>
                          <strong>
                            {reportStatusLabel(adminSelectedReport.status)}
                          </strong>
                          <p>
                            提交于：
                            {new Date(
                              adminSelectedReport.createdAt,
                            ).toLocaleString()}
                          </p>
                          {adminSelectedReport.reviewedAt ? (
                            <p>
                              处理于：
                              {new Date(
                                adminSelectedReport.reviewedAt,
                              ).toLocaleString()}
                            </p>
                          ) : null}
                        </article>
                        <article className="report-detail-card">
                          <span className="summary-label">举报人</span>
                          <strong>
                            {adminSelectedReport.reporterDisplayName}
                          </strong>
                          <p>{adminSelectedReport.reporterEmail}</p>
                          <p>
                            内容作者：
                            {adminSelectedReport.snippetAuthorDisplayName}
                          </p>
                        </article>
                        <article className="report-detail-card">
                          <span className="summary-label">内容信息</span>
                          <strong>{adminSelectedReport.snippetLanguage}</strong>
                          <p>
                            {adminSelectedReport.snippetTechCategory} /{" "}
                            {visibilityLabel(
                              adminSelectedReport.snippetVisibility,
                            )}
                          </p>
                          <p>
                            {adminSelectedReport.snippetExcerpt ||
                              "内容摘要暂未填写。"}
                          </p>
                        </article>
                        <article className="report-detail-card">
                          <span className="summary-label">历史备注</span>
                          <strong>
                            {adminSelectedReport.reviewerDisplayName ||
                              "尚未处理"}
                          </strong>
                          <p>
                            {adminSelectedReport.reviewNote || "暂无审核备注。"}
                          </p>
                        </article>
                      </div>

                      <article className="report-detail-card">
                        <span className="summary-label">举报原因</span>
                        <p>{adminSelectedReport.reason}</p>
                      </article>

                      <label className="field">
                        <span>审核备注</span>
                        <textarea
                          placeholder="填写处理说明，便于后续追踪"
                          rows={5}
                          value={adminReviewNote}
                          onChange={(event) =>
                            setAdminReviewNote(event.target.value)
                          }
                        />
                      </label>

                      <div className="report-drawer-actions">
                        <button
                          className="ghost-button"
                          onClick={() => {
                            closeAdminReport();
                            openExploreDetailById(
                              adminSelectedReport.snippetId,
                            );
                          }}
                          type="button"
                        >
                          查看内容详情
                        </button>
                        <div className="report-review-actions">
                          <button
                            className="ghost-button"
                            disabled={
                              communityActionLoading ===
                              `review-${adminSelectedReport.id}`
                            }
                            onClick={() =>
                              void handleCommunityReportReview(
                                adminSelectedReport.id,
                                "REJECTED",
                              )
                            }
                            type="button"
                          >
                            驳回举报
                          </button>
                          <button
                            className="primary-button"
                            disabled={
                              communityActionLoading ===
                              `review-${adminSelectedReport.id}`
                            }
                            onClick={() =>
                              void handleCommunityReportReview(
                                adminSelectedReport.id,
                                "RESOLVED",
                              )
                            }
                            type="button"
                          >
                            通过处理
                          </button>
                        </div>
                      </div>
                    </aside>
                  </div>
                ) : null}
              </>
            )}
          </section>
        )}

        {activePage === "dashboard" && token && (
          <section className="page-layout dashboard-layout">
            <aside className="sidebar frame">
              <div className="panel-header">
                <span>当前账号</span>
                <span>{roleLabel(user?.role ?? "USER")}</span>
              </div>

              <div className="summary-box inset-frame">
                <span className="summary-label">账号信息</span>
                <p>{user?.displayName}</p>
                <p>{user?.email}</p>
              </div>

              <nav className="sidebar-nav">
                <button
                  className="sidebar-link sidebar-link-active"
                  onClick={() => setActivePage("dashboard")}
                  type="button"
                >
                  工作台首页
                </button>
                <button
                  className="sidebar-link"
                  onClick={() => setActivePage("explore")}
                  type="button"
                >
                  去发现页
                </button>
                <button
                  className="sidebar-link"
                  onClick={() => setActivePage("community")}
                  type="button"
                >
                  去社区页
                </button>
                {user?.role === "ADMIN" ? (
                  <button
                    className="sidebar-link"
                    onClick={() => setActivePage("admin")}
                    type="button"
                  >
                    管理后台
                  </button>
                ) : null}
                <button
                  className="sidebar-link"
                  onClick={() => setActivePage("snippets")}
                  type="button"
                >
                  我的片段
                </button>
                <button
                  className="sidebar-link"
                  onClick={() => setActivePage("profile")}
                  type="button"
                >
                  个人中心
                </button>
              </nav>
            </aside>

            <section className="dashboard-main">
              <section className="hero-panel frame compact-hero">
                <div className="hero-copy">
                  <p className="section-kicker">个人工作台</p>
                  <h2>工作台首页</h2>
                  <p className="hero-text">
                    查看个人摘要、最近活动和常用入口，快速进入片段管理、社区浏览和个人资料维护。
                  </p>

                  <div className="hero-actions">
                    <button
                      className="ghost-button"
                      onClick={() => setActivePage("explore")}
                      type="button"
                    >
                      浏览发现页
                    </button>
                    <button
                      className="ghost-button"
                      onClick={() => setActivePage("community")}
                      type="button"
                    >
                      浏览社区页
                    </button>
                    {user?.role === "ADMIN" ? (
                      <button
                        className="ghost-button"
                        onClick={() => setActivePage("admin")}
                        type="button"
                      >
                        打开管理后台
                      </button>
                    ) : null}
                    <button
                      className="primary-button"
                      onClick={() => setActivePage("snippets")}
                      type="button"
                    >
                      管理我的片段
                    </button>
                    <button
                      className="ghost-button"
                      onClick={() => setActivePage("profile")}
                      type="button"
                    >
                      编辑个人资料
                    </button>
                    <button
                      className="ghost-button"
                      onClick={() => void loadDashboard(token)}
                      type="button"
                    >
                      <span className="button-content">
                        <UiIcon name="refresh" />
                        刷新摘要
                      </span>
                    </button>
                  </div>
                </div>
              </section>

              <section className="stats-grid">
                <article className="stat-box frame">
                  <span className="stat-label">全部片段</span>
                  <strong>
                    {dashboardLoading ? "--" : (dashboard?.totalSnippets ?? 0)}
                  </strong>
                  <p>你的代码沉淀总量</p>
                </article>
                <article className="stat-box frame">
                  <span className="stat-label">公开</span>
                  <strong>
                    {dashboardLoading ? "--" : (dashboard?.publicSnippets ?? 0)}
                  </strong>
                  <p>已进入社区内容流</p>
                </article>
                <article className="stat-box frame">
                  <span className="stat-label">草稿</span>
                  <strong>
                    {dashboardLoading ? "--" : (dashboard?.draftSnippets ?? 0)}
                  </strong>
                  <p>仍在编辑中的内容</p>
                </article>
              </section>

              <section className="frame content-panel">
                <div className="panel-header">
                  <span>最近动态</span>
                  <span>{dashboard?.recentActivities.length ?? 0} 条</span>
                </div>

                <div className="timeline-list">
                  {(dashboard?.recentActivities ?? []).map((item) => (
                    <article
                      className="timeline-item"
                      key={`${item.title}-${item.updatedAt}`}
                    >
                      <div className="timeline-code">{item.language}</div>
                      <div>
                        <h4>{item.title}</h4>
                        <p>
                          {visibilityLabel(item.visibility)} /{" "}
                          {new Date(item.updatedAt).toLocaleString()}
                        </p>
                      </div>
                    </article>
                  ))}
                  {!dashboardLoading &&
                  (dashboard?.recentActivities.length ?? 0) === 0 ? (
                    <p className="muted-empty">你最近还没有新的片段更新。</p>
                  ) : null}
                </div>
              </section>
            </section>
          </section>
        )}

        {activePage === "snippets" && token && (
          <section className="page-layout snippets-layout">
            <section className="frame filters-panel">
              <div className="panel-header">
                <span>筛选条件</span>
                <span>{snippets.length} 条结果</span>
              </div>

              <div className="filters-grid">
                <label className="field">
                  <span>关键词</span>
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="例如：JWT / 导出 / 搜索"
                    type="search"
                  />
                </label>

                <label className="field">
                  <span>语言</span>
                  <select
                    value={language}
                    onChange={(event) => setLanguage(event.target.value)}
                  >
                    <option value="All">全部</option>
                    <option>Java</option>
                    <option>TypeScript</option>
                    <option>Python</option>
                    <option>CSS</option>
                    <option>SQL</option>
                  </select>
                </label>

                <label className="field">
                  <span>可见性</span>
                  <select
                    value={visibility}
                    onChange={(event) => setVisibility(event.target.value)}
                  >
                    <option value="All">全部</option>
                    <option value="PUBLIC">公开</option>
                    <option value="DRAFT">草稿</option>
                  </select>
                </label>
              </div>

              <div className="summary-box inset-frame">
                <span className="summary-label">当前状态</span>
                <p>当前片段：{selectedSnippet?.title ?? "尚未选择片段"}</p>
                <p>已加载版本：{selectedVersions.length}</p>
                <p>右侧可以继续编辑、保存草稿、发布内容或恢复历史版本。</p>
              </div>
            </section>

            <section className="snippet-main">
              <section className="snippet-toolbar frame">
                <div className="toolbar-left">
                  <p className="section-kicker">片段管理</p>
                  <h3>我的代码片段</h3>
                </div>
                <div className="toolbar-actions">
                  <button
                    className="primary-button"
                    onClick={() => {
                      setSelectedSnippetId(null);
                      setSelectedSnippet(null);
                      setSelectedVersions([]);
                      setSnippetForm(emptySnippetForm);
                    }}
                    type="button"
                  >
                    新建草稿
                  </button>
                  <button
                    className="ghost-button"
                    onClick={() =>
                      void loadSnippets(
                        token,
                        deferredSearch,
                        language,
                        visibility,
                      )
                    }
                    type="button"
                  >
                    <span className="button-content">
                      <UiIcon name="refresh" />
                      刷新列表
                    </span>
                  </button>
                </div>
              </section>

              {snippetError ? (
                <p className="error-text">{snippetError}</p>
              ) : null}

              <section className="detail-grid">
                <article className="frame content-panel">
                  <div className="panel-header">
                    <span>{selectedSnippet ? "片段编辑器" : "新建片段"}</span>
                    <span>
                      {selectedSnippet ? `ID ${selectedSnippet.id}` : "未保存"}
                    </span>
                  </div>

                  <div className="editor-grid">
                    <label className="field">
                      <span>标题</span>
                      <input
                        value={snippetForm.title}
                        onChange={(event) =>
                          setSnippetForm((current) => ({
                            ...current,
                            title: event.target.value,
                          }))
                        }
                        type="text"
                      />
                    </label>
                    <label className="field">
                      <span>语言</span>
                      <select
                        value={snippetForm.language}
                        onChange={(event) =>
                          setSnippetForm((current) => ({
                            ...current,
                            language: event.target.value,
                          }))
                        }
                      >
                        <option>Java</option>
                        <option>TypeScript</option>
                        <option>Python</option>
                        <option>CSS</option>
                        <option>SQL</option>
                      </select>
                    </label>
                    <label className="field">
                      <span>分类</span>
                      <input
                        value={snippetForm.techCategory}
                        onChange={(event) =>
                          setSnippetForm((current) => ({
                            ...current,
                            techCategory: event.target.value,
                          }))
                        }
                        type="text"
                      />
                    </label>
                    <label className="field">
                      <span>可见性</span>
                      <select
                        value={snippetForm.visibility}
                        onChange={(event) =>
                          setSnippetForm((current) => ({
                            ...current,
                            visibility: event.target.value,
                          }))
                        }
                      >
                        <option value="PUBLIC">公开</option>
                        <option value="DRAFT">草稿</option>
                      </select>
                    </label>
                    <label className="field">
                      <span>难度</span>
                      <select
                        value={snippetForm.difficulty}
                        onChange={(event) =>
                          setSnippetForm((current) => ({
                            ...current,
                            difficulty: event.target.value,
                          }))
                        }
                      >
                        <option value="BEGINNER">入门</option>
                        <option value="INTERMEDIATE">中级</option>
                        <option value="ADVANCED">高级</option>
                      </select>
                    </label>
                    <label className="field">
                      <span>标签</span>
                      <input
                        value={snippetForm.tags}
                        onChange={(event) =>
                          setSnippetForm((current) => ({
                            ...current,
                            tags: event.target.value,
                          }))
                        }
                        placeholder="例如：spring,jwt,security"
                        type="text"
                      />
                    </label>
                    <label className="field">
                      <span>简介</span>
                      <textarea
                        value={snippetForm.description}
                        onChange={(event) =>
                          setSnippetForm((current) => ({
                            ...current,
                            description: event.target.value,
                          }))
                        }
                      />
                    </label>
                    <label className="field">
                      <span>摘要</span>
                      <textarea
                        value={snippetForm.excerpt}
                        onChange={(event) =>
                          setSnippetForm((current) => ({
                            ...current,
                            excerpt: event.target.value,
                          }))
                        }
                        placeholder="用于列表页展示的简短摘要"
                      />
                    </label>
                    <label className="field">
                      <span>适用场景</span>
                      <textarea
                        value={snippetForm.usageScenario}
                        onChange={(event) =>
                          setSnippetForm((current) => ({
                            ...current,
                            usageScenario: event.target.value,
                          }))
                        }
                      />
                    </label>
                    <label className="field">
                      <span>封面图链接</span>
                      <input
                        value={snippetForm.coverImageUrl}
                        onChange={(event) =>
                          setSnippetForm((current) => ({
                            ...current,
                            coverImageUrl: event.target.value,
                          }))
                        }
                        placeholder="可选，用于详情页顶部展示"
                        type="text"
                      />
                    </label>
                  </div>

                  <label className="field">
                    <span>正文内容</span>
                    <textarea
                      value={snippetForm.contentMarkdown}
                      onChange={(event) =>
                        setSnippetForm((current) => ({
                          ...current,
                          contentMarkdown: event.target.value,
                        }))
                      }
                      placeholder="支持 Markdown，用于详情页完整正文展示"
                    />
                  </label>

                  <label className="field">
                    <span>代码内容</span>
                    <textarea
                      className="code-area"
                      value={snippetForm.codeContent}
                      onChange={(event) =>
                        setSnippetForm((current) => ({
                          ...current,
                          codeContent: event.target.value,
                        }))
                      }
                    />
                  </label>

                  <div className="hero-actions">
                    {selectedSnippet ? (
                      <>
                        <button
                          className="primary-button"
                          disabled={updateLoading || detailLoading}
                          onClick={() => void handleUpdateSnippet("PUBLIC")}
                          type="button"
                        >
                          {updateLoading
                            ? "处理中..."
                            : snippetPrimaryActionLabelResolved}
                        </button>
                        {snippetVisibility !== "PUBLIC" ? (
                          <button
                            className="ghost-button"
                            disabled={updateLoading || detailLoading}
                            onClick={() => void handleUpdateSnippet()}
                            type="button"
                          >
                            {updateLoading
                              ? "处理中..."
                              : snippetCurrentActionLabelResolved}
                          </button>
                        ) : null}
                        <button
                          className="ghost-button"
                          disabled={updateLoading || detailLoading}
                          onClick={() =>
                            void handleUpdateSnippet(
                              snippetAlternativeActionResolved.visibility,
                            )
                          }
                          type="button"
                        >
                          {updateLoading
                            ? "处理中..."
                            : snippetAlternativeActionResolved.label}
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="primary-button"
                          disabled={createLoading}
                          onClick={() => void handleCreateSnippet("PUBLIC")}
                          type="button"
                        >
                          {createLoading ? "处理中..." : "发布内容"}
                        </button>
                        <button
                          className="ghost-button"
                          disabled={createLoading}
                          onClick={() => void handleCreateSnippet()}
                          type="button"
                        >
                          {createLoading
                            ? "处理中..."
                            : snippetCurrentActionLabelResolved}
                        </button>
                        <button
                          className="ghost-button"
                          disabled={createLoading}
                          onClick={() =>
                            void handleCreateSnippet(
                              snippetAlternativeActionResolved.visibility,
                            )
                          }
                          type="button"
                        >
                          {createLoading
                            ? "处理中..."
                            : snippetAlternativeActionResolved.label}
                        </button>
                      </>
                    )}
                    {selectedSnippet ? (
                      <button
                        className="ghost-button"
                        onClick={() =>
                          void loadSnippetDetailBundle(
                            token,
                            selectedSnippet.id,
                          )
                        }
                        type="button"
                      >
                        放弃修改并刷新
                      </button>
                    ) : null}
                    {selectedSnippet ? (
                      <button
                        className="ghost-button"
                        disabled={deleteLoading}
                        onClick={handleDeleteSnippet}
                        type="button"
                      >
                        {deleteLoading ? "删除中..." : "删除片段"}
                      </button>
                    ) : null}
                  </div>
                </article>

                <article className="frame content-panel">
                  <div className="panel-header">
                    <span>版本记录</span>
                    <span>{selectedVersions.length} 条</span>
                  </div>

                  {detailLoading ? (
                    <p className="muted-empty">正在加载片段详情...</p>
                  ) : selectedSnippet ? (
                    <div className="timeline-list">
                      {selectedVersions.map((version, index) => (
                        <article className="timeline-item" key={version.id}>
                          <div className="timeline-code">
                            v{version.versionNumber}
                          </div>
                          <div>
                            <div className="version-title-row">
                              <h4>{version.title}</h4>
                              {index === 0 ? (
                                <span className="status-chip status-current">
                                  当前版本
                                </span>
                              ) : null}
                            </div>
                            <p>
                              {visibilityLabel(version.visibility)} /{" "}
                              {version.language} /{" "}
                              {new Date(version.createdAt).toLocaleString()}
                            </p>
                            <p>
                              {version.description || "该版本没有填写简介。"}
                            </p>
                            <div className="timeline-actions">
                              <button
                                className="ghost-button"
                                disabled={
                                  index === 0 || restoreLoading === version.id
                                }
                                onClick={() =>
                                  void handleRestoreVersion(version.id)
                                }
                                type="button"
                              >
                                {restoreLoading === version.id
                                  ? "恢复中..."
                                  : "恢复此版本"}
                              </button>
                              <button
                                className="ghost-button"
                                disabled={
                                  index === 0 ||
                                  deleteVersionLoading === version.id ||
                                  selectedVersions.length <= 1
                                }
                                onClick={() =>
                                  void handleDeleteVersion(version.id)
                                }
                                type="button"
                              >
                                {deleteVersionLoading === version.id
                                  ? "删除中..."
                                  : "删除版本"}
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <p className="muted-empty">
                      请选择左侧片段，查看详情并管理历史版本。
                    </p>
                  )}
                </article>
              </section>

              <section className="snippet-grid">
                {snippetsLoading ? (
                  <p className="muted-empty">正在加载片段列表...</p>
                ) : snippets.length === 0 ? (
                  <p className="muted-empty">当前筛选条件下没有匹配的片段。</p>
                ) : (
                  snippets.map((item) => (
                    <button
                      className={`module-card frame inset-frame snippet-card-button ${
                        selectedSnippetId === item.id
                          ? "snippet-card-active"
                          : ""
                      }`}
                      key={item.id}
                      onClick={() => setSelectedSnippetId(item.id)}
                      type="button"
                    >
                      <div className="module-top">
                        <span
                          className={`status-chip status-${
                            item.visibility === "PUBLIC" ? "current" : "later"
                          }`}
                        >
                          {visibilityLabel(item.visibility)}
                        </span>
                        <span className="phase-code">{item.language}</span>
                      </div>
                      <h4>{item.title}</h4>
                      <p>{item.description}</p>
                      <div className="tag-row">
                        {item.tags.map((tag) => (
                          <span className="tag-chip" key={tag}>
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="snippet-meta">
                        <span>{item.techCategory}</span>
                        <span>{difficultyLabel(item.difficulty)}</span>
                        <span>{item.starCount} 点赞</span>
                      </div>
                    </button>
                  ))
                )}
              </section>
            </section>
          </section>
        )}

        {activePage === "profile" && token && (
          <section className="page-layout profile-layout">
            <article className="frame profile-card">
              <div className="panel-header">
                <span>个人身份</span>
                <span>{roleLabel(user?.role ?? "USER")}</span>
              </div>

              <div className="profile-summary inset-frame">
                <span className="summary-label">账号信息</span>
                <p>{user?.displayName}</p>
                <p>{user?.email}</p>
              </div>

              <div className="stats-grid profile-grid">
                <article className="stat-box frame">
                  <span className="stat-label">全部片段</span>
                  <strong>{dashboard?.totalSnippets ?? 0}</strong>
                  <p>你创建的片段总量</p>
                </article>
                <article className="stat-box frame">
                  <span className="stat-label">公开片段</span>
                  <strong>{dashboard?.publicSnippets ?? 0}</strong>
                  <p>已进入公共内容流</p>
                </article>
                <article className="stat-box frame">
                  <span className="stat-label">草稿片段</span>
                  <strong>{dashboard?.draftSnippets ?? 0}</strong>
                  <p>仍在整理中的内容</p>
                </article>
              </div>
            </article>

            <article className="frame profile-card">
              <div className="panel-header">
                <span>个人资料</span>
                <span>PUT /auth/me</span>
              </div>

              <div className="profile-form">
                <p className="section-kicker">个人资料</p>
                <h3>个人资料设置</h3>

                <label className="field">
                  <span>昵称</span>
                  <input
                    value={profileName}
                    onChange={(event) => setProfileName(event.target.value)}
                    type="text"
                  />
                </label>

                <label className="field">
                  <span>邮箱</span>
                  <input value={user?.email ?? ""} disabled type="email" />
                </label>

                <label className="field">
                  <span>组织 / 公司</span>
                  <input
                    value={profileOrganization}
                    onChange={(event) =>
                      setProfileOrganization(event.target.value)
                    }
                    type="text"
                  />
                </label>

                <label className="field">
                  <span>所在地</span>
                  <input
                    value={profileLocation}
                    onChange={(event) => setProfileLocation(event.target.value)}
                    type="text"
                  />
                </label>

                <label className="field">
                  <span>角色</span>
                  <input
                    value={roleLabel(user?.role ?? "USER")}
                    disabled
                    type="text"
                  />
                </label>

                <label className="field">
                  <span>个人简介</span>
                  <textarea
                    value={profileBio}
                    onChange={(event) => setProfileBio(event.target.value)}
                  />
                </label>

                <div className="summary-box inset-frame">
                  <span className="summary-label">注册时间</span>
                  <p>
                    {user?.createdAt
                      ? new Date(user.createdAt).toLocaleString()
                      : "--"}
                  </p>
                </div>

                {authError ? <p className="error-text">{authError}</p> : null}

                <div className="hero-actions">
                  <button
                    className="primary-button"
                    disabled={profileSaving}
                    onClick={handleProfileSave}
                    type="button"
                  >
                    {profileSaving ? "保存中..." : "保存资料"}
                  </button>
                  <button
                    className="ghost-button"
                    onClick={() => setActivePage("dashboard")}
                    type="button"
                  >
                    返回工作台
                  </button>
                </div>
              </div>
            </article>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
