export type Locale = "ja" | "en";
export const defaultLocale: Locale = "ja";

// 英語版のパスは /en を前につける（"/" → "/en", "/career" → "/en/career"）
export function localePath(locale: Locale, path: string): string {
  if (locale === "ja") return path;
  return path === "/" ? "/en" : `/en${path}`;
}

// データの日本語を、英語版のときだけ en フィールドの内容で上書きする
export function localize<T extends { en?: object }>(item: T, locale: Locale): T {
  return locale === "en" && item.en ? { ...item, ...item.en } : item;
}

type Segment = { text: string; bold?: boolean };
type Paragraph = Segment[];

export type Messages = {
  hero: {
    intro: string;
    avatarLabel: string;
  };
  about: {
    chatQuestion: string;
    selfIntroParagraphs: Paragraph[];
    careerPrompt: string;
    badgeFacts: { label: string; value: string }[]; // 社員証の裏面
    flipHint: string;
    unflipHint: string;
  };
  skills: {
    tagline: string;
    categoryTaglines: string[];
  };
  projects: {
    tagline: string;
    workLabel: string;
    personalLabel: string;
    graphicCategories: { recruit: string; app: string; campaign: string };
    graphicCount: string;
    deviceLabels: { pc: string; sp: string };
    viewAll: string;
    sampleNote: string;
    challengeLabel: string;
    solutionLabel: string;
  };
  process: {
    intro: string;
    loopLabel: string;
    steps: { title: string; body: string }[];
  };
  career: {
    tagline: string;
    description: string;
    concurrent: string;
    viewWork: string;
  };
  contact: {
    tagline: string;
    name: string;
    namePlaceholder: string;
    email: string;
    type: string;
    typePlaceholder: string;
    types: string[];
    message: string;
    messagePlaceholder: string;
    submit: string;
    sending: string;
    success: string;
    error: string;
    lineLabelSuffix: string;
    lineTitle: string;
    lineBody: string;
    lineScan: string;
    lineButton: string;
    lineQrAlt: string;
  };
};

