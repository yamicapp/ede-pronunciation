# EDE Pronunciation V1 手動テストケース

公開後、以下を順に確認してください。

## 基本

- `I like dogs.`
- `She plays tennis after school.`
- `Do you like music?`
- `I'm happy.`
- `I don't know.`
- `Where's my book?`

## 句読点

- `Yes, I do.`
- `Really? That's great!`
- `My brother's bag is blue.`

## 長文

- `I usually play soccer with my friends after school.`

## 期待結果

- URL fragmentから英文が完全一致で復元される
- 1.0×が毎回の初期値
- 0.75×、0.5×が機能する
- 全文再生が機能する
- 各英単語がタップ可能
- `I'm`, `don't`, `Where's`, `brother's` が途中で分割されない
- 句読点は発音用ボタンにならない
- 新しい発音開始時に前の音声が重ならない
