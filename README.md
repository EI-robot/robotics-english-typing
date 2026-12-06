# 工程英语打字教程

这是为有大学英语六级经历、从事机器人与运动控制的学习者设计的专业英语教程。重点练习技术阅读中的常用词、工程搭配与机器人控制术语。每天安排 20 至 30 分钟，课程共 **20 周、140 课、500 个不重复的目标词或短语**，包含 100 课新词与 40 课复习应用。每课最多新增 5 个目标项，可按实际复习负担延长完成时间。

在线学习：[LexiLab 工程英语打字课](https://robotics-english-typing-15226.youngweineng.chatgpt.site)。在线版本开放访客试学，使用 ChatGPT 注册 / 登录后可保存个人资料和同步学习进度；本地运行保留访客模式。

## 开始学习

首页的[今日 25 分钟](dist/daily.html)包含 5 分钟到期复习、7 分钟拼写与听读、8 分钟口语和 5 分钟写作。14 天灵巧手主题课含 42 个术语和 14 篇原创短文，覆盖抓握、摩擦、指尖力、多指协调、接触控制、手内操作和实验汇报。完成一课后，下次会定位至第一课尚未完成的内容。用 AI 练口语或检查草稿时，可先在助教页面核对文字，再自行发送。

到期复习合并原课程、工作台和主题课的到期项目，每组最多 5 项。原课程和工作台中相同的内置词只出一道题，结果分别写回两套记录。初次完成主题词拼写后会安排次日回忆，后续沿用原来的复习间隔。访客在本机保存，登录后主题课和回忆统计随账号同步。旧课程、工作台若有未同步的本机改动，请先到对应页面同步，再读取到期词。

课文中的实验场景为原创练习。抓握与接触模型可参阅 [Modern Robotics 第 12 章](https://modernrobotics.northwestern.edu/chapters/chapter12/)，控制术语可参阅 [MIT Manipulation 的机械臂控制章节](https://manipulation.csail.mit.edu/force.html)。

### 专业学习工作台

打开 `dist/studio.html`，或从原课程页底部进入工作台。无需 API 密钥，可使用：

- UTF-8 CSV、TSV、JSON 外部词库导入，预览有效行、错误与重复项；支持中英文表头及专业分类。
- 专业筛选、单词搜索、手动添加、词库导出和拼写卡牌；练习使用稳定自定义 ID 保存复习日期。
- 三篇原创专业阅读材料，以及自定义文章；分句朗读、隐藏原文、收藏生词和跟读录音回放/下载。
- 基于阅读材料的写作草稿、词数与目标词统计、导出。
- 工作台数据整体备份与恢复。原有课程的进度独立保留，不会被词库导入覆盖。

词库必须有 `word` 和 `meaning`，其余可选列是 `domain`、`ipa`、`phrase`、`sentence` 和 `translation`。JSON 为数组或包含 `words` 数组的对象。大小写与空白归一化后的单词、释义、专业三者相同才判定重复，不合并跨专业义项。每次最多 5000 项、2 MB 文件，自定义词库最多 10000 项。缺失音标和例句保留为空，不由本地功能猜测生成。

未登录时内容保存在当前浏览器；登录后，课程与工作台分别保存到云端，并保留当前账号的本机缓存。录音只在当前页面临时保存，离开前请下载。录音不提供发音评分，写作统计不等于 AI 语言批改。登录后可进入“AI 助教”，使用硅基流动的情景对话、阅读讲解、写作反馈、术语解释与图像卡牌。反馈是辅助学习建议，需要自行核对；不提供经过验证的英语水平或发音评分。

直接用浏览器打开 `dist/index.html` 即可使用，无需安装依赖。保持文件夹中的 CSS 和 JavaScript 文件在原位置。浏览器若限制本地文件存储，使用下方的固定本地网址。

已经安装 Node.js 时，也可以在此目录执行：

```powershell
npm start
```

然后打开 <http://127.0.0.1:4173>。使用同一个浏览器和网址，进度才会留在同一个存储空间。关闭服务器后，本地网址暂时无法访问；再次运行即可继续。直接打开文件与通过本地网址学习是两个独立的进度空间，可以导出和导入进度进行转移。

## 每天怎么练

单词练习和词汇手册均显示美式 IPA。进入新题时默认自动发音，支持手动重听、关闭自动发音、三档语速及英语声音选择；设置随进度保存。优先采用设备上的美式英语声音。若设备尚未加载声音，会在声音就绪后重试；浏览器阻止自动播放时，可点击“重听发音”启用。

无提示回忆阶段隐藏音标且不自动发音，避免泄露答案；查看提示或答对后再显示和朗读。进入下一题、暂停、离开练习和切换到后台时会取消当前朗读，避免声音排队。发音源与音标来源独立，详见 [音标数据来源与许可](THIRD_PARTY_NOTICES.md)。

1. 用 5 分钟复习到期词，先回忆再看提示。
2. 用 7 分钟学习最多 5 个目标词与搭配。
3. 用 7 分钟输入例句并理解含义，改写其中一两句。
4. 用 4 分钟遮住英文，从中文回忆目标词。
5. 用 2 分钟写自己的表达。建议写 30 至 60 词，时间不足时至少写 20 词。

这是默认 25 分钟分配。页面可选 20、25 或 30 分钟，并随时保存返回。题目提前打完时，剩余时间用于朗读、改写和自检；不需要再开一课。写作只统计词数，不自动判断语法、词汇用法或技术结论。

前两天如果觉得目标词熟悉，重点练习搭配和自己的表达；无提示回忆率低于 60% 时，可以先练前 3 个词，保存后下次完成剩余内容。课程序号表示学习顺序，不要求连续 140 个自然日完成。首页每次显示 4 周，可用阶段选择器浏览全部课程。

## 专业课程内容

| 周次 | 主题 | 示例词汇 |
| --- | --- | --- |
| 第 1 周 | 技术阅读、需求、论证和评估 | clarify, ambiguous, constraint, trade-off, validate |
| 第 2 周 | 调试、集成和工程取舍 | reproduce, discrepancy, robust, overhead, bottleneck |
| 第 3 周 | 控制、轨迹和灵巧操作 | disturbance, saturation, reference frame, impedance, dexterity |
| 第 4 周 | 论文阅读、实验与研究表达 | ablation, generalization, formulation, compensate, quantify |
| 第 5 周 | Python 与程序表达 | scope, mutable, iterable, traceback, edge case |
| 第 6 周 | C++ 与内存管理 | translation unit, lifetime, ownership, dangling pointer, polymorphism |
| 第 7 周 | Linux Git 与构建工具 | race condition, mutex, staging area, linker, toolchain |
| 第 8 周 | ROS 2 系统结构 | publisher, subscriber, callback group, lifecycle node, remapping |
| 第 9 周 | ROS 2 通信与时序 | quality of service, durability, latency, jitter, transform tree |
| 第 10 周 | 机器人几何与空间表示 | quaternion, homogeneous transformation, twist, wrench, configuration space |
| 第 11 周 | 运动学与运动规划 | inverse kinematics, Jacobian, manipulability, collision avoidance, time parameterization |
| 第 12 周 | 动力学与驱动系统 | mass matrix, generalized force, inverse dynamics, backlash, tendon |
| 第 13 周 | 经典控制与稳定性 | integral windup, damping ratio, Lyapunov function, phase margin, gain margin |
| 第 14 周 | 状态空间与最优控制 | controllability, observability, Kalman filter, Riccati equation, aliasing |
| 第 15 周 | MPC 与轨迹优化 | receding horizon, warm start, slack variable, recursive feasibility, direct collocation |
| 第 16 周 | 接触 抓持与灵巧手 | friction cone, force closure, grasp matrix, synergy, admittance control |
| 第 17 周 | 物理仿真与数值设置 | time step, solver tolerance, collision geometry, contact impulse, real-time factor |
| 第 18 周 | 强化学习核心词汇 | rollout, advantage, policy gradient, replay buffer, temporal difference |
| 第 19 周 | 模仿学习与仿真迁移 | behavior cloning, covariate shift, domain randomization, system identification, privileged information |
| 第 20 周 | 实验统计与数值计算 | confidence interval, automatic differentiation, conditioning, checkpoint, hyperparameter |

每个词条包含词性、中文释义、常用搭配、原创专业例句、中文译文和用法提示。词库可按主题、英文、中文或搭配查找。单词与有独立专业含义的多词术语分开计为目标项，大小写与连字符变体不重复计数。没有将该词表包装为经过语料频次排名的统计词表。

每周最后两天不加新词，使用已练词汇回忆与写作。不要把课程完成率、打字准确率直接当作词汇掌握率。

## 复习与保存

看着英文照打不提升记忆等级。无提示回忆第一次答对后，复习间隔依次为 1、3、7、14、30 天，按每次成功回忆的日期递推。同一天重复成功不会继续拉长间隔。答错或使用提示后，第二天再练。

新词课优先复习最多 10 个到期词；超过 20 个到期词时建议先做最多 15 个复习。可在首页点击“只复习到期词”，不增加新词、不推进课程天数。漏学时继续下一课即可。

访客进度存放在当前浏览器的 localStorage 中。登录后，当前题目、输入、写作、复习日期、完成情况以及工作台词库和文章会自动同步；另一台设备登录同一账号即可恢复。访客原始数据不会自动归入账号，需要在课程页和工作台分别点击“导入本机访客记录”。更换账号使用独立缓存。断网时继续本机保存，恢复后可点击“立即同步”；关闭页面前请确认显示“已同步”。两个设备同时修改时会要求选择版本，并可先下载两份记录。建议每周仍导出一次备份。

发音使用设备上的浏览器语音，需要可用的英语语音。本地学习与发音不调用 AI 接口；登录后的云同步会访问本站接口；浏览器的具体语音是否依赖网络由设备决定。未安装英语语音时，打字练习仍可正常完成。

## 学习检验

每周自测时，不看例句，选 5 个词写 50 至 80 词，再朗读 60 秒。检查搭配是否自然、论证是否保留条件、句子的意思是否能解释。两次相隔至少 3 天都能无提示回忆，并能在新句子中使用，可以暂记为熟悉。

本课程的 500 项中包含熟词与专业短语，不承诺词汇量净增加 500，也不把六级成绩换算为当前 CEFR 等级。所有工程例句均是原创的假想情境，并非真实实验结论。专业语境参考见 [词汇选材与资料](docs/VOCABULARY_SOURCES.md)。

扩展版本保留原来 100 个目标项的 ID 和前 28 课对应关系，已有学习记录可以继续使用。存档校验根据实际课程长度处理后续课程，备份格式和浏览器存储键保持兼容。

## AI 助教与图像卡牌

在专业工作台打开“AI 助教”，或在阅读、写作、卡牌页点击对应 AI 按钮。对话可选择专业和场景；语音输入需浏览器支持，识别结果先转为可编辑文字，再由你点击发送。英文回复可用设备语音朗读。

只有点击发送时，所填专业、学习材料及近期对话才会发送给硅基流动。文本模型为 Qwen/Qwen3-8B，图像模型为 Kwai-Kolors/Kolors，均已完成真实接口试调用。模型输出按纯文本显示。图像由 R2 按账号保存，经登录验证后读取；卡牌的英文、释义与既有音标由网页显示。已生成的匹配插画在翻面后可用于卡牌联想，不在无提示回忆前泄露答案。

密钥使用服务端 SILICONFLOW_API_KEY；本地可放在忽略的 .env.local，线上需配置为 Sites secret，修改后重新部署。公开仓库只含空白 .env.example。公众站点默认每账号每日最多 30 次文本、3 次图像，本站合计每日最多 200 次文本、10 次图像，均按 UTC 日期计数。失败尝试也计数，重复同一请求 ID 不会重复调用。可通过同名环境变量调整，避免公开服务无上限消耗模型费用。

AI 学习记录与图片引用随工作台同步。为控制上下文与数据大小，仅保留最近 12 条对话消息和 20 张卡牌引用；可导出反馈与下载插画。浏览器麦克风识别的实际可用性仍取决于设备与浏览器。

接口依据：[硅基流动文本接口](https://docs.siliconflow.cn/docs/api/chat-completions-post)、[图像接口](https://api-docs.siliconflow.cn/docs/api/images-generations-post)。后端实现与验收边界见 [AI 接入说明](docs/AI-INTEGRATION.md)。

## 维护与验证

界面与课程使用原生 HTML、CSS 和 JavaScript，没有运行时第三方依赖。`dist/course.js` 保留最初课程并组装完整课程；`dist/professional-vocabulary.js` 包含新增 400 个专业目标项；`dist/engine.js` 管理复习与存档校验；`dist/app.js` 管理学习交互。课程长度和界面计数由数据生成。

服务端为 Cloudflare Worker ESM，源文件 `worker/api.mjs`；`node scripts/build-worker.cjs` 将现有页面和验证器打包到 `dist/server/index.js`，无需新增运行时依赖。`.openai/hosting.json` 的 `d1: "DB"` 由 Sites 提供数据库。`drizzle/` 为追加式数据库迁移，已应用的 SQL 不应修改。

云端保存 ChatGPT 提供的站内用户 ID、学习资料以及你选择同步的记录，由站点维护者管理；不保存 ChatGPT 密码或 API 密钥。各接口按服务端认证身份隔离账号，不使用客户端传入的用户 ID 选择数据。单份课程或工作台云记录的请求上限为 1,800,000 UTF-8 字节；超限时本机记录保留，请导出整理。录音不上传云端。

开发验证（云端测试使用 Node 22.13+ 的 SQLite；不会连接生产数据库）：

```powershell
npm install
npm test
```

浏览器测试使用 Playwright，在当前 Windows 环境优先使用已安装的 Chrome。其他环境需要可用的 Playwright Chromium。测试使用独立端口 4174 和临时浏览器配置，不操作真实学习进度。

验证覆盖课程完整性、回忆调度、同日重复回忆、完整一课、提示与错答、刷新续学、暂停、词汇检索、导入导出、本地文件打开及手机布局。实际长期记忆效果需要持续学习后检验；发音音质取决于设备。

## 参考

交互参考 [edclub 习字丛林](https://www.edclub.com/zh/library/%E4%B9%A0%E5%AD%97%E4%B8%9B%E6%9E%97) 的课程分段与即时反馈，未复制其课程、代码或素材。

学习方法参考 [British Council 词汇学习建议](https://www.britishcouncil.org/voices-magazine/ten-ways-learn-new-words-language-learner) 中的语境、搭配与分散复习建议，以及 [Remembering vocabulary](https://www.teachingenglish.org.uk/professional-development/teachers/knowing-subject/remembering-vocabulary) 中的主动回忆与重复使用建议。本课的具体词量、时间和复习间隔为可调整的执行安排。
