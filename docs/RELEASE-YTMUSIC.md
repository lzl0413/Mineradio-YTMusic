# Mineradio YouTube Music 二创版 · v2.2.1.2

这是 [XxHuberrr/Mineradio-paused](https://github.com/XxHuberrr/Mineradio-paused) 的非官方二创版本，
在保留原项目 GPL-3.0 授权与署名的基础上，新增 YouTube Music 支持。

## 新增功能

- **YouTube Music 登录**
  - Google 设备码登录（账号识别、搜索、播放）
  - 系统 Chrome/Edge 浏览器 Cookie 登录（读取音乐库、会员 256k 音质）
  - 右上角账号简写为 `YT`，登录界面显示 `YT Music`
  - 自动识别 YouTube Music Premium 并显示 `VIP`
- **音乐库**
  - 读取 YouTube Music 资料库歌单与「我喜欢的音乐」
  - 播放整张歌单、查看专辑详情
- **搜索**
  - YouTube Music 搜索与滚动加载
  - 保留原始平台标签（All / 网易云 / QQ / 酷狗 / 汽水 / YT / Podcast）
- **首页发现**
  - 「音乐发现」打开 YouTube Music 首页实时推荐
  - 「平台推荐」保留网易云 / 汽水 / QQ / 酷狗，YT 平台推荐标记为未完成
  - 「为你挑选」会混入 YT 实时歌曲
- **歌词**
  - 回退链：QQ 音乐 → 网易云 → LRCLIB → YouTube Music 文本
  - 按第一句歌词反查，按版本时长/标题选择原版 LRC
  - 用 YT 第一句歌词校验语言与首句，修复 Gareth.T《colors》等英文歌名/艺人但中文歌词被匹配成英文的问题
  - 过滤作词/作曲行，避免中文歌匹配到英文翻译版本
  - 修复秒/毫秒单位与旧缓存问题
- **播放**
  - 通过本地 `/api/audio` 中继播放 googlevideo 直链，解决有界 Range 403
  - VISIONOS 取流客户端 + 音频尾部 Range 校验
  - 播放条显示实际音质徽章（256K / 160K / 128K）
  - 保留 Mineradio 原有粒子、歌词舞台、封面和节拍分析
- **Stage Radio**
  - 新增 Stage Radio 视觉模式与 UI 自动隐藏
  - 合并 Stage Radio polish：更顺滑的切歌过渡、更重的 kick 检测
  - 合并电影感切歌与前奏音符效果
  - 弹窗层级高于 SR，Esc 优先关闭弹窗
- **安装**
  - 安装器默认安装到 `%LOCALAPPDATA%\Programs\Mineradio`，避免写入 `C:\Mineradio` 失败

## 安装

1. 下载本 Release 的 `Mineradio-2.2.1.2-Setup.exe`
2. SmartScreen 提示时选择「更多信息 → 仍要运行」
3. 按向导安装，桌面/开始菜单会生成 Mineradio 快捷方式

也可以从源码运行：

```powershell
npm install
npm start
```

需要 Node.js 20+。

## 登录 YouTube Music

1. 打开 Mineradio → 右上角头像 → YT Music
2. 点「生成登录码」完成 Google 设备码登录（可搜索/播放）
3. 点「浏览器登录（读音乐库）」→ 在系统 Chrome/Edge 完成 Google 登录
4. 成功后「我的歌单」会出现 YouTube Music 歌单

## 已知限制

- 设备码登录只能搜索/播放，读取音乐库和会员音质需要浏览器登录或 Cookie
- YouTube 可能对部分出口 IP 触发 bot 校验；已加 VISIONOS 与尾部校验改善，但个别网络仍可能受限
- 平台推荐里的 YouTube Music 仍标记为「未完成」，请先用「音乐发现」看 YT 推荐
- 红心、收藏、评论、添加到歌单写回暂未实现
- 冷门纯音乐可能多个歌词源都没有歌词，仍会显示占位

## 版权与授权

- 上游 Mineradio：Copyright (C) 2026 XxHuberrr，GPL-3.0-only
- 本二创仓库同样以 GPL-3.0-only 发布，保留原始 LICENSE 与 NOTICE
- 第三方依赖 youtubei.js：MIT
- Mineradio 名称、MR Logo、界面视觉归原作者所有；本仓库为非官方二创，不代表原作者

## 校验

```text
SHA256: 1491F49EEB7F92E38F6FF25DE2D855003663259F747793AFFA405C58F673938C
```
