# 音标数据来源与许可

离线音标使用 [open-dict-data/ipa-dict](https://github.com/open-dict-data/ipa-dict) 的 General American 数据子集，固定版本为 `972cd67dd5f96bc5660e28070cde26e3928abcd7`。上游美式数据源自 [lingz/cmudict-ipa](https://github.com/lingz/cmudict-ipa)，重音由 [syllabify](https://github.com/kylebgorman/syllabify) 辅助添加。随网站一起分发的完整许可与归属说明位于 [pronunciation-license.txt](dist/pronunciation-license.txt)。

保留上游的美式 IPA 符号习惯，将暗 l 符号 `ɫ` 统一显示为 `l`。有多个读音时选择一个参考读音；动词 overload 单独修正为本课语境的读法。音标是学习参考，不表示只存在一种正确读法。

词典未覆盖的技术词条、部分人名和项目名在 `data/pronunciation-overrides.json` 中提供补充转写，页面标为“补充参考”。人名和项目名可能有不同地区读法。多词术语按单词组合，页面标为“分词参考”，不宣称是词典收录的完整术语连读音标。词典条目显示“词典音标”。

补充条目抽查参考包括 [Cambridge 的 Jacobian 读音](https://dictionary.cambridge.org/us/pronunciation/english/jacobian)、[Cambridge 的 tuple 读音](https://dictionary.cambridge.org/pronunciation/english/tuple) 和 [Wiktionary 的 kinematics 条目](https://en.wiktionary.org/wiki/kinematics)。其余补充转写不冒充这些词典的逐项收录结果。

朗读由浏览器 Web Speech API 调用设备声音完成，与离线音标是两个独立来源。优先选美式声音；若设备只有其他英语声音，页面说明口音差异。浏览器可能将部分系统声音交给在线语音服务，实际可用性由设备决定。音标显示无需联网。

重新生成音标：

```powershell
node scripts/build-pronunciations.cjs
```

也可将固定版本的 `en_US.txt` 路径作为参数传入以离线构建。生成脚本对未覆盖词显式报错，不以拼写规则静默猜测。
