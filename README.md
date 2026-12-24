# Scripting 脚本合集

在 iPhone 或 iPad 安装 [Scripting](https://www.scripting.fun/)，点下方的「安装」，然后在 App 里确认导入。

## 游戏

| 脚本 | 功能 | 导入 Scripting |
| --- | --- | --- |
| [坦克塔防 HD](scripts/Tank-Defense-HD) | 手绘竖屏坦克塔防，升级主炮、维修阵地，还能重打关卡挑战三星。 | [安装](https://www.scripting.fun/import_scripts/?urls=%5B%22https%3A%2F%2Fgithub.com%2FMaqiaogongmin%2FScripting%2Ftree%2Fmain%2Fscripts%2FTank-Defense-HD%22%5D) |
| [数独之美](scripts/Clear-Sudoku-9) | 极简 9×9 数独，支持每日挑战、笔记、提示、统计、成就和主题切换。 | [安装](https://www.scripting.fun/import_scripts/?urls=%5B%22https%3A%2F%2Fgithub.com%2FMaqiaogongmin%2FScripting%2Ftree%2Fmain%2Fscripts%2FClear-Sudoku-9%22%5D) |
| [Delta GBA](scripts/Delta-GBA) | 离线 GBA 模拟器，支持本地导入 `.gba`、倍速和电池存档。游戏文件需自行准备。 | [安装](https://www.scripting.fun/import_scripts/?urls=%5B%22https%3A%2F%2Fgithub.com%2FMaqiaogongmin%2FScripting%2Ftree%2Fmain%2Fscripts%2FDelta-GBA%22%5D) |

## 工具与组件

| 脚本 | 功能 | 导入 Scripting |
| --- | --- | --- |
| [NBA赛程](scripts/NBA-Glass) | 查看赛程、赛果、排行、球员数据、英文资讯和虎扑评分，支持桌面组件。 | [安装](https://www.scripting.fun/import_scripts/?urls=%5B%22https%3A%2F%2Fgithub.com%2FMaqiaogongmin%2FScripting%2Ftree%2Fmain%2Fscripts%2FNBA-Glass%22%5D) |
| [豆瓣书影音](scripts/Douban-Media) | 查影视、图书、音乐和评论，把喜欢的海报或封面放上主屏幕。 | [安装](https://www.scripting.fun/import_scripts/?urls=%5B%22https%3A%2F%2Fgithub.com%2FMaqiaogongmin%2FScripting%2Ftree%2Fmain%2Fscripts%2FDouban-Media%22%5D) |

## 更新脚本

通过上方链接导入的脚本可以在 Scripting 的「远程资源」里检查更新。旧版 ZIP 用户也可以在原脚本的「远程资源」中粘贴表格第一列对应的 GitHub 目录地址，然后点「立即更新」。

## 源码与打包

各脚本的源码位于 [`scripts/`](scripts/)，发现清单见 [`scripting-repo.json`](scripting-repo.json)。推送到 `main` 后，[GitHub Actions](https://github.com/Maqiaogongmin/Scripting/actions/workflows/scripts.yml)会运行测试并打包清单里的脚本。每次运行的 `scripting-packages` 附件里有各脚本的 ZIP。历史版本见 [Releases](https://github.com/Maqiaogongmin/Scripting/releases)。

本地运行测试和打包（Node.js 24+、Python 3）

```sh
npm test
python3 tools/package_scripts.py Tank-Defense-HD
```
