// 箇条書きの1行。href があれば My Works の詳細ページへのリンクになる（言語の切り替えは表示側で付ける）
export type CareerItem = string | { text: string; href: string };

export interface ConcurrentProject {
  title: string;
  description: string | CareerItem[];
  tech: string[];
}

export interface CareerProject {
  period: string;
  title: string;
  role: string;
  description: string | CareerItem[];
  tech: string[];
  href?: string; // カード全体に対応する作品の詳細ページ
  type: "compact" | "hero" | "current";
  concurrent?: ConcurrentProject;
  en: Partial<Pick<CareerProject, "period" | "title" | "role" | "description" | "tech" | "concurrent">>; // 英語版で上書きする項目
}

export interface Certification {
  name: string;
  category: "language" | "cloud" | "development";
  detail?: string;
  en?: Partial<Pick<Certification, "name" | "detail">>; // 英語版で上書きする項目
}

// 古い順に書く（Career ページでは新しい順に並べ替えて表示する）。内容は職務経歴書（2026年12月9日版）に合わせる
export const careerProjects: CareerProject[] = [
  {
    period: "2021.1 — 2022.12",
    title: "テレビ番組制作",
    role: "アシスタントディレクター",
    description: [
      "特別番組を中心に、企画・台本作成から撮影・編集までを担当",
      "多くの関係者と調整し、放送日に向けて制作を進行",
    ],
    tech: ["番組制作", "台本作成", "撮影", "動画編集", "進行管理"],
    type: "compact",
    en: {
      title: "TV Program Production",
      role: "Assistant Director",
      description: [
        "Worked mainly on special programs, from planning and scriptwriting to filming and editing",
        "Coordinated with many stakeholders and kept production on track for each air date",
      ],
      tech: ["TV Production", "Scriptwriting", "Filming", "Video Editing", "Production Management"],
    },
  },
  {
    period: "2023.2 — 2023.6",
    title: "請求書自動発行システム マニュアル整備・テスト",
    role: "マニュアル作成・テスト",
    description: [
      "お客様先に常駐し、大手企業向け請求書自動発行システムの操作・運用マニュアルを作成",
      "システムテストの実施、不具合修正後の再テスト",
    ],
    tech: ["JavaScript", "HTML5", "Excel", "Notion"],
    type: "compact",
    concurrent: {
      title: "プログラミングスクール",
      description: "Pythonを中心にプログラミングの基礎を体系的に習得しました。",
      tech: ["Python"],
    },
    en: {
      title: "Invoice Automation System: Manuals & Testing",
      role: "Manuals & Testing",
      description: [
        "Worked on-site at the client and wrote operation manuals for an enterprise invoice automation system",
        "Ran system tests and retested after bug fixes",
      ],
      concurrent: {
        title: "Programming School",
        description: "Learned programming fundamentals systematically, centered on Python.",
        tech: ["Python"],
      },
    },
  },
  {
    period: "2023.5 — 2024.12",
    title: "My Closet（インフルエンサー向けフリマアプリ）",
    role: "リーダー・UI/UX設計・iOS実装",
    description: [
      "2023年7月に開発部門を立ち上げ、開発ルールやGitHub・タスク管理ツールを整備",
      "出品→購入→決済の取引フローと、決済画面のUIを設計",
      "SwiftUIでログイン・ホーム・マイページ・クーポン画面を実装",
      "経営判断により、リリース前に開発を中断",
    ],
    tech: ["Swift", "SwiftUI", "Figma", "GitHub"],
    type: "compact",
    concurrent: {
      title: "侍エンジニア アプリ開発コース（6ヶ月）",
      description: "iOS開発・AWSバックエンド構築を体系的に習得しました。",
      tech: ["Swift", "Swift Data", "AWS Lambda", "API Gateway", "MySQL", "S3"],
    },
    en: {
      title: "My Closet (Marketplace App for Influencers)",
      role: "Lead, UI/UX Design & iOS Development",
      description: [
        "Launched the development department in July 2023 and set up dev rules, GitHub, and task management",
        "Designed the listing → purchase → payment flow and the payment screen UI",
        "Built the login, home, My Page, and coupon screens in SwiftUI",
        "Development was paused before release by a management decision",
      ],
      concurrent: {
        title: "SAMURAI ENGINEER App Development Course (6 months)",
        description: "Systematically learned iOS development and building AWS backends.",
        tech: ["Swift", "Swift Data", "AWS Lambda", "API Gateway", "MySQL", "S3"],
      },
    },
  },
  {
    period: "2025.1 — 2026.1",
    title: "Uply（人材マッチングサービス）",
    role: "PdM・UI/UX設計・実装",
    description: [
      "自社サービスの企画・要件定義から、6名のチームの進行管理までを担当",
      "Figmaでユーザーフロー・UIを設計し、ユーザビリティテストの結果をもとに改善",
      "SwiftUIで求職者向けiOSアプリを、React・Viteで企業向けWeb管理システムを実装",
      "生成AI（Claude Code）をチームに導入し、未経験メンバーの育成も担当",
      "2025年12月にApp Storeへリリース（会社売却に伴い、その後サービスは停止）",
    ],
    tech: ["Swift", "SwiftUI", "React", "Tailwind CSS", "AWS", "Figma"],
    href: "/projects/hr-matching-platform",
    type: "hero",
    concurrent: {
      title: "HP・LPの企画・デザイン",
      description: [
        { text: "自社ホームページ", href: "/projects/ynp-homepage" },
        { text: "内定者向けLP", href: "/projects/naitei-lp" },
        { text: "オランダIT研修LP", href: "/projects/netherlands-lp" },
        "その他、クライアントのLP",
        { text: "求人バナーの刷新（応募数 約2倍）", href: "/design/recruit" },
      ],
      tech: ["Figma", "Canva", "HTML / CSS"],
    },
    en: {
      title: "Uply (HR Matching Service)",
      role: "PdM, UI/UX Design & Development",
      description: [
        "Owned planning and requirements for our own service, and ran a team of six",
        "Designed user flows and UI in Figma, and improved them based on usability tests",
        "Built the job-seeker iOS app in SwiftUI and the employer web admin system in React and Vite",
        "Introduced generative AI (Claude Code) to the team and mentored members new to development",
        "Released on the App Store in December 2025 (the service was later shut down after the company was sold)",
      ],
      concurrent: {
        title: "Website & LP Planning and Design",
        description: [
          { text: "Company website", href: "/projects/ynp-homepage" },
          { text: "LP for incoming hires", href: "/projects/naitei-lp" },
          { text: "Netherlands IT training LP", href: "/projects/netherlands-lp" },
          "Other client LPs",
          { text: "Recruiting banner redesign (about 2× more applications)", href: "/design/recruit" },
        ],
        tech: ["Figma", "Canva", "HTML / CSS"],
      },
    },
  },
  {
    period: "2026.2 — 2026.7",
    title: "大手化粧品企業 ECサイト口コミ機能開発",
    role: "要件整理・UI/UX設計・フロントエンド実装",
    description: [
      "クライアントとSlack・Backlogで直接やり取りし、仕様を確認しながら要件を整理",
      "口コミの投稿・一覧・詳細画面と、マイページの口コミ管理機能をFigmaで設計",
      "HTML・CSS・JavaScriptで実装し、OpenAPI仕様書をもとにAPIと連携",
      "実装を予定より1週間早く終え、本番リリース",
    ],
    tech: ["JavaScript", "HTML / CSS", "OpenAPI", "Git", "Backlog", "Figma"],
    type: "compact",
    concurrent: {
      title: "同時期のUI/UX設計（2026.2〜7）",
      description: [
        { text: "物流企業のスタッフ管理システム（管理画面・ダッシュボード）", href: "/projects/staff-portal" },
        { text: "メンタルヘルス診断サービスの診断フロー・結果画面", href: "/projects/mental-health-system" },
        { text: "化粧品ECのキャンペーンLP（月3〜4本）・バナー", href: "/design/campaign" },
      ],
      tech: ["Figma", "Adobe XD", "Photoshop"],
    },
    en: {
      title: "Major Cosmetics Brand: E-commerce Review Feature",
      role: "Requirements, UI/UX Design & Frontend",
      description: [
        "Worked directly with the client on Slack and Backlog to clarify specs and requirements",
        "Designed posting, listing, and detail screens for reviews, plus review management in My Page, in Figma",
        "Built it in HTML, CSS, and JavaScript, integrating with the API from the OpenAPI spec",
        "Finished implementation a week ahead of schedule and released it to production",
      ],
      concurrent: {
        title: "UI/UX Design in the Same Period (2026.2–7)",
        description: [
          { text: "Staff management system for a logistics company (admin screens and dashboard)", href: "/projects/staff-portal" },
          { text: "Assessment flow and results screens for a mental health service", href: "/projects/mental-health-system" },
          { text: "Campaign LPs (3–4 a month) and banners for the cosmetics e-commerce site", href: "/design/campaign" },
        ],
        tech: ["Figma", "Adobe XD", "Photoshop"],
      },
    },
  },
  {
    period: "2026.8 — 現在",
    title: "個人開発・UXの学習",
    role: "個人開発・学習",
    description: [
      { text: "ポートフォリオサイトの開発", href: "/projects/portfolio" },
      "トルコ語・日本語の学習iOSアプリ「MOCHIBO」をデザイン中（夫と私の家族が会話できるように、家族向けに制作）",
      "トルコ向けの地震情報・防災ガイドサイトの開発（React・Leaflet、トルコ語／英語対応）",
      "UXとプロジェクトマネジメントの学習（IBM UI/UXデザイナー認定・PMP）",
    ],
    tech: ["Next.js", "TypeScript", "Tailwind CSS", "Claude Code"],
    type: "current",
    en: {
      period: "2026.8 — Now",
      title: "Personal Projects & UX Study",
      role: "Personal Projects & Study",
      description: [
        { text: "Building this portfolio site", href: "/projects/portfolio" },
        "Designing MOCHIBO, an iOS app for learning Turkish and Japanese (made for my own family, so my husband and my family can talk with each other)",
        "Building an earthquake information and disaster safety guide site for Türkiye (React and Leaflet, in Turkish and English)",
        "Studying UX and project management (IBM UI/UX Designer certificate, PMP)",
      ],
    },
  },
];
export const certifications: Certification[] = [
  { name: "BJT J1", category: "language", detail: "ビジネス日本語最上級", en: { detail: "Highest level of Business Japanese" } },
  { name: "AWS Cloud Practitioner", category: "cloud", detail: "クラウド基礎", en: { detail: "Cloud fundamentals" } },
  { name: "Python 3 エンジニア認定基礎", category: "development", detail: "プログラミング基礎", en: { name: "Python 3 Engineer Certification (Basic)", detail: "Programming fundamentals" } },
];
