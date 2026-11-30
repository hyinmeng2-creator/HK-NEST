# 交作业部署指南（GitHub Pages 在线版）

> 目标：把 `HK-NEST` 文件夹里的代码上传到你的 GitHub 仓库，老师通过一个网址直接打开检测，无需安装任何软件。
> 你的仓库：https://github.com/hyinmeng2-creator/HK-NEST
> 线上地址（上传生效后）：https://hyinmeng2-creator.github.io/HK-NEST/

## 一、解压后你会看到什么

解压 `HK-NEST-MVP.zip`，里面是一个 `HK-NEST` 文件夹，**全部是网页源码，不是安装包**：

| 文件 / 文件夹 | 作用 | 老师会不会看到 |
| --- | --- | --- |
| `index.html` | 代理工作台主界面 | ✅ 主入口 |
| `visitor.html` | 访客对话页（演示跨语言收发） | ✅ 从工作台「访客链接」进入 |
| `tests.html` | 28 项验收 + 回归测试页 | ✅ 可直接看红绿结果 |
| `src/` | 程序代码模块 | 后台代码，不用单独打开 |
| `docs/` | 清洗后的房源 CSV/JSON、模板、本指南 | 备查材料 |
| `scripts/` | Excel 导入脚本 | 备查材料 |
| `README.md` | 项目说明与边界口径 | 备查材料 |

**数据状态**：第一次打开自动载入 16 条房源、8 个会话、4 份区域画像；页面上的操作存在浏览器本地，刷新不丢；点工作台顶部「重置演示数据」可还原初始状态。

## 二、上传代码到仓库（浏览器操作，不需要装 Git）

1. 打开 https://github.com/hyinmeng2-creator/HK-NEST ，登录你的账号。
2. 点页面上方 **Add file → Upload files**（新增文件 → 上传文件）。
3. 把解压出来的 `HK-NEST` **文件夹里面的内容**（`index.html`、`visitor.html`、`tests.html`、`src`、`docs`、`scripts`、`README.md`）全部拖进上传区。
   - 注意：拖进去的是文件夹**里面**的东西，不要套一层 `HK-NEST` 目录，否则网址会变成 `/HK-NEST/HK-NEST/`。
4. 页面底部 **Commit changes**（直接用默认提交说明即可）。
5. 等待约 1–2 分钟，让 GitHub Pages 重新发布。

> 旧的线上版本是早期单文件原型，这次上传会用新的 `index.html` 把它覆盖掉；`src/`、`visitor.html`、`tests.html` 是新增文件。

## 三、确认 Pages 已开启（一般原来就开着）

1. 仓库页点 **Settings → Pages**。
2. **Source** 选 `Deploy from a branch`，**Branch** 选 `main`（或 `master`），文件夹选 `/ (root)`，保存。
3. 页面上方会给出线上地址，即 https://hyinmeng2-creator.github.io/HK-NEST/ 。

## 四、老师检测的三个入口

上传生效后，老师打开：

- 工作台：https://hyinmeng2-creator.github.io/HK-NEST/
- 测试页（28 项全绿）：https://hyinmeng2-creator.github.io/HK-NEST/tests.html
- 访客页示例：https://hyinmeng2-creator.github.io/HK-NEST/visitor.html?thread=t3
  （t3 是英文客户 David Miller；也可在工作台打开其他会话后，点顶部「访客链接」复制对应地址）

## 五、上传后自己先自检一遍

1. 打开工作台，左侧应能看到「張先生」「何太太」等待跟进会话；右侧房源列表有 15 条在盘、1 条已预订。
2. 打开 `tests.html`，顶部应显示 **共 28 项：通过 28，失败 0**，背景绿色。
3. 打开 t3（David Miller），在底部用中文发一句回复，再打开访客链接，确认客户侧看到英文译文（词库未覆盖的片段会标「待翻译」，属正常兜底）。
4. 点顶部「合规记录」，能看到审计留痕和自动回复复盘队列。

## 六、常见问题

- **打开网址是空白 / 报错**：多半是文件传成了套一层目录。确认仓库根目录直接能看到 `index.html`，而不是 `HK-NEST/index.html`。
- **还是旧界面**：Pages 发布有 1–2 分钟延迟；浏览器强制刷新（Ctrl/Cmd + Shift + R）清缓存。
- **测试页有红色失败**：不要在线上改；先在本地确认 `tests.html` 全绿后重新上传。
- **要不要连数据库 / 大模型 key**：不需要。本版为无服务器纯前端 MVP，房源来自内置 Excel 导入数据，AI 回复与翻译均为 mock / 本地词库兜底，报告中按 README 第七节的口径说明边界即可。
