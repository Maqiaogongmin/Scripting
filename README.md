# Scripting 脚本合集

在 iPhone 或 iPad 安装 [Scripting](https://www.scripting.fun/)，点下方的「安装」，然后在 App 里确认导入。

## 游戏

| 脚本 | 功能 | 导入 Scripting |
| --- | --- | --- |
| [坦克塔防 HD](scripts/Tank-Defense-HD) | 手绘竖屏坦克塔防，升级主炮、维修阵地，还能重打关卡挑战三星。 | [安装](https://www.scripting.fun/import_scripts/?urls=%5B%22https%3A%2F%2Fgithub.com%2FMaqiaogongmin%2FScripting%2Ftree%2Fmain%2Fscripts%2FTank-Defense-HD%22%5D) |
| [数独之美](scripts/Clear-Sudoku-9) | 极简 9×9 数独，支持每日挑战、笔记、提示、统计、成就和主题切换。 | [安装](https://www.scripting.fun/import_scripts/?urls=%5B%22https%3A%2F%2Fgithub.com%2FMaqiaogongmin%2FScripting%2Ftree%2Fmain%2Fscripts%2FClear-Sudoku-9%22%5D) |
| [Delta GBA](scripts/Delta-GBA) | 离线 GBA 游戏架，支持本地导入 `.gba`、倍速、即时存档和游戏内存档。游戏文件需自行准备。 | [安装](https://www.scripting.fun/import_scripts/?urls=%5B%22https%3A%2F%2Fgithub.com%2FMaqiaogongmin%2FScripting%2Ftree%2Fmain%2Fscripts%2FDelta-GBA%22%5D) |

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

### Delta GBA 存档与内核

- 游戏库可按最近游玩、最近导入或名称排序。长按封面、右键或点「⋯」可置顶和删除游戏。删除游戏会保留即时存档和游戏内存档。
- 游玩时点「MENU → 保存当前画面」可保存即时存档。进入同一个游戏后，点「MENU → 读取存档」，选择缩略图即可恢复到保存时的画面。
- 在游戏自己的菜单里保存后，同一页面的「游戏内存档 (.sav)」会显示保存时间，并提供启动、导入和导出入口。更新脚本后会继续识别既有 `Documents/DeltaGBA/saves/` 内的存档。
- 即时存档与保存时使用的 ROM 对应。读取即时存档会保留现有的游戏内存档文件。其他模拟器之间迁移游戏内进度时可以使用 `.sav`。
- 切后台、返回游戏库或退出模拟器时会更新「上次离开处」。点游戏封面直接续玩。「读取存档」也可导出读档前自动保存的 `.sav` 备份。
- 游玩时点顶部「速度」按钮可在 1×、2×、3× 间循环切换。游戏声音跟随加速并保持原音高，可在「MENU → 模拟器设置」里静音、锁定 A/B、开启双击锁定，或打开 LCD 网格和 GBA 色彩。支持宿主通过 Gamepad API 提供的标准映射手柄，输入后自动隐藏触控按键，按左摇杆或屏幕上的「MENU」打开菜单。
- GBA 色彩使用 hunterk 和 Pokefan531 的 [GBA 色彩配置](https://github.com/libretro/glsl-shaders/blob/master/handheld/shaders/color/gba-color.glsl)。

内核基于 [44VBA 源码归档](https://github.com/44670/44vba/archive/909eec5829d458019b2edef9ab13409a43590ca5.tar.gz)，以 GPL-3.0 发布。用 Emscripten 4.0.23 激活环境后运行以下命令，构建脚本会应用 [WASM 入口改动](tools/delta-gba-core.patch) 并重新内嵌产物。

```sh
python3 tools/build_delta_gba_core.py /path/to/44vba-909eec5
python3 tools/package_scripts.py Delta-GBA
```
