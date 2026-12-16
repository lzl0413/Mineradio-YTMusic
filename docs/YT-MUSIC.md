# YouTube Music 接入说明（Mineradio 增强版）

> 本目录记录在 Mineradio 2.2.2 源码上新增 **YouTube Music** 平台接入的实现与使用方式。
> 该增强版是个人二创，不属于 Mineradio 官方发行版；原项目采用 GPL-3.0。

---

## 1. 现在能做什么

| 能力 | 状态 | 说明 |
| --- | --- | --- |
| Google 账号登录 | ✅ | 官方 OAuth 2.0 设备码流程（YouTube TV 客户端），不接触密码；仅登录 |
| 浏览器登录（读音乐库） | ✅ | 弹出 Google 登录窗口，保存 `music.youtube.com` 会话；可读资料库、用会员 256k |
| Cookie 导入登录 | ✅ | 从 `music.youtube.com` 复制 `SID` / `SAPISID` 等会话，等效于浏览器登录 |
| 搜索 YouTube Music | ✅ | 公开目录，未登录也可搜索；设备码登录后也能搜索 |
| 我的歌单 | ✅ | 需要浏览器登录或 Cookie；设备码登录读不到资料库 |
| 播放 | ✅ | 走 Mineradio 现有播放链路，粒子/歌词/封面/节拍分析全部生效 |
| 会员 256k 音质 | ✅ | 浏览器登录/Cookie + YouTube Music Premium 时优先 itag 141 |
| 歌词 | ✅ | YouTube Music 歌词转成 LRC 时间轴；没有歌词时保持空歌词 |
| 专辑详情 | ✅ | 可按 YT Music 专辑打开；缺少专辑 ID 时按视频 ID 自动解析并补齐曲目封面 |
| 红心 / 取消红心 | ✅ | 实时写入 YouTube Music 喜欢，并同步喜欢状态 |
| 收藏到 YT 歌单 / 创建歌单 | ✅ | 可在收藏弹窗写入自己的 YouTube Music 歌单 |
| 播放历史 | ✅ | 播放约 7 秒后上报 YouTube Music 播放历史 |
| 评论 | ❌ | 暂未实现评论写回 |

![YouTube Music 登录面板](./assets/ytmusic/login-modal-ytmusic.png)

![YouTube Music 播放与视觉特效](./assets/ytmusic/playback-ytmusic.png)

> 截图由 `scripts/check-ytmusic-ui.js` 在无头 Chrome 中真实运行生成。

---

## 2. 运行

```powershell
cd Mineradio-paused
npm install
npm start
```

`npm install` 会额外安装 `youtubei.js`（YouTube Innertube 客户端，MIT 协议）。首次运行如果 Electron 下载被拦截，可手动执行：

```powershell
node node_modules/electron/install.js
```

打包命令与原项目一致：

```powershell
npm run build:win:dir   # 生成 dist/win-unpacked（免安装目录）
npm run build:win       # 生成 NSIS 安装包
```

本次已在仓库内构建并验证过 `dist/win-unpacked/Mineradio.exe`，可直接双击运行；
`dist/` 已被 `.gitignore` 忽略，不需要提交。运行源码需要 Node.js 20+（`youtubei.js` 为 ESM，
主进程通过动态 `import()` 加载）。

安装包 `dist/Mineradio-2.2.2-Setup.exe` 默认安装到 `%LOCALAPPDATA%\Programs\Mineradio`
（如果存在可用的 D–Z 盘则优先 `D:\Mineradio`），不会再写 `C:\Mineradio` 根目录。

---

## 3. 登录 YouTube Music

> 重要：**设备码登录和音乐库是两条不同的授权**。
> Google 设备码拿到的令牌只属于 YouTube TV，能登录、能搜索/播放，但调用 YouTube Music 的
> `WEB_REMIX` 接口会返回 400。读取资料库歌单、使用会员 256k 音质，必须使用
> **「浏览器登录（读音乐库）」** 或手动 **Cookie 导入**。

### 方式 A：Google 设备码（仅登录，能搜索/播放）

1. 右上角头像 → 打开登录面板。
2. 选择左侧 **YouTube Music（YT）** 节点。
3. 点击 **生成登录码**。
4. 手机或电脑浏览器打开 <https://www.google.com/device>，输入面板上的代码（例如 `JYX-VCN-HHLK`），选择你的 Google 账号并确认。
5. 面板会自动轮询，授权成功后显示「YouTube Music 已登录」。

