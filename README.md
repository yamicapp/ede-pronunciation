# EDE Pronunciation

EDEの解答PDFに印刷するQRコードから開く、無料の英文発音確認ページです。

## 公開URL

`https://yamicapp.github.io/ede-pronunciation/`

## QRに入れるURL形式

推奨形式：

```text
https://yamicapp.github.io/ede-pronunciation/#text=I%20like%20dogs.
```

JavaScriptで生成する場合：

```js
const base = "https://yamicapp.github.io/ede-pronunciation/";
const sentence = "She plays tennis after school.";
const url = `${base}#text=${encodeURIComponent(sentence)}`;
```

Pythonで生成する場合：

```python
from urllib.parse import quote

base = "https://yamicapp.github.io/ede-pronunciation/"
sentence = "She plays tennis after school."
url = f"{base}#text={quote(sentence, safe='')}"
print(url)
```

## V1仕様

- 専用アプリ不要
- GitHub Pages上の静的HTML/CSS/JavaScriptのみ
- 有料TTS API不使用
- 固定音声ファイル不使用
- ブラウザのWeb Speech API (`SpeechSynthesis`) を使用
- 英語音声は `en-US` を優先
- 全文再生
- 停止
- 再生速度：
  - 1.0×（デフォルト）
  - 0.75×
  - 0.5×
- 英単語をタップすると、その単語だけ発音
- `don't`, `I'm` などのアポストロフィを含む語を1語として扱う
- 句読点だけはタップ対象にしない

## GitHubへのアップロード

このフォルダ内の以下のファイルを、`yamicapp/ede-pronunciation` リポジトリのルートへ配置します。

- `index.html`
- `styles.css`
- `app.js`
- `.nojekyll`

既存のREADMEをこのREADMEへ置き換えても構いません。

ブラウザだけで行う場合：

1. GitHubで `yamicapp/ede-pronunciation` を開く
2. `Add file` → `Upload files`
3. 上記ファイルをドラッグ＆ドロップ
4. `Commit changes`
5. GitHub Pagesの反映後、公開URLを開く

## 動作確認

次のURLをスマホで開きます。

```text
https://yamicapp.github.io/ede-pronunciation/#text=She%20plays%20tennis%20after%20school.
```

確認項目：

1. 英文が正しく表示される
2. 「全文を再生」で英文が読まれる
3. 1.0×が初期選択
4. 0.75×、0.5×へ切替可能
5. `plays` などの単語をタップすると、その単語だけ発音
6. 別の発音を開始すると前の発話が重ならない
7. iPhone / Androidの標準ブラウザで確認する

## EDE PDF側の契約

EDE側では各解答英文から上記URLを生成し、**15mm × 15mm固定QR**として解答行の最右端へ配置します。

QRコードには音声データを含めません。英文をURL fragmentとして渡すだけです。

## 注意

音声の声質・アクセントは端末やブラウザに搭載されている英語音声によって異なります。
V1では全端末で同一話者に固定する機能は実装しません。

モバイルブラウザでは自動再生が制限されるため、QR読取後に「全文を再生」を押す方式を正式動作とします。
