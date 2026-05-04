/**
 * 配送料計算ロジック
 * 都道府県別の送料と無料送料ラインを管理する。
 * 実際の送料はクライアントに確認のうえ更新すること。
 */

const SHIPPING_FEES_JPY: Record<string, number> = {
  北海道: 1300,
  青森県: 800,
  岩手県: 800,
  秋田県: 800,
  宮城県: 800,
  山形県: 800,
  福島県: 800,
  茨城県: 900,
  栃木県: 900,
  群馬県: 900,
  埼玉県: 900,
  千葉県: 900,
  東京都: 900,
  神奈川県: 900,
  新潟県: 900,
  山梨県: 900,
  長野県: 900,
  富山県: 1000,
  石川県: 1000,
  福井県: 1000,
  岐阜県: 1000,
  静岡県: 1000,
  愛知県: 1000,
  三重県: 1000,
  滋賀県: 1100,
  京都府: 1100,
  大阪府: 1100,
  兵庫県: 1100,
  奈良県: 1100,
  和歌山県: 1100,
  鳥取県: 1200,
  島根県: 1200,
  岡山県: 1200,
  広島県: 1200,
  山口県: 1200,
  徳島県: 1200,
  香川県: 1200,
  愛媛県: 1200,
  高知県: 1200,
  福岡県: 1300,
  佐賀県: 1300,
  長崎県: 1300,
  熊本県: 1300,
  大分県: 1300,
  宮崎県: 1300,
  鹿児島県: 1300,
  沖縄県: 1800,
};

/** 送料無料ライン（内税込み）。クライアント確認後に更新する。 */
export const FREE_SHIPPING_THRESHOLD_JPY = 11000;

/**
 * 配送料を計算する。
 * @param prefecture 都道府県名（例: "岩手県"）
 * @param subtotal 小計（内税込み）
 * @returns 配送料（円）。送料無料ラインを超えた場合は 0。
 */
export function calcShippingFee(prefecture: string, subtotal: number): number {
  if (subtotal >= FREE_SHIPPING_THRESHOLD_JPY) return 0;
  return SHIPPING_FEES_JPY[prefecture] ?? 1500;
}

/** すべての都道府県名を返す（チェックアウトフォームのプルダウン用） */
export const PREFECTURES = Object.keys(SHIPPING_FEES_JPY);