- 登录码 30 分钟内有效，可点「重新生成登录码」。
- 令牌（含 refresh token）保存在项目根目录 `.ytmusic-oauth.json`，请勿提交或分享。
- 此方式不会让 Mineradio 接触你的密码，但也**读不到你的音乐库**。

### 方式 B：浏览器登录（推荐，读音乐库 + 会员音质）

1. 在登录面板点 **浏览器登录（读音乐库）**。
2. Mineradio 会启动系统里的 **Chrome / Edge**（独立临时配置），打开 Google 登录页。这是真实浏览器，不会被 Google 判定为“不安全的内嵌浏览器”。
3. 在浏览器里用 Google 账号登录并同意授权；登录完成并跳转到 `music.youtube.com` 后，Mineradio 会自动读取 Cookie、关闭这个临时浏览器窗口。
4. 成功后「我的歌单」会出现 `YouTube Music 歌单` 分组和「我喜欢的音乐」。

> 不要用应用内嵌的 Google 登录窗口：Google 会拦截并提示“此浏览器或应用可能不安全”。
> 如果系统浏览器登录也失败，请使用方式 C。

### 方式 C：Cookie 导入（兜底）

1. 用 Chrome/Edge 登录 <https://music.youtube.com>。
2. 按 `F12` → **Network（网络）** → 刷新页面 → 点任意一个 `music.youtube.com` 请求。
3. 在 **Request Headers** 里找到 `Cookie:`，复制整行（很长，正常）。
4. 回到 Mineradio 登录面板，点 **Cookie 导入**，粘贴后保存。

必须包含 `SAPISID`（或 `__Secure-3PAPISID`）以及 `SID` / `__Secure-3PSID`，否则会被拒绝。
Cookie 保存在 `.ytmusic-cookie`。

### 退出

账号面板 → 选择 YouTube Music → **退出 YouTube Music**。会删除本地令牌并尝试撤销 OAuth 授权。

---

## 4. 使用

- **搜索**：在搜索框直接搜索（默认 All 会混排各平台），或点搜索标签栏的 **YT** 只看 YouTube Music。
- **平台标签**：保留 Mineradio 原始搜索标签（All / 网易云 / QQ / 酷狗 / 汽水 / YT / Podcast）。
- **歌单**：登录后，右侧歌单栏会出现「YouTube Music 歌单」分组；「我喜欢的音乐」是内置虚拟歌单。
- **首页音乐发现 / 平台推荐**：默认打开 YouTube Music，读取首页实时推荐 Feed；也可以切回网易云、汽水、QQ、酷狗。
- **首页「为你挑选」**：登录 YouTube Music 后会混入 YT 首页实时歌曲，定时刷新。
- **播放**：点任意 YT 搜索结果即可；封面、标题、音质标签会显示 `YT`。
- **音质**：设置里可为 YouTube Music 选择「YouTube 最佳 / 160k / 128k」；浏览器登录 + Premium 时优先 256k AAC（itag 141）。
- **歌词**：优先使用 QQ 音乐的精确 LRC，其次网易云，最后 YouTube Music 自带文本；因此大多数歌曲会逐行实时滚动，而不是 3 行占位。

---

## 5. 实现结构

```
ytmusic-api.js                 后端 provider：登录、搜索、歌单、取流、歌词
server.js                      注册 /api/ytmusic/*；/api/audio 增加 googlevideo 分块中继
public/js/modules/...          前端 provider 分支（账号、搜索、歌单、播放、歌词、详情）
public/index.html              YT 登录节点、搜索标签、账号入口、设备码面板
public/css/index.css           YT 配色与登录面板布局
scripts/check-ytmusic-ui.js    无头浏览器 UI/播放冒烟测试（可用 Chrome/Edge）
tests/ytmusic-*.test.js        单元测试
```

### 主要接口

| 路由 | 作用 |
| --- | --- |
| `GET /api/ytmusic/status` | 登录态、资料、能力 |
| `GET /api/ytmusic/login/start` | 生成 Google 设备码 + 二维码 |
| `GET /api/ytmusic/login/check?token=` | 轮询授权结果 |
| `POST /api/ytmusic/login/cookie` | Cookie 导入 |
| `GET /api/ytmusic/logout` | 退出并清本地令牌 |
| `GET /api/ytmusic/search?keywords=&limit=&offset=` | 搜索 |
| `GET /api/ytmusic/user/playlists` | 资料库歌单 |
| `GET /api/ytmusic/playlist/tracks?id=&limit=&offset=` | 歌单曲目 |
| `GET /api/ytmusic/album/detail?id=` | 专辑详情 |
| `GET /api/ytmusic/song/url?id=&quality=` | 解析音频直链 |
| `GET /api/ytmusic/lyric?id=&duration=` | 歌词（LRC） |

