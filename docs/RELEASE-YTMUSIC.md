# Mineradio YouTube Music 二创版 · v2.2.0.1 Beta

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
  - 搜索框「音源」筛选：可只保留网易云 / QQ / 酷狗 / 汽水 / YouTube Music
- **首页发现**
  - 音乐发现 / 平台推荐默认打开 YouTube Music
  - 读取 YouTube Music 首页实时推荐 Feed，支持手动刷新
  - 「为你挑选」会混入 YT 实时歌曲
- **歌词**
  - 回退链：QQ 音乐 LRC → 网易云 LRC → YouTube Music 文本
  - 修复秒/毫秒单位导致的歌词时间轴全部为 `00:00` 的问题
- **播放**
  - 通过本地 `/api/audio` 中继播放 googlevideo 直链，解决有界 Range 403
  - 保留 Mineradio 原有粒子、歌词舞台、封面和节拍分析
- **安装**
  - 安装器默认安装到 `%LOCALAPPDATA%\Programs\Mineradio`，避免写入 `C:\Mineradio` 失败

## 安装

1. 下载本 Release 的 `Mineradio-2.2.0-Setup.exe`
2. SmartScreen 提示时选择「更多信息 → 仍要运行」
3. 按向导安装，桌面/开始菜单会生成 Mineradio 快捷方式

也可以从源码运行：

```powershell
npm install
npm start
```

需要 Node.js 20+。

## 登录 YouTube Music

1. 打开 Mineradio → 右上角头像 → YouTube Music
2. 点「生成登录码」完成 Google 设备码登录（可搜索/播放）
3. 点「浏览器登录（读音乐库）」→ 在系统 Chrome/Edge 完成 Google 登录
4. 成功后「我的歌单」会出现 YouTube Music 歌单

## 已知限制

- 设备码登录只能搜索/播放，读取音乐库和会员音质需要浏览器登录或 Cookie
- YouTube 可能对部分出口 IP 触发 bot 校验，取流可能只放行前约 50 秒
- 红心、收藏、评论、添加到歌单写回暂未实现
- 冷门纯音乐可能三个歌词源都没有歌词，仍会显示占位

## 版权与授权

- 上游 Mineradio：Copyright (C) 2026 XxHuberrr，GPL-3.0-only
- 本二创仓库同样以 GPL-3.0-only 发布，保留原始 LICENSE 与 NOTICE
- 第三方依赖 youtubei.js：MIT
- Mineradio 名称、MR Logo、界面视觉归原作者所有；本仓库为非官方二创，不代表原作者

## 校验

```text
SHA256: A29CC3093F0E93376E6BA7C4F94D74C54567F586D4D5E9D78BF87E600DFE8614
```
