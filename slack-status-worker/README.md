# Slack ステータス連携

この Worker は Slack の `:lab:` ステータスの有無だけを返します。URL と応答は公開されるため、研究室にいるかを誰でも知ることができます。

1. Slack アプリに `users.profile:read` を付与してワークスペースにインストールし、トークンと自分の Slack ユーザー ID を用意します。ワークスペースの管理者による承認が必要な場合があります。
2. Cloudflare Workers に `worker.js` をデプロイし、環境変数 `SLACK_USER_ID` とシークレット `SLACK_TOKEN` を設定します。トークンはリポジトリに保存しないでください。
3. `js/labStatus.js` の `LAB_STATUS_URL` に、デプロイ先の URL に `/status` を付けて設定します。

ページを開いたときと、その後 15 秒ごとに状態を確認します。取得できないときは通常のアイコンを表示します。アクセス数に応じて Slack API の呼び出しも増えるため、必要に応じて Worker にキャッシュを追加してください。
