import type { TemplateLocale } from "./types.ts";

/**
 * Every position the data carries, spelled out, in one table. A sentence never shows a position code ("CF", "DH", "LW"):
 * a code means different things in different sports (C is a catcher in baseball and a center in hockey and basketball), so
 * the sport picks the table and the code picks the row. Spelling is the usual North American one for all five leagues
 * ("center", "defenseman"). A code the table does not hold for that sport is left out of the sentence, never guessed.
 * Structured fields (`position` on a record) keep the code.
 */
interface Position { readonly en: string; readonly ja: string; readonly fr: string }

const BASEBALL: Readonly<Record<string, Position>> = {
  P: { en: "pitcher", ja: "投手", fr: "lanceur" },
  SP: { en: "starting pitcher", ja: "先発投手", fr: "lanceur partant" },
  RP: { en: "relief pitcher", ja: "救援投手", fr: "lanceur de relève" },
  CL: { en: "closer", ja: "抑え投手", fr: "stoppeur" },
  LHP: { en: "left-handed pitcher", ja: "左腕投手", fr: "lanceur gaucher" },
  RHP: { en: "right-handed pitcher", ja: "右腕投手", fr: "lanceur droitier" },
  C: { en: "catcher", ja: "捕手", fr: "receveur" },
  "1B": { en: "first baseman", ja: "一塁手", fr: "joueur de premier but" },
  "2B": { en: "second baseman", ja: "二塁手", fr: "joueur de deuxième but" },
  "3B": { en: "third baseman", ja: "三塁手", fr: "joueur de troisième but" },
  SS: { en: "shortstop", ja: "遊撃手", fr: "arrêt-court" },
  LF: { en: "left fielder", ja: "左翼手", fr: "voltigeur de gauche" },
  CF: { en: "center fielder", ja: "中堅手", fr: "voltigeur de centre" },
  RF: { en: "right fielder", ja: "右翼手", fr: "voltigeur de droite" },
  OF: { en: "outfielder", ja: "外野手", fr: "voltigeur" },
  IF: { en: "infielder", ja: "内野手", fr: "joueur de champ intérieur" },
  DH: { en: "designated hitter", ja: "指名打者", fr: "frappeur désigné" },
};

const BASKETBALL: Readonly<Record<string, Position>> = {
  PG: { en: "point guard", ja: "ポイントガード", fr: "meneur de jeu" },
  SG: { en: "shooting guard", ja: "シューティングガード", fr: "arrière" },
  SF: { en: "small forward", ja: "スモールフォワード", fr: "ailier" },
  PF: { en: "power forward", ja: "パワーフォワード", fr: "ailier fort" },
  C: { en: "center", ja: "センター", fr: "pivot" },
  F: { en: "forward", ja: "フォワード", fr: "ailier" },
  G: { en: "guard", ja: "ガード", fr: "garde" },
  GF: { en: "guard-forward", ja: "ガード兼フォワード", fr: "garde-ailier" },
  FC: { en: "forward-center", ja: "フォワード兼センター", fr: "ailier-pivot" },
};

const HOCKEY: Readonly<Record<string, Position>> = {
  C: { en: "center", ja: "センター", fr: "centre" },
  LW: { en: "left wing", ja: "左ウイング", fr: "ailier gauche" },
  RW: { en: "right wing", ja: "右ウイング", fr: "ailier droit" },
  W: { en: "wing", ja: "ウイング", fr: "ailier" },
  F: { en: "forward", ja: "フォワード", fr: "attaquant" },
  D: { en: "defenseman", ja: "ディフェンス", fr: "défenseur" },
  G: { en: "goaltender", ja: "ゴールテンダー", fr: "gardien de but" },
};

/** American and Canadian football share their positions. A code is one position in both (G is a guard, C a center). */
const FOOTBALL: Readonly<Record<string, Position>> = {
  QB: { en: "quarterback", ja: "クォーターバック", fr: "quart-arrière" },
  RB: { en: "running back", ja: "ランニングバック", fr: "porteur de ballon" },
  HB: { en: "halfback", ja: "ハーフバック", fr: "demi" },
  FB: { en: "fullback", ja: "フルバック", fr: "demi de soutien" },
  WR: { en: "wide receiver", ja: "ワイドレシーバー", fr: "receveur de passes" },
  TE: { en: "tight end", ja: "タイトエンド", fr: "ailier rapproché" },
  OL: { en: "offensive lineman", ja: "オフェンスライン", fr: "joueur de ligne offensive" },
  T: { en: "offensive tackle", ja: "オフェンスタックル", fr: "plaqueur offensif" },
  G: { en: "offensive guard", ja: "オフェンスガード", fr: "garde offensif" },
  C: { en: "center", ja: "センター", fr: "centre" },
  DL: { en: "defensive lineman", ja: "ディフェンスライン", fr: "joueur de ligne défensive" },
  DE: { en: "defensive end", ja: "ディフェンスエンド", fr: "ailier défensif" },
  DT: { en: "defensive tackle", ja: "ディフェンスタックル", fr: "plaqueur défensif" },
  NT: { en: "nose tackle", ja: "ノーズタックル", fr: "plaqueur central" },
  LB: { en: "linebacker", ja: "ラインバッカー", fr: "secondeur" },
  CB: { en: "cornerback", ja: "コーナーバック", fr: "demi de coin" },
  S: { en: "safety", ja: "セーフティ", fr: "demi de sûreté" },
  DB: { en: "defensive back", ja: "ディフェンシブバック", fr: "demi défensif" },
  K: { en: "kicker", ja: "キッカー", fr: "botteur" },
  P: { en: "punter", ja: "パンター", fr: "botteur de dégagement" },
  LN: { en: "lineman", ja: "ラインマン", fr: "joueur de ligne" },
  LS: { en: "long snapper", ja: "ロングスナッパー", fr: "spécialiste de la longue remise" },
};

/** The table of each sport, by the sport code the facts carry (`sport`). */
export const POSITIONS: Readonly<Record<string, Readonly<Record<string, Position>>>> = {
  baseball: BASEBALL,
  basketball: BASKETBALL,
  "ice-hockey": HOCKEY,
  "american-football": FOOTBALL,
  "canadian-football": FOOTBALL,
};

const sportKey = (sport: string | null | undefined): string => (sport ?? "").trim().toLowerCase().replaceAll("_", "-");

/** A position code is one to three capital letters or digits ("CF", "1B", "RHP"); anything else is already a word. */
export function isPositionCode(value: string): boolean {
  return /^[A-Z0-9]{1,3}$/.test(value);
}

/**
 * The position as a reader should see it. A code is spelled out through the sport's table, or is `""` when the sport has no
 * such code (a bare code is never printed). A value that is already words ("outfielder") is kept as written.
 */
export function positionName(sport: string | null | undefined, position: string | null | undefined, locale: TemplateLocale): string {
  const value = position?.trim() ?? "";
  if (!value) return "";
  if (!isPositionCode(value)) return value;
  return POSITIONS[sportKey(sport)]?.[value]?.[locale] ?? "";
}
