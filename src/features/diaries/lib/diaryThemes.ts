import type { Tag } from "@/types/diary/diary";

export type DiaryTheme = {
  id: string;
  backgroundColor: string;
  illustrationSrc: string;
};

type DiaryThemeDefinition = {
  backgroundColor: string;
  exactTags?: readonly string[];
  compoundKeywords: readonly string[];
};

const diaryThemes: Record<string, DiaryThemeDefinition> = {
  reading: {
    backgroundColor: "#E9EEE5",
    exactTags: ["本", "書籍", "漫画", "マンガ"],
    compoundKeywords: ["読書", "小説", "書評", "図書館", "本屋巡り"],
  },
  study: {
    backgroundColor: "#F2ECD9",
    exactTags: ["資格", "学び", "受験", "試験", "宿題"],
    compoundKeywords: ["勉強", "学習", "資格試験", "自習", "試験対策"],
  },
  cafe: {
    backgroundColor: "#F5E9DB",
    exactTags: ["ラテ", "エスプレッソ"],
    compoundKeywords: ["カフェ", "喫茶店", "コーヒー", "珈琲", "紅茶"],
  },
  dining: {
    backgroundColor: "#F6E9DB",
    compoundKeywords: [
      "食事",
      "ランチ",
      "ディナー",
      "外食",
      "朝食",
      "昼食",
      "夕食",
      "食べ歩き",
      "レストラン",
      "居酒屋",
    ],
  },
  travel: {
    backgroundColor: "#E1EBEF",
    exactTags: ["旅", "温泉", "ドライブ"],
    compoundKeywords: [
      "旅行",
      "観光",
      "ホテル",
      "宿泊",
      "旅先",
      "日帰り旅",
      "帰省",
    ],
  },
  scenery: {
    backgroundColor: "#F8E9DB",
    exactTags: ["朝日"],
    compoundKeywords: [
      "景色",
      "風景",
      "夕焼け",
      "夜景",
      "絶景",
      "朝焼け",
      "夕暮れ",
      "夕日",
      "日の出",
    ],
  },
  work: {
    backgroundColor: "#E9E6F1",
    exactTags: ["勤務", "職場", "出張"],
    compoundKeywords: [
      "仕事",
      "業務",
      "会議",
      "打ち合わせ",
      "打合せ",
      "在宅勤務",
      "リモートワーク",
      "残業",
    ],
  },
  development: {
    backgroundColor: "#E5EAF0",
    exactTags: ["開発", "技術", "実装", "デバッグ"],
    compoundKeywords: [
      "プログラミング",
      "コーディング",
      "アプリ開発",
      "Web開発",
      "個人開発",
      "開発メモ",
      "機械学習",
    ],
  },
  exercise: {
    backgroundColor: "#E5ECE3",
    exactTags: ["運動", "ジム"],
    compoundKeywords: [
      "筋トレ",
      "スポーツ",
      "ランニング",
      "ジョギング",
      "トレーニング",
      "ストレッチ",
      "ヨガ",
      "水泳",
      "ジム通い",
    ],
  },
  health: {
    backgroundColor: "#E6EEEA",
    exactTags: ["健康"],
    compoundKeywords: [
      "病院",
      "通院",
      "体調",
      "健康診断",
      "健康管理",
      "健診",
      "診察",
      "歯医者",
    ],
  },
  family: {
    backgroundColor: "#F4E4E2",
    exactTags: ["実家"],
    compoundKeywords: [
      "家族",
      "夫婦",
      "育児",
      "子育て",
      "親子",
      "子ども",
      "子供",
    ],
  },
  friends: {
    backgroundColor: "#F3E8DE",
    exactTags: ["会話", "交流", "飲み会"],
    compoundKeywords: ["友人", "友達", "友だち", "親友", "同窓会", "女子会"],
  },
  music: {
    backgroundColor: "#ECE8F3",
    exactTags: ["ライブ", "フェス", "楽器", "バンド", "サントラ"],
    compoundKeywords: [
      "音楽",
      "映画音楽",
      "コンサート",
      "演奏会",
      "弾き語り",
      "ライブ参戦",
      "ライブ鑑賞",
      "ライブハウス",
    ],
  },
  film: {
    backgroundColor: "#E7E5F0",
    exactTags: ["アニメ"],
    compoundKeywords: [
      "映画鑑賞",
      "映画",
      "ドラマ",
      "シネマ",
      "ドキュメンタリー",
    ],
  },
  shopping: {
    backgroundColor: "#F2E7E3",
    exactTags: ["購入", "セール", "スーパー"],
    compoundKeywords: ["買い物", "買物", "ショッピング", "通販"],
  },
  cooking: {
    backgroundColor: "#F4E8D9",
    compoundKeywords: [
      "料理",
      "自炊",
      "レシピ",
      "作り置き",
      "作りおき",
      "お菓子作り",
      "弁当作り",
      "おうちごはん",
    ],
  },
  walking: {
    backgroundColor: "#E8EFE4",
    compoundKeywords: [
      "散歩",
      "ウォーキング",
      "ウオーキング",
      "さんぽ",
      "散策",
      "街歩き",
      "まち歩き",
      "朝んぽ",
      "夜んぽ",
    ],
  },
  nature: {
    backgroundColor: "#E5EDE5",
    exactTags: ["自然", "花", "公園"],
    compoundKeywords: [
      "植物",
      "園芸",
      "ガーデニング",
      "家庭菜園",
      "花見",
      "森林浴",
      "植え替え",
    ],
  },
  celebration: {
    backgroundColor: "#F7E9DF",
    compoundKeywords: [
      "記念日",
      "誕生日",
      "お祝い",
      "誕生会",
      "バースデー",
      "アニバーサリー",
      "結婚式",
    ],
  },
  rest: {
    backgroundColor: "#E8E9F1",
    exactTags: ["休み", "オフ"],
    compoundKeywords: [
      "休息",
      "睡眠",
      "昼寝",
      "リラックス",
      "休憩",
      "仮眠",
      "休養",
      "のんびり",
      "ひと休み",
    ],
  },
};

