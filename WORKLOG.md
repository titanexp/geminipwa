# GeminiPWA titanexp β 開発・検証ログ

## 2026-10-25 — 前セッション引き継ぎ監査

### 対象と不変条件

- 正本: `D:\Digital River\PWA\geminipwa-deploy`（`https://github.com/titanexp/geminipwa` の `main`）。
- β版 `titanexp` のみが対象。通常版、`titan823`、他のローカル複製には今回変更しない。
- アプリのバージョン番号は変更しない。既存設定・会話履歴・APIキーは変更しない。
- API側の推論や出力品質を低下させる黙示的な近似・設定変更は行わない。

### 引き継いだ実装（2026-10-22 時点の既存コミット）

- Gemini 3.8 Flash / Gemini 4 Argon の Thinking Level、旧モデルの Thinking Budget と Flex の設定分岐。
- DeepSeek `deepseek-flash`（V4.1 Flash）、思考 OFF / Low / High / Max、`thinking.type` と `reasoning_effort` の送信。
- DeepSeek Flash のJPEG/PNG/GIF/WebP入力。未対応モデルへの添付は黙って破棄せずエラーにする。
- DeepSeekストリーミング中に思考と本文が同時に届くケースの処理。
- DeepSeek Search / Fetch は自動有効化していない（別料金・別APIによる意図しない課金を避ける）。

### 2026-10-25 実施した確認

1. `git status -sb` は `main...origin/main`、変更なし。ローカルコミットとリモート `refs/heads/main` はともに `ee0ad1e4ec604f08723b2a9ed296beb975de6064`。
2. `node --test tests/deepseek_v41_request.test.cjs`：PASS。送信JSON、OFF/Low/High/Max、画像入力、旧モデル、ストリーム、Aggregator分離、埋込JavaScript構文を検証。
3. `node --test tests/gemini38_request.test.cjs`：PASS。3.8 / Argon、既定値、Flex、2.5系、埋込JavaScript構文を検証。
4. `node --test tests/history_compact_layout.test.cjs`：PASS。
5. `node --test tests/history_meta_cleanup.test.cjs`：PASS。
6. `node --test tests/mobile_text_selection.test.cjs`：PASS。
7. `https://titanexp.github.io/geminipwa/` を実際にHTTP取得し、200応答および `deepseek-flash`、単一Thinking選択UI、Gemini Argon設定の存在を確認。
8. DeepSeek公式のモデル一覧・Thinking Mode・Pricing、Google公式Gemini Thinking資料と実装設定を照合。2026-10-25現在、DeepSeek Flashの正式APIモデル名は `deepseek-flash`（公式がFlash-1017への更新を告知）。

### 残件と検証範囲

- **未検証:** DeepSeekの実APIキーを用いたエンドツーエンド送信、課金・レート制限・ブラウザ別でのネットワークエラー。上のPASSはモック通信および静的・ブラウザ表示確認であり、実API疎通を保証しない。
- **未検証:** Geminiの生成結果をAntigravityと同条件で比較する実通信テスト。PWAのAPI要求差とサーバー側モデル差の切り分けが必要。
- 最新仕様は変化し得るので、実通信確認時には `https://api-docs.deepseek.com/` と `https://ai.google.dev/gemini-api/docs/thinking` を再照合する。
- 本引き継ぎではAPIキーを読み出さず、実API呼び出しを行わず、バージョン番号を変更しなかった。
