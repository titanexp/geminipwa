# GeminiPWA titanexp β 開発・検証ログ

## 2026-12-14 — Gemini 3/4 Thinking Level 対応

- Gemini 4 Carbon・Neon・Hydrogen およびGemini 3.6 Flash、3.5 Flash-Lite、3.1 Flash-Lite等に、選択モデル別のThinking Levelを追加。モデル既定、Low、Medium、High、対応モデルではMinimalが選択可能。
- Gemini 3.8 Flashと4 Argonの既存専用設定を維持。Gemini 2.5系の旧数値Thinking Budgetも維持する。
- 新しい設定は `geminiThinkingLevelsByModel` にモデルID別で保存。チャット作成時の設定スナップショットには `thinkingLevelsByModel` を含める。
- Gemini 3/4の送信JSONは `generationConfig.thinkingConfig.thinkingLevel` を使用し、既存の `thinkingBudget` や互換しないサンプリング設定を混入させない。未指定時はモデル既定の動作に任せる。
- AntigravityのExtra / XHighは、直接 `generateContent` REST APIでの互換性を保証できないため選択欄には追加していない。
- 根拠：Google/Firebase Thinking docs https://firebase.google.com/docs/ai-logic/thinking および Google Gemini API https://ai.google.dev/gemini-api/docs/thinking 。Gemini 4 APIに関する実通信報告も照合。
- 回帰試験：`node --test tests/*.test.cjs` 13/13 PASS。実装から抜き出したリクエスト生成とUIモデル切替を検査。APIキー・IndexedDB・通常版ローカル未コミット作業には触れていない。
- 未検証：実ユーザーAPIキーを用いた有料APIリクエスト、サーバー側のレート制限/モデルアクセス可否、ブラウザ内ユーザーデータ固有の不整合。

## 2026-12-12 — モデル一覧のみ更新・公開版検収

### 作業対象と方針

- 正本は `D:\Digital River\PWA\geminipwa-deploy`、公開先は `https://titanexp.github.io/geminipwa/`。
- 通常版 `titan823`、他の複製、ユーザーデータ、IndexedDB、保存済みAPIキー、アプリのバージョン番号、Service Worker、送信ペイロードの構築ロジックは変更しない。
- 追加したのは公式APIのモデル選択肢。既存モデルIDは消さず、旧選択を保持する。

### 内容・根拠

- Gemini：`gemini-4-carbon`, `gemini-4-neon`, `gemini-4-hydrogen`, `gemini-3.8-flash`, `gemini-3.1-flash-lite`。
- Gemini画像：`gemini-nano-banana-3`, `gemini-nano-banana-2.1` をチャット用ドロップダウン、画像用ドロップダウン、画像モデル判定配列、画像モデル表示メニューに追加。
- Claude：`claude-fable-5-2`, `claude-opus-5-5`, `claude-sonnet-5-5`, `claude-haiku-5-5`。
- OpenAI：`gpt-6.3-astra`, `gpt-6.2-sol`, `gpt-6.1-terra`, `gpt-6-luna`。
- xAI：`grok-4.7`。DeepSeekの現行正式モデル `deepseek-flash` / `deepseek-v4-pro` は更新不要と確認。
- 既存 `gemini-4-argon` は、2026-12-15よりCarbonへAPIルーティングされる予定のため「旧・互換モデル」へ移した（値は保持）。
- 既存のOpenAIモデル選択グループで抜けていた `</optgroup>` のみ修復した。
- 公式資料：
  - https://aistudio.google.com/docs/models
  - https://platform.claude.com/docs/en/models/overview
  - https://developers.openai.com/api/docs/models
  - https://docs.grok.com/developers/models
  - https://api-docs.deepseek.com/

### 検収

- 初回一覧更新：`e9540a0`。グループ修正・専用テスト追加：`9dc2429`。
- `node --test tests/*.test.cjs`：10/10 PASS（既存5、モデル一覧新規5）。
- 一覧の重複なし、旧モデルID保持、画像モデルIDの表示先同期、Live API専用モデルの混入なし、既定値不変。
- `git diff --check`：PASS。変更箇所は一覧とテスト・本ログのみ。
- GitHub `origin/main` に両コミットのpush成功。GitHub Pagesの `index.html` をキャッシュ回避でHTTP取得し、HTTP 200および `gemini-4-carbon`, `gemini-nano-banana-3`, `gpt-6.3-astra`, `grok-4.7` の含有を確認。
- PWAのナビゲーションは既存 `sw.js` のネットワーク優先方式。ブラウザ内の既存タブやオフラインキャッシュは、再読み込みしない限り旧画面を保持する可能性がある。

### 明示的に対象外

- 新規モデルごとの生成API互換性・思考設定・画像オプション・料金・権限に関する実通信試験は実施していない。リスト掲載は成功するAPI呼び出しを保証しない。
- 現在のGemini送信処理は、`gemini-3.8-flash` と `gemini-4-argon` のみ特別扱いする。新規Gemini 4モデルでは旧 `thinkingBudget` を保存している場合に非互換パラメータ送信の可能性が残る。依頼が「モデル一覧だけ」なので送信ロジックは変更していない。
- 既存のブラウザ保存値やAPIキーを読み出しての実通信は行っていない。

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
