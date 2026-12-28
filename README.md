# Scripting 脚本合集

在 iPhone 或 iPad 安装 [Scripting](https://www.scripting.fun/)，点击下表的「安装」，然后在 App 中确认导入。

| 脚本 | 简介 | 安装 |
| --- | --- | --- |
| [有思 Yours](scripts/Yours) | 离线力量训练记录，支持动作卡组、休息计时和训练海报。 | [安装](https://www.scripting.fun/import_scripts/?urls=%5B%22https%3A%2F%2Fgithub.com%2FMaqiaogongmin%2FScripting%2Ftree%2Fmain%2Fscripts%2FYours%22%5D) |
| [青灯考途](scripts/Qingdeng-Kaotu) | 聊斋题材的竖屏肉鸽卡牌。构筑牌组、破招，探索兰若地宫。 | [安装](https://www.scripting.fun/import_scripts/?urls=%5B%22https%3A%2F%2Fgithub.com%2FMaqiaogongmin%2FScripting%2Ftree%2Fmain%2Fscripts%2FQingdeng-Kaotu%22%5D) |
| [坦克塔防 HD](scripts/Tank-Defense-HD) | 手绘竖屏塔防，升级主炮、维修阵地，重打关卡挑战三星。 | [安装](https://www.scripting.fun/import_scripts/?urls=%5B%22https%3A%2F%2Fgithub.com%2FMaqiaogongmin%2FScripting%2Ftree%2Fmain%2Fscripts%2FTank-Defense-HD%22%5D) |
| [数独之美](scripts/Clear-Sudoku-9) | 9×9 数独，支持每日挑战、笔记和多套主题。 | [安装](https://www.scripting.fun/import_scripts/?urls=%5B%22https%3A%2F%2Fgithub.com%2FMaqiaogongmin%2FScripting%2Ftree%2Fmain%2Fscripts%2FClear-Sudoku-9%22%5D) |
| [Delta GBA](scripts/Delta-GBA) | 离线 GBA 模拟器，支持即时存档、倍速和手柄。游戏文件需自行准备。 | [安装](https://www.scripting.fun/import_scripts/?urls=%5B%22https%3A%2F%2Fgithub.com%2FMaqiaogongmin%2FScripting%2Ftree%2Fmain%2Fscripts%2FDelta-GBA%22%5D) |
| [NBA赛程](scripts/NBA-Glass) | 查 NBA 赛程、赛果、数据和资讯，支持桌面组件。 | [安装](https://www.scripting.fun/import_scripts/?urls=%5B%22https%3A%2F%2Fgithub.com%2FMaqiaogongmin%2FScripting%2Ftree%2Fmain%2Fscripts%2FNBA-Glass%22%5D) |
| [豆瓣书影音](scripts/Douban-Media) | 查豆瓣影视、图书、音乐和评论，支持桌面组件。 | [安装](https://www.scripting.fun/import_scripts/?urls=%5B%22https%3A%2F%2Fgithub.com%2FMaqiaogongmin%2FScripting%2Ftree%2Fmain%2Fscripts%2FDouban-Media%22%5D) |

已安装的脚本可在「远程资源」中点「立即更新」。需要离线导入时，可从 [最新 Release](https://github.com/Maqiaogongmin/Scripting/releases/latest) 下载各脚本的 ZIP。旧版 ZIP 用户可在「远程资源」中填入表格第一列对应的 GitHub 脚本目录地址。

## 开发

脚本各自存放在 [`scripts/`](scripts/) 下，由 [`scripting-repo.json`](scripting-repo.json) 登记。每个脚本包含 `script.json` 和 `index.tsx`。开发时可查阅 [Scripting 官方文档](https://scriptingapp.github.io/llms.txt)。

在仓库根目录运行以下命令，需要 Node.js 24+ 和 Python 3。

```sh
npm test
python3 tools/package_scripts.py Qingdeng-Kaotu
```
