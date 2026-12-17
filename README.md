# Hao105.github.io

鍾孟浩的技術筆記與履歷：https://hao105.github.io/

由 GitHub Pages 以 Jekyll 自動建置，push 到 `main` 後約一分鐘更新，不需要在本機建置。

## 新增一篇筆記

複製 `_drafts/template.md` 到 `_posts/`，檔名改成 `2026-12-17-my-note.md`（日期加英文短名，會成為網址），填好開頭欄位後 push。首頁、分類、標籤、搜尋和 RSS 都會自動更新。

| 欄位 | 用途 |
| --- | --- |
| `title`、`description` | 標題與摘要 |
| `categories` | 一個分類 |
| `tags` | 任意數量的標籤 |
| `cover` | 封面上的短字，例如指令或關鍵字；省略時顯示分類 |
| `color` | 封面配色：`mint`、`pine`、`sun`、`ink` |
| `image` | 選填，改用圖片當封面，例如 `/assets/photo.jpg` |
| `featured: true` | 放進首頁最上方的精選，取最新 3 篇 |
| `source` | 選填，原始檔連結 |

支援 `mermaid` 流程圖與 `> [!WARNING]` 提示框。內文若出現 `{{ }}` 或 `{% %}`（例如 Helm），要用 `{% raw %}` 和 `{% endraw %}` 把內文包起來，否則會建置失敗或內容消失。

## 其他內容在哪裡

- 履歷：`about.html`，樣式在 `assets/about.css`
- 首頁的三個作品：`_data/works.yml`
- 側欄自介與照片：`_config.yml` 的 `intro`、`photo`
- 版面：`_layouts/`、`_includes/`、`assets/site.css`

折疊區塊要加上 `markdown` 屬性，結尾標籤前留一個空行：

```html
<details markdown="1">
<summary markdown="span">題目</summary>

答案，可以用 **Markdown**。

</details>
```
