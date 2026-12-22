# ajthreac · 随手记

使用 Astro 构建的个人博客，部署在 GitHub Pages。

## 本地预览

```sh
npm install
npm run dev
```

发布构建可用以下命令生成到 `dist/`：

```sh
npm run build
npm run preview
```

## 写文章

在 `src/content/posts/` 新建 Markdown 文件，并填写标题、发布日期和摘要：

```yaml
---
title: 文章标题
date: 2026-12-22
description: 一句话摘要
section: algorithm
---
```

文章地址沿用 Hexo 的年月日和文件名格式。提交并推送到 `master` 后，GitHub Actions 会自动构建并发布到 GitHub Pages。

个人介绍页面在 `src/pages/about.astro` 中填写。文章的 `section` 可选值为 `algorithm`、`transport` 和 `lang`，分别对应算法、交通和语言分栏。
