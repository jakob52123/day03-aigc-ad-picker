# Day 03 · AIGC 广告选片

**[在线选片](https://jakob52123.github.io/day03-aigc-ad-picker/?v=2.0.0)**　·　**[一键下载全部视频（36 条有声 MP4，约 258 MB）](https://github.com/jakob52123/day03-aigc-ad-picker/releases/download/v2.0.0/Day03-all-videos.zip)**　·　[下载单文件 HTML](https://github.com/jakob52123/day03-aigc-ad-picker/releases/latest/download/Day03-lecturer.html)　·　[下载来源表](https://github.com/jakob52123/day03-aigc-ad-picker/releases/latest/download/Day03-sources.csv)

打开就是课件。36 条候选直接在课件画框内播放，12 个位置各有 3 条。入选作品在采集时均超过 1,000 赞。无需安装软件或登录 GitHub。

1. 点课件里的播放键直接看片，点下方缩略图更换对应画框的视频。点时间码可跳到示范段落。
2. 点「选这条」。第 10 页的左片会联动第 11 页的三张关键帧。
3. 点右上角的「已选」，复制或导出 TXT，发给课程制作人。

**离线选片**　完整解压 ZIP 后，用浏览器打开 `Day03/index.html`。36 个有声 MP4 位于 `Day03/video/`，来源表位于 `Day03/sources.csv`。请保留这些文件的相对位置。

单文件 HTML 内含图片和课件示意，联网后从同一个 GitHub Pages 网站播放视频。选择保存在当前浏览器，不会自动发送给任何人。换设备前请先导出。

## 选片范围

| 原课件页 | 内容 |
| --- | --- |
| 10 / 11 | 转化目标与关键帧拆解。左侧看下单，右侧看到店 |
| 12 | 四种表现形式的目录 |
| 13–16 | 产品展示、卖点直推、体验分享、剧情演绎 |
| 18 | AI 创作的 UGC 风格广告，不能当作真实消费者证言 |

按同一位置候选作品的公开点赞数降序排列，采集于 2026 年 12 月 30 日。不同平台的数字口径有差异，「万」为平台显示的约数。候选含创作者概念样片，未逐条核实电视投放。

## 开发

直接打开仓库根目录的 `index.html` 即可。页面由 `src/` 中的界面、逻辑和数据构成。本版网页使用的 H.264 视频在 `media/v2/`，按页码和位置编号，保留原音轨。修改后运行 `python3 build.py` 重新生成，脚本仅依赖 Python 标准库。

## 许可与署名

网页程序采用 MIT 许可。案例封面、视频截图、第三方作品、品牌与商标仍归各自权利人所有，不在程序许可范围内。点击「全部来源」可查看原作者和作品页。离线包通过 GitHub Releases 单独分发，供课程选片参考。
