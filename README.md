# Mineradio · YouTube Music 二创版

> [!NOTE]
> 本仓库是 [XxHuberrr/Mineradio-paused](https://github.com/XxHuberrr/Mineradio-paused) 的**非官方二创版本**，不是 Mineradio 官网，也不是官方发行版。
> 本项目在 GPL-3.0 下新增了 YouTube Music 登录、音乐库歌单、播放取流、歌词回退和搜索音源筛选。
> 上游版权归原作者 XxHuberrr 所有；本仓库保留原始 LICENSE、NOTICE 与相关署名。
> 详细说明：[docs/YT-MUSIC.md](./docs/YT-MUSIC.md)

## 本仓库相对上游的改动

- YouTube Music：Google 设备码登录 + 系统浏览器 Cookie 登录
- 读取 YouTube Music 资料库歌单、会员 256k 音质
- 首页音乐发现 / 平台推荐默认 YouTube Music，支持 YT 首页实时 Feed
- YouTube Music 搜索、播放、歌词、专辑详情
- 歌词回退：QQ 音乐 → 网易云 → YouTube Music 文本
- 搜索栏「音源」筛选：可只保留 YouTube Music 等指定平台
- 安装器默认目录改为用户目录，避免写入 `C:\Mineradio` 失败

## 下载

- [GitHub Releases（安装包）](https://github.com/lzl0413/Mineradio-YTMusic/releases)
- 源码：`git clone https://github.com/lzl0413/Mineradio-YTMusic.git`

## 🌐 Mineradio 官网：[mineradio.cn](https://mineradio.cn/)

> [!IMPORTANT]
> **Mineradio 官网：<https://mineradio.cn/>**
>
> 请收藏官网，从官网进入下载页，避免误入同名网站或第三方下载页。
> [官网下载入口](https://mineradio.cn/download.html) · [官网链接的网页版：mineradio.art](https://mineradio.art/)

> **上游项目状态：长期停更**
>
> 上游 Mineradio 目前因个人原因处于长期停更状态。感兴趣的个人玩家可随意使用本项目进行创作，也可以自行修改和修复 bug。本二创仓库仍会继续维护 YouTube Music 与 Stage Radio 版本。
>
> 本仓库保留公开源码、历史版本和下载说明，方便个人玩家 Fork、建立分支或制作二创版本。

## 认准官网，避免走错下载页

> [!WARNING]
> **搜索结果标题中的“官网”“官方版”“最新版”，不代表该页面就是 Mineradio 官网。**
> 请检查地址栏，认准 **`mineradio.cn`**；安装包与网盘链接请从[官网下载页](https://mineradio.cn/download.html)进入。
> **已确认冒充官方入口的域名：`mineradiobfq.cn`。请勿误入。**

### 仿冒官网 / 官方入口：请勿误入

**`mineradiobfq.cn` 不是 Mineradio 官网。请勿从该站下载安装包、提交账号信息或付款；请认准 [mineradio.cn](https://mineradio.cn/)。**

| 仿冒域名（仅供辨识） | 已核查的冒充方式 | 正确入口 |
| --- | --- | --- |
| `mineradiobfq.cn` | 页面使用 Mineradio 名称、MR 标识和产品截图；页脚自称“Mineradio官方入口与使用指南站点”，并提供该站自己的网盘下载入口。 | [Mineradio 官网](https://mineradio.cn/) · [官网下载页](https://mineradio.cn/download.html) |

核查日期：**2026-11-09**。以上判定针对“冒充官方身份”，未检测该站安装包，不据此声称其含有恶意程序。域名以纯文本展示，避免误点；同名、相似拼写或加上 `bfq` 等后缀，都不代表官方身份。官网链接的网页版 `mineradio.art` 不在此名单内。

### 第三方软件下载页：认清页面归属

以下是容易混淆的**第三方介绍 / 下载页面示例，并非 Mineradio 官网**。仅供辨识，不作为下载推荐。核查日期：**2026-11-09**。

| 非官网页面 | 页面上的字样或信息 | 如何辨识 |
| --- | --- | --- |
| `shouyou.3dmgame.com` · [3DM 页面](https://shouyou.3dmgame.com/android/555111.html) | 标题为“Mineradio 官方版”，列出的版本为 `1.12`。 | 这是 3DM 的软件下载页；“官方版”字样不能证明页面由 Mineradio 官方运营。 |
| `cr173.com` · [西西页面](https://www.cr173.com/soft/1670750.html) | 标题为“Mineradio音乐软件官方版”，其“官方网站”字段另行指向 `mineradio.cn`。 | 软件站页面与它引用的官网是两个不同入口，请进入官网获取下载信息。 |
| `5577.com` · [5577 页面](https://www.5577.com/s/735837.html) | 标题含“最新版官方”，其“应用官网”字段指向 `mineradio.cn`。 | 不要仅凭“最新版”字样选包；请以官网下载页公布的版本与链接为准。 |

以上仅核对页面信息，未检测这些站点的安装包，不据此认定其为盗版、改包或恶意软件。社区 Fork、二创和转载也不因“非官网”身份自动成为盗版。

---

![Mineradio 暗场启动页](./docs/assets/readme/cinema-beat-smoke.png)

Mineradio 是一款 Windows 桌面沉浸式音乐播放器，把搜索播放、歌词舞台、粒子视觉、3D 歌单架和完整桌面模式组合成一个更接近现场感的私人音乐空间。

## 立即下载 Windows 安装包

> 本仓库是个人二创版，安装包与源码统一从本仓库的 GitHub Release 获取。

| 下载入口 | 推荐人群 | 链接 |
| --- | --- | --- |
| GitHub Release | 所有 Windows 用户 | [下载 Mineradio 2.2.2](https://github.com/lzl0413/Mineradio-YTMusic/releases/tag/v2.2.2) |
| 源码 | 开发者 | [github.com/lzl0413/Mineradio-YTMusic](https://github.com/lzl0413/Mineradio-YTMusic) |

安装时只需要下载并运行 `Mineradio-2.2.2-Setup.exe`。不要把 `.blockmap`、`latest.yml` 或 `win-unpacked` 当成正式安装包。

## 下载或安装被拦截怎么办

小众 Electron 桌面软件、未签名安装包有时会被浏览器、Windows Defender 或 SmartScreen 提示风险。请先确认安装包来自本仓库 Release，文件名是 `Mineradio-2.2.2-Setup.exe`。

1. 浏览器下载栏提示风险时，打开下载列表，点这条下载右侧的 `...` 三个点，选择 `保留` / `仍要保留` / `显示更多` 后继续保留。
2. Windows SmartScreen 弹出蓝色拦截窗口时，点 `更多信息`，再点 `仍要运行`。
3. 如果杀毒软件明确显示木马、高危或已经隔离，不要强行运行；删除该文件后重新从上面的网盘入口下载，仍然异常请带截图反馈给作者。

## 作者支持

如果 Mineradio 陪你多听了一首歌，也欢迎请作者一杯咖啡。

[查看完整支持页](./docs/SUPPORT.md)

![Mineradio 作者支持渠道](./docs/assets/support/mineradio-author-support-poster.png)

Mineradio 2.2.2 是二创稳定版，在 2.2.0 基础上加入 YouTube Music 接入、实时写回、专辑/封面修复、Stage Radio 与窗口布局优化。

## 当前版本

当前版本：`2.2.2`

状态：二创稳定版，包含 YouTube Music + Stage Radio。

> 安全提示：`v1.0.10` 及更早旧安装包不再建议继续安装或传播。请使用本仓库 Release 提供的 `Mineradio-2.2.2-Setup.exe`。

## 核心特性

- 首页包含每日推荐、平台推荐、继续听、听歌画像和我的歌单入口
- 完整桌面模式保留播放器、主页、歌单和桌面交互
- 支持本地 MP4 与 Wallpaper Engine 视觉内容
- 播放后切换到 Emily / 默认播放态视觉，歌词舞台与粒子舞台同步工作
- 基于节奏的电影镜头视觉系统
- 面向长播客和 DJ 曲目的专属视觉模式
- 歌词舞台、自定义歌词、歌词位置与视觉控制
- 自定义专辑封面上传与裁剪
- 右键唤起 3D 歌单架，支持歌单队列浏览
- 网易云音乐账号、搜索、歌单、播客等体验接入
- QQ 音乐搜索、登录态与音源补充接入
- YouTube Music（Google 账号）登录、搜索、资料库歌单、播放、歌词、会员 256K 与首页实时推荐
- YouTube Music 喜欢/取消喜欢、收藏到 YT 歌单、创建歌单和播放历史实时写回
- YouTube Music 平台推荐「老歌重温」、最近播放完整队列、专辑与封面自动补全
- Stage Radio 视觉模式、DIY 视觉预设与 UI 自动隐藏
- 实际播放音质徽章（256K / 160K / 128K）
- GitHub Releases 更新检测与下载入口
- 首次启动内置「默认测试」视觉用户存档，软件内默认视觉参数与该存档一致

## 使用说明

Windows 用户可以从本仓库的 GitHub Release 下载安装包。

正式分发以 `Mineradio-2.2.2-Setup.exe` 为准，不建议直接使用 `win-unpacked` 目录。安装包会创建桌面快捷方式。

已经安装过旧版本的用户可直接运行 `Mineradio-2.2.2-Setup.exe` 完成更新。软件内更新入口只会打开浏览器下载页，不会在客户端内下载或应用补丁。

## 开发运行

需要 Node.js 20+（YouTube Music 接入使用 ESM 依赖，通过动态 `import()` 加载）。

```bash
npm install
npm start
npm run build:win
```

桌面版入口由 Electron 主进程加载本地服务。`npm run build:win` 会生成 Windows NSIS 安装包，产物位于 `dist/`。

## YouTube Music 接入（个人二创）

本仓库在 Mineradio 开源版本基础上增加并扩展了 YouTube Music 平台：

- 使用 Google 账号 **OAuth 设备码**登录（<https://www.google.com/device>），用于账号识别、搜索和播放；
- 通过 **浏览器登录** 或 Cookie 导入保存 `music.youtube.com` 会话，读取资料库歌单并使用会员 256k 音质；
- 搜索、播放、歌词、专辑详情走 Mineradio 原有链路，视觉特效与节拍分析照常工作；
- 播放通过本地 `/api/audio` 中继转发 YouTube 直链，解决 `googlevideo` 只接受有界 Range 的问题。

完整说明、限制与排查见 [docs/YT-MUSIC.md](./docs/YT-MUSIC.md)。

> 注意：设备码登录只能搜索/播放，读音乐库和会员音质需要「浏览器登录（读音乐库）」或 Cookie；
> YouTube 对部分出口 IP 会触发 bot 校验，已加入 VISIONOS 与音频尾部校验改善，但个别网络仍可能受限。红心/收藏/评论写回暂未实现。

## 更新机制

Mineradio 会请求 GitHub Releases latest 检测新版本。远端版本高于本地版本时，应用内更新入口会展示 Release 内容，并通过系统浏览器打开可选网盘线路；即使 Release 附带完整安装包，`2.0.3+` 客户端也不会读取、下载、缓存或应用该附件与补丁。

本地验证更新链路时，可以通过 `MINERADIO_UPDATE_MANIFEST` 指向一个本地 manifest JSON 或 HTTP 地址来模拟线上 Release。

## 第三方音乐平台说明

Mineradio 不是网易云音乐、QQ 音乐或腾讯音乐娱乐集团的官方客户端，也不隶属于任何音乐平台。

项目中的第三方平台接入仅用于个人学习、本地客户端体验和用户自有账号的播放辅助。请遵守对应平台的用户协议、版权规则和会员权益规则。项目不会提供绕过付费、绕过会员、破解音质或重新分发音乐内容的能力。

## 用户数据与隐私

登录 Cookie、搜索历史、自定义封面、自定义歌词、节奏分析缓存等数据只应保存在本机用户数据目录或浏览器本地存储中，不应提交到仓库。

更多说明见 [PRIVACY.md](./PRIVACY.md)。

## 致谢

Mineradio 由 XxHuberrr 主要设计与打造。emily 作为早期视觉底层想法与 `emily` 视觉预设改进方向的共创者和灵感来源之一，特此感谢。

同时感谢小天才e宝、应春日、锋将军、軌跡、林中、骊、风痕、花椰菜🥦在早期体验、测试反馈和发布准备中的帮助。

## 版权与授权

Copyright (C) 2026 XxHuberrr.

本项目采用 GPL-3.0 授权。详见 [LICENSE](./LICENSE)。

MR Logo、Mineradio 名称、界面视觉设计与原创视觉表达归作者所有；第三方依赖和第三方服务分别遵循其各自授权与服务条款。