const illustrationUrls = import.meta.glob<string>("../assets/themes/*.svg", {
  eager: true,
  import: "default",
  query: "?url&no-inline",
});

const normalizeTagName = (name: string) =>
  name.normalize("NFKC").trim().toLocaleLowerCase("ja-JP");

type DiaryThemeMatch = Omit<DiaryTheme, "illustrationSrc">;

const themesByTag = new Map<string, DiaryThemeMatch>();
const themesByKeyword = new Map<string, DiaryThemeMatch>();

for (const [
  id,
  { exactTags = [], compoundKeywords, backgroundColor },
] of Object.entries(diaryThemes)) {
  const theme = { id, backgroundColor };
  for (const tag of [id, ...exactTags]) {
    themesByTag.set(normalizeTagName(tag), theme);
  }
  for (const keyword of compoundKeywords) {
    const normalizedKeyword = normalizeTagName(keyword);
    themesByTag.set(normalizedKeyword, theme);
    themesByKeyword.set(normalizedKeyword, theme);
  }
}

const findCompoundTheme = (tagName: string): DiaryThemeMatch | undefined => {
  let match:
    { theme: DiaryThemeMatch; position: number; length: number } | undefined;

  for (const [keyword, theme] of themesByKeyword) {
    const position = tagName.indexOf(keyword);
    if (position < 0) continue;

    if (
      !match ||
      position < match.position ||
      (position === match.position && keyword.length > match.length)
    ) {
      match = { theme, position, length: keyword.length };
    }
  }

  return match?.theme;
};

export const findDiaryTheme = (
  tags: readonly Pick<Tag, "name">[],
): DiaryTheme | undefined => {
  for (const tag of tags) {
    const name = normalizeTagName(tag.name);
    const theme = themesByTag.get(name) ?? findCompoundTheme(name);
    if (!theme) continue;

    const illustrationSrc =
      illustrationUrls[`../assets/themes/${theme.id}.svg`];
    return illustrationSrc ? { ...theme, illustrationSrc } : undefined;
  }

  return undefined;
};