### 取流为什么要中继

YouTube 签出的 `googlevideo.com` 直链带 `rqh=1`，只接受**有界** `Range: bytes=a-b`；
浏览器 `<audio>` 首请求是开放式 `bytes=0-`，会被 403。`server.js` 的
`relayGooglevideoAudio()` 把任意客户端 Range 转成上游 1 MiB 有界分块，再以正常
`206 + Content-Range + Content-Length` 返回给播放器，因此可以正常播放和 seek。

---

## 6. 已知限制

1. **设备码登录 ≠ 音乐库授权**
   Google 设备码使用的是 YouTube TV 客户端，令牌可以登录账号、搜索和播放，但 YouTube Music 的
   `WEB_REMIX` 资料库接口会返回 HTTP 400。要读歌单、用会员音质，必须用「浏览器登录（读音乐库）」
   或 Cookie 导入。登录面板会明确提示这一点。

2. **Google 会拦截内嵌登录**
   应用内嵌的 Google 登录窗口会被提示“此浏览器或应用可能不安全”，因此「浏览器登录」改为启动系统
   Chrome/Edge（临时配置）并在登录完成后自动读取 Cookie。若系统浏览器也不可用，请按方式 C 手动导入。

3. **YouTube 风控 / bot 校验**
   如果出口 IP 被 YouTube 判定为机器人，取流只会放行每个 URL 的**前 ~50 秒**；
   表现为开头能播、约 1 分钟后卡住或报错。登录账号/Cookie 可降低触发概率。

4. **没有无损音质**
   YouTube Music 最高为 256 kbps AAC（Premium），浏览器登录 + Premium 会优先 itag 141；
   普通账号常见 128 kbps AAC / 160 kbps Opus。不做音质伪装。

5. **写操作尚未接入**
   红心、收藏、评论、添加到自己歌单暂未实现；播放、搜索、歌单读取、歌词可用。

6. **歌词可能仍然缺失**
   歌词按「QQ → 网易云 → YouTube Music 文本」回退；如果三个源都没有该曲目（常见于冷门纯音乐），
   仍会显示 Mineradio 的占位歌词。歌词缓存已升级到 `lyrics-v2`，旧的 3 行缓存不会继续生效。

---

## 7. 故障排查

| 现象 | 处理 |
| --- | --- |
| 设备码页提示「此浏览器或应用可能不安全」 | 改用手机浏览器/系统浏览器打开，或改用 Cookie 导入 |
| 生成登录码失败 | 检查网络能否访问 `youtube.com` / `google.com`；重启应用重试 |
| 授权后一直「等待 Google 授权」 | 确认代码输入正确、账号已确认；30 分钟后需重新生成 |
| 能搜索但播放 403 | 多为 IP 被 YouTube 风控；登录账号或换网络；服务端日志会打印 `[YtmusicRelay] upstream range rejected: 403` |
| 播放约 1 分钟后卡住 | 同上（前 50 秒限制）；不是 Mineradio 播放器问题 |
| 歌单为空 | 确认登录成功且该账号在 YouTube Music 有歌单；`/api/ytmusic/user/playlists` 可看错误信息 |
| 歌词为空 | 该曲目没有官方歌词；可换同曲其他版本 |

日志位置：启动 `npm start` 的控制台；服务端错误前缀为 `[Ytmusic...]` / `[YtmusicRelay]`。

---

## 8. 测试

```powershell
node --test tests/ytmusic-provider.test.js tests/ytmusic-frontend.test.js

# 需要先启动服务（默认 3100 端口），并安装 Chrome 或 Edge
$env:PORT=3100; node server.js
node scripts/check-ytmusic-ui.js
```

`check-ytmusic-ui.js` 会真实打开页面、生成设备码、搜索「周杰伦 晴天」、播放第一首，
并把截图写到 `docs/assets/ytmusic/`。

---

## 9. 回退

删除 `ytmusic-api.js`、`tests/ytmusic-*.test.js`、`scripts/check-ytmusic-ui.js`，
撤销 `server.js` 与 `public/` 下对 `ytmusic` 的引用，并从 `package.json` 移除 `youtubei.js`。

---

## 10. 许可与致谢

- Mineradio：GPL-3.0，作者 XxHuberrr。
- [youtubei.js](https://github.com/LuanRT/YouTube.js)：MIT，负责 Innertube 协议与播放器脚本解析。
- YouTube / YouTube Music 是 Google LLC 的商标；本项目与 Google 无关联，仅用于个人账号的本地播放辅助。