export const messages: Record<Locale, Messages> = {
  ja: {
    hero: {
      intro: "アイデアをデザインに、デザインを動くプロダクトに。\n使う人にも、つくる人にもやさしい設計を心がけています。",
      avatarLabel: "アバター。マウスを動かすと目線が追いかけ、クリックすると手を振ります",
    },
    about: {
      chatQuestion: "はじめまして！自己紹介をお願いできますか？",
      selfIntroParagraphs: [
        [{ text: "はじめまして、Munise（むにせ）です。" }],
        [{ text: "18歳のときに大学進学をきっかけにトルコから来日しました。テレビ制作の仕事を経てIT業界に入り、現在はUI/UXデザインを軸に、WebやiOSアプリの設計・開発に携わっています。" }],
        [{ text: "大切にしているのは、デザインと開発の両方の視点から考えることです。ユーザーの課題やサービスの目的を整理し、使いやすさと実装のしやすさの両立を意識しています。" }],
        [{ text: "新しいアイデアを考えることはもちろん、実際に形にすることも好きです。企画や要件整理からデザイン、実装まで、チームと連携しながらプロダクトづくりに取り組んできました。" }],
        [{ text: "好奇心を忘れずに、新しい技術やデザインにも積極的に挑戦しています。" }],
      ],
      careerPrompt: "もっと経歴を聞かせて！",
      badgeFacts: [
        { label: "出身", value: "トルコ・アンタルヤ" },
        { label: "来日", value: "18歳のとき" },
        { label: "話せる言葉", value: "トルコ語・日本語・英語" },
        { label: "趣味", value: "旅行・水泳・料理" },
        { label: "好きなもの", value: "ねこ・チーズケーキ・海" },
      ],
      flipHint: "クリックで裏返す",
      unflipHint: "クリックで表に戻す",
    },
    skills: {
      tagline: "できることと、普段使っているツール。",
      categoryTaglines: [
        "体験設計からUI設計まで",
        "UIの実装とインタラクション設計",
        "iOSアプリの設計からリリースまで",
      ],
    },
    projects: {
      tagline: "これまでに手がけた、アプリ・Web・グラフィック。",
      workLabel: "実務",
      personalLabel: "個人",
      graphicCategories: { recruit: "求人バナー", app: "SNS広告", campaign: "ECバナー" },
      graphicCount: "{n}点",
      deviceLabels: { pc: "PC専用", sp: "SP専用" },
      viewAll: "タップで全体を見る",
      sampleNote: "実際の制作画面は公開できないため、制作実績をもとに、内容を一部変更したサンプルを掲載しています。",
      challengeLabel: "課題",
      solutionLabel: "解決",
    },
    process: {
      intro: "一緒に形にしていくまでの流れ。",
      loopLabel: "必要に応じて繰り返し",
      steps: [
        { title: "ご相談", body: "作りたいものや目的、ご予算、スケジュールを伺います。まだ決まっていないことがあっても大丈夫です。" },
        { title: "リサーチ", body: "ターゲットや競合を調べ、伝えるべきことを見極めます。" },
        { title: "ご提案・制作", body: "お話をもとに方向性を整理し、まずはデザイン案をお見せします。" },
        { title: "確認・調整", body: "気になる点を伺い、修正します。必要に応じて制作と確認を繰り返します。" },
        { title: "納品", body: "最終確認後、ご希望の形式でお渡しします。" },
      ],
    },
    career: {
      tagline: "テレビ制作から、プロダクトづくりへ。",
      description:
        "テレビ番組制作のADを経て、2023年に未経験でIT業界に入りました。株式会社YNPでの約3年間は、自社サービスの企画・要件定義やチームの進行管理といったPdMの役割を担いながら、iOSアプリ（SwiftUI）とWeb管理画面（React）のUI/UX設計と実装を自分で行ってきました。クライアント案件では、ECサイトの機能開発や業務システムの画面デザインも担当しました。現在は個人開発をしながら、UXとプロジェクトマネジメントを学んでいます。",
      concurrent: "同時進行",
      viewWork: "作品を見る",
    },
    contact: {
      tagline: "お仕事のご相談は、こちらからどうぞ。",
      name: "お名前",
      namePlaceholder: "山田 太郎",
      email: "メールアドレス",
      type: "ご相談内容",
      typePlaceholder: "選択してください",
      types: ["Webサイト・LP制作", "アプリ・Webシステム開発", "UI/UXデザイン", "バナー制作", "その他"],
      message: "メッセージ",
      messagePlaceholder: "ご相談の内容をお書きください。",
      submit: "送信する",
      sending: "送信中…",
      success: "送信しました。内容を確認のうえ、ご連絡します。",
      error: "送信できませんでした。時間をおいて、もう一度お試しください。",
      lineLabelSuffix: "で",
      lineTitle: "気軽に相談する",
      lineBody: "LINEなら簡単にやりとりできます。",
      lineScan: "スマホで読み取る",
      lineButton: "LINEで友だち追加",
      lineQrAlt: "LINE公式アカウントの友だち追加用QRコード",
    },
  },
  en: {
    hero: {
      intro: "Ideas into design, and design into working products.\nI aim for designs that are kind to both the people who use them and the people who build them.",
      avatarLabel: "Avatar. Its eyes follow your mouse, and it waves when you click",
    },
    about: {
      chatQuestion: "Hi! Could you tell me a bit about yourself?",
      selfIntroParagraphs: [
        [{ text: "Hi, I'm Munise." }],
        [{ text: "I moved to Japan from Turkey at 18 to attend university. After working in TV production, I moved into IT, and today I design and build web and iOS apps with UI/UX design at the core." }],
        [{ text: "What I value is thinking from both the design and the development side. I clarify users' problems and the purpose of the service, and keep both ease of use and ease of implementation in mind." }],
        [{ text: "I love coming up with new ideas, and I love actually bringing them to life too. From planning and organizing requirements to design and implementation, I've built products in close collaboration with my team." }],
        [{ text: "Never losing my curiosity, I keep taking on new technologies and design challenges." }],
      ],
      careerPrompt: "Tell me more about your career!",
      badgeFacts: [
        { label: "From", value: "Antalya, Türkiye" },
        { label: "Came to Japan", value: "At 18" },
        { label: "Languages", value: "Turkish, Japanese, English" },
        { label: "Hobbies", value: "Travel, swimming, cooking" },
        { label: "Favorites", value: "Cats, cheesecake, the sea" },
      ],
      flipHint: "Click to flip",
      unflipHint: "Click to flip back",
    },
    skills: {
      tagline: "What I can do, and the tools I use every day.",
      categoryTaglines: [
        "From UX research to UI design",
        "UI implementation and interaction design",
        "iOS apps from design to release",
      ],
    },
    projects: {
      tagline: "App, web, and graphic work I've created so far.",
      workLabel: "Work",
      personalLabel: "Personal",
      graphicCategories: { recruit: "Recruitment Banners", app: "Social Media Ads", campaign: "E-commerce Banners" },
      graphicCount: "{n} pieces",
      deviceLabels: { pc: "Desktop", sp: "Mobile" },
      viewAll: "Tap to view all",
      sampleNote: "The actual production screens can't be made public, so these are samples based on the real work, with some content changed.",
      challengeLabel: "Challenge",
      solutionLabel: "Solution",
    },
    process: {
      intro: "How we shape your idea together, step by step.",
      loopLabel: "Repeat as needed",
      steps: [
        { title: "Consultation", body: "Tell me what you'd like to make, its goals, budget, and timeline. It's fine if some things aren't decided yet." },
        { title: "Research", body: "I look into your audience and competitors to pin down what needs to come across." },
        { title: "Proposal & Design", body: "Based on our conversation, I shape the direction and show you a first design draft." },
        { title: "Review & Refine", body: "I hear what you'd like changed and revise it. We go back and forth between design and review as needed." },
        { title: "Delivery", body: "After a final check, I hand everything over in the format you prefer." },
      ],
    },
    career: {
      tagline: "From TV production to building products.",
      description:
        "After working as an assistant director in TV production, I moved into IT in 2023 with no prior experience. During about three years at YNP Inc., I took on a PdM role for our own service — planning, defining requirements, and running the team — while designing and building the UI/UX of an iOS app (SwiftUI) and a web admin system (React) myself. On client projects, I also built features for an e-commerce site and designed screens for business systems. Today I'm working on personal projects while studying UX and project management.",
      concurrent: "in parallel",
      viewWork: "View work",
    },
    contact: {
      tagline: "For project inquiries, feel free to reach out here.",
      name: "Name",
      namePlaceholder: "Jane Smith",
      email: "Email",
      type: "Inquiry type",
      typePlaceholder: "Please select",
      types: ["Website / Landing page", "App / Web system development", "UI/UX design", "Banner design", "Other"],
      message: "Message",
      messagePlaceholder: "Tell me about what you have in mind.",
      submit: "Send",
      sending: "Sending…",
      success: "Thank you! Your message has been sent. I'll get back to you soon.",
      error: "Your message couldn't be sent. Please try again later.",
      lineLabelSuffix: "",
      lineTitle: "Quick chat",
      lineBody: "Reach me faster on LINE.",
      lineScan: "Scan with your phone",
      lineButton: "Add me on LINE",
      lineQrAlt: "QR code to add the LINE official account",
    },
  },
};
