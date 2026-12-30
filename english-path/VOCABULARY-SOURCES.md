# Leaf 2000 词库：来源、许可与编排

此版本包含 **2000 个不重复的英文词头**，每个词头有中文释义、英文完整例句与例句中文译文。词形变化可用于例句，数据的 `exampleForm` 和 `forms` 明确记录对应关系；不会将所有过去式、复数形式重复计为新词。释义保留常用多义项，例句只示范其中一种用法，不代表所有含义。

## 词条与释义

- 来源：[skywind3000/ECDICT](https://github.com/skywind3000/ECDICT)
- 固定版本：`39cfb9672c0906b63569e0453c2e6abfb9ab182a`
- 许可：[MIT](licenses/ECDICT-MIT.txt)，Copyright (c) 2025 Linwei。
- 从包含中文释义、频次标记和可用例句的常用单词中，按 ECDICT 的 BNC 顺序编排，并保留原站生活主题词。部分功能词释义由 Leaf 修订。
- `rank` 是 **本学习词表内的顺序**，不是该词在原始语料库的绝对排名；本表不是官方 Oxford 2000、考试词表或严格 BNC 前 2000 词。
- 分组：基础 1000、进阶 500、拓展 500；90 天每天 22–23 词，完整覆盖一次。推荐结合旧词复习延长实际学习时间，不以“浏览完成”认定掌握。

## 英文例句与中文翻译

除 Leaf 原创例句外，双语句子来自 **Tatoeba**，通过 ManyThings 格式的中英双语语料镜像取得：

- 原项目：[Tatoeba](https://tatoeba.org/) / [ManyThings bilingual sentence pairs](https://www.manythings.org/anki/)
- 固定镜像：[cmn.txt](https://github.com/StephenRLau/machine_learning_notes/blob/18a1eb450e8411c2eb0157d5011315ad83d286a0/a/nlp/seq2seq_machine_translate/dataset/cmn.txt)
- 每一对句子在原数据中标有 **CC-BY 2.0 (France)**，保留原始 `credit`，包括英语句子与中文句子的 ID 和作者。
- 许可：[Creative Commons Attribution 2.0 France](https://creativecommons.org/licenses/by/2.0/fr/)；[完整法律文本](https://creativecommons.org/licenses/by/2.0/fr/legalcode)。可以复制、分发及改编，但须署名并保留许可链接。句子未作改写；筛选、分组、相邻词片段提取不修改原句内容。中译文可能混用简繁体。
- 网站在每条例句旁显示署名与英语原句链接。两种语言的原句 ID 均在 `credit` 中，可通过 `https://tatoeba.org/en/sentences/show/<ID>` 查询。
- 原创例句标记为 `Leaf original`，原始 120 条主题记录去重后并入 2000 词；同一个英语短句可示范多个不同单词，因此例句文本不要求互不重复。每个词都有与之相匹配的例句。

## 可复现构建与检查

构建脚本为 `scripts/build-vocabulary.py`。原始大文件不部署；输入校验值和实际构建统计存于 `data/vocabulary-build.json`。已发布数据存于 `vocabulary.js`，普通用户与部署不依赖第三方在线 API。

下载上述固定版本的 `ecdict.csv` 和 `cmn.txt` 到外部缓存目录，将后者命名为 `cmn-full.txt`，执行：

```sh
python3 english-path/scripts/build-vocabulary.py --cache /path/to/cache
```

脚本筛选 5–15 词的例句，检查完整标点和双语署名，并排除一组不适合作为日常练习的内容。自动筛选不能代替全面人工语言审校；若发现译文或用法不合适，可在仓库反馈具体词条。构建时的词频、译文和句子质量受开放源数据影响。
