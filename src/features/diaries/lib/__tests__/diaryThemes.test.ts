import { describe, expect, it } from "vitest";

import { findDiaryTheme } from "../diaryThemes";

describe("findDiaryTheme", () => {
  it.each([
    ["読書", "reading"],
    ["資格", "study"],
    ["喫茶店", "cafe"],
    ["夕食", "dining"],
    ["宿泊", "travel"],
    ["夕焼け", "scenery"],
    ["会議", "work"],
    ["技術", "development"],
    ["筋トレ", "exercise"],
    ["通院", "health"],
    ["育児", "family"],
    ["友人", "friends"],
    ["ライブ", "music"],
    ["映画鑑賞", "film"],
    ["買い物", "shopping"],
    ["自炊", "cooking"],
    ["散歩", "walking"],
    ["園芸", "nature"],
    ["誕生日", "celebration"],
    ["昼寝", "rest"],
  ])("タグ「%s」に対応する %s のSVGを解決する", (name, id) => {
    expect(findDiaryTheme([{ name }])).toMatchObject({
      id,
      illustrationSrc: expect.stringContaining(`${id}.svg`),
    });
  });

  it.each([
    ["夜の読書", "reading"],
    ["英語学習", "study"],
    ["カフェ巡り", "cafe"],
    ["週末の食べ歩き", "dining"],
    ["週末旅行", "travel"],
    ["海辺の夕暮れ", "scenery"],
    ["仕事帰り", "work"],
    ["Ｗｅｂ開発の記録", "development"],
    ["朝ランニング", "exercise"],
    ["定期健診の日", "health"],
    ["親子時間", "family"],
    ["友だちと再会", "friends"],
    ["ライブ参戦記", "music"],
    ["映画祭り", "film"],
    ["買物メモ", "shopping"],
    ["週末の作り置き", "cooking"],
    ["犬の散歩", "walking"],
    ["朝散歩", "walking"],
    ["夜のウォーキング", "walking"],
    ["夕方のさんぽ", "walking"],
    ["まち歩き日記", "walking"],
    ["家庭菜園の記録", "nature"],
    ["誕生日パーティー", "celebration"],
    ["昼休みの仮眠", "rest"],
  ])("複合タグ「%s」から %s を選ぶ", (name, id) => {
    expect(findDiaryTheme([{ name }])?.id).toBe(id);
  });

  it("一致しないタグを飛ばして保存順で最初のテーマを返す", () => {
    expect(
      findDiaryTheme([{ name: "日常" }, { name: "音楽" }, { name: "読書" }]),
    ).toMatchObject({ id: "music", backgroundColor: "#ECE8F3" });
  });

  it("前後の空白と全半角・英字の大小をそろえて照合する", () => {
    expect(findDiaryTheme([{ name: "　ＣＡＦＥ " }])?.id).toBe("cafe");
    expect(findDiaryTheme([{ name: "ｳｫｰｷﾝｸﾞ" }])?.id).toBe("walking");
  });

  it("後のタグが完全一致しても先のタグの複合語を優先する", () => {
    expect(
      findDiaryTheme([{ name: "休日" }, { name: "朝散歩" }, { name: "読書" }])
        ?.id,
    ).toBe("walking");
  });

  it("同じタグの中では先に現れるキーワードを優先する", () => {
    expect(findDiaryTheme([{ name: "散歩のあとにコーヒー" }])?.id).toBe(
      "walking",
    );
  });

  it("同じ位置に複数のキーワードがあるときは長い方を優先する", () => {
    expect(findDiaryTheme([{ name: "映画音楽を聴く" }])?.id).toBe("music");
  });

  it("タグのない日記にテーマを付けない", () => {
    expect(findDiaryTheme([])).toBeUndefined();
  });

  it.each(["日本", "基本", "花粉", "自然体", "ライブ配信", "市民運動"])(
    "完全一致用の語を含む「%s」だけではテーマを付けない",
    (name) => {
      expect(findDiaryTheme([{ name }])).toBeUndefined();
    },
  );

  it.each([
    ["本", "reading"],
    ["花", "nature"],
    ["ライブ", "music"],
    ["運動", "exercise"],
  ])("完全一致用のタグ「%s」には %s を選ぶ", (name, id) => {
    expect(findDiaryTheme([{ name }])?.id).toBe(id);
  });
});
