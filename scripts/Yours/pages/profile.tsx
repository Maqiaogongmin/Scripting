// Profile page: start date, training overview, volume range (day/week/month/year),
// Data Management (Backup v1, Vault v1, Server Sync v2), Skills ($yours-agent prompt),
// Settings (theme/locale/motion), and About sheet.

import {
  Button,
  HStack,
  Image,
  Link,
  ScrollView,
  Spacer,
  Text,
  TextField,
  Toggle,
  VStack,
  useState,
} from "scripting"
import type { ProfileSummary, VolumeRange } from "../data/models"
import { formatVolume } from "../data/stats"
import { localeLabel, resolveLocale, t, type LocaleSetting } from "../l10n/index"
import type { ThemeModeSetting } from "../transfer/preferences"
import { YoursGlassCard, YoursGlassTabs } from "../ui/glass"
import { LAYOUT, RADII, type YoursPalette } from "../ui/theme"

type ProfileSubView = "main" | "data" | "skills" | "settings" | "about"

export interface ProfileDataActions {
  lastBackupAt: string | null
  pendingSyncCount: number
  vaultDisplayName: string | null
  serverUrl: string
  serverEnabled: boolean
  serverLastSyncAt: string | null
  onCreateBackup: () => Promise<string>
  onBackupAndShare: () => Promise<string>
  onRestoreFromFile: () => Promise<string>
  onPickVaultDir: () => Promise<string>
  onExportVault: () => Promise<string>
  onImportVaultInbox: () => Promise<string>
  onSaveServerConfig: (url: string, token: string, enabled: boolean) => Promise<void>
  onTestServer: () => Promise<string>
  onRunServerSync: () => Promise<string>
}

export function ProfilePage({
  summary,
  volumeRange,
  onChangeVolumeRange,
  themeMode,
  onChangeThemeMode,
  localeSetting,
  onChangeLocale,
  reduceMotion,
  onChangeReduceMotion,
  dataActions,
  palette,
}: {
  summary: ProfileSummary
  volumeRange: VolumeRange
  onChangeVolumeRange: (range: VolumeRange) => void
  themeMode: ThemeModeSetting
  onChangeThemeMode: (mode: ThemeModeSetting) => void
  localeSetting: LocaleSetting
  onChangeLocale: (locale: LocaleSetting) => void
  reduceMotion: boolean
  onChangeReduceMotion: (val: boolean) => void
  dataActions: ProfileDataActions
  palette: YoursPalette
}) {
  const [subView, setSubView] = useState<ProfileSubView>("main")
  const [statusMessage, setStatusMessage] = useState("")
  const [busy, setBusy] = useState(false)
  const [skillPromptExtra, setSkillPromptExtra] = useState("")
  const [skillPreset, setSkillPreset] = useState("4周增肌")
  const [serverUrlInput, setServerUrlInput] = useState(dataActions.serverUrl)
  const [serverTokenInput, setServerTokenInput] = useState("")
  const [serverEnabledInput, setServerEnabledInput] = useState(dataActions.serverEnabled)

  async function runAction(fn: () => Promise<string>) {
    if (busy) return
    setBusy(true)
    setStatusMessage("处理中…")
    try {
      const msg = await fn()
      setStatusMessage(msg)
    } catch (err) {
      setStatusMessage(`失败: ${err instanceof Error ? err.message : String(err)}`)
    } finally {
      setBusy(false)
    }
  }

  if (subView === "data") {
    return (
      <ScrollView>
        <VStack
          alignment="leading"
          spacing={LAYOUT.componentGap}
          padding={{ horizontal: LAYOUT.pageInset, top: 12, bottom: 110 }}
        >
          <HStack>
            <Button title="‹ 我的" action={() => setSubView("main")} />
            <Spacer />
            <Text font="headline" fontWeight="semibold" foregroundStyle={palette.fg}>
              数据管理
            </Text>
            <Spacer />
            <Text>   </Text>
          </HStack>

          {statusMessage ? (
            <YoursGlassCard palette={palette}>
              <Text font="caption" foregroundStyle={palette.accent}>
                {statusMessage}
              </Text>
            </YoursGlassCard>
          ) : null}

          <YoursGlassCard palette={palette}>
            <Text font="headline" fontWeight="semibold" foregroundStyle={palette.fg}>
              备份与恢复 (yours-backup v1)
            </Text>
            <Text font="caption" foregroundStyle={palette.muted}>
              {dataActions.lastBackupAt
                ? `上次备份: ${dataActions.lastBackupAt.slice(0, 19).replace("T", " ")}`
                : "尚未创建备份（备份不含同步令牌）"}
            </Text>
            <Button
              title="立即创建备份"
              action={() => void runAction(dataActions.onCreateBackup)}
              disabled={busy}
              buttonStyle="borderedProminent"
              frame={{ maxWidth: "infinity" }}
            />
            <HStack spacing={8}>
              <Button
                title="备份并分享"
                action={() => void runAction(dataActions.onBackupAndShare)}
                disabled={busy}
                buttonStyle="bordered"
                frame={{ maxWidth: "infinity" }}
              />
              <Button
                title="从文件恢复"
                action={() => void runAction(dataActions.onRestoreFromFile)}
                disabled={busy}
                buttonStyle="bordered"
                frame={{ maxWidth: "infinity" }}
              />
            </HStack>
          </YoursGlassCard>

          <YoursGlassCard palette={palette}>
            <Text font="headline" fontWeight="semibold" foregroundStyle={palette.fg}>
              Yours Vault v1
            </Text>
            <Text font="caption" foregroundStyle={palette.muted}>
              {dataActions.vaultDisplayName
                ? `已授权目录: ${dataActions.vaultDisplayName}`
                : "尚未选择 Vault 外部目录"}
            </Text>
            <Button
              title="选择 Vault 目录"
              action={() => void runAction(dataActions.onPickVaultDir)}
              disabled={busy}
              buttonStyle="bordered"
              frame={{ maxWidth: "infinity" }}
            />
            <HStack spacing={8}>
              <Button
                title="导出到 Vault"
                action={() => void runAction(dataActions.onExportVault)}
                disabled={busy}
                buttonStyle="bordered"
                frame={{ maxWidth: "infinity" }}
              />
              <Button
                title="扫描 Inbox 导入"
                action={() => void runAction(dataActions.onImportVaultInbox)}
                disabled={busy}
                buttonStyle="borderedProminent"
                frame={{ maxWidth: "infinity" }}
              />
            </HStack>
          </YoursGlassCard>

          <YoursGlassCard palette={palette}>
            <Text font="headline" fontWeight="semibold" foregroundStyle={palette.fg}>
              自托管同步 (协议 v2)
            </Text>
            <Text font="caption" foregroundStyle={palette.muted}>
              {`待同步事件: ${dataActions.pendingSyncCount} 条${
                dataActions.serverLastSyncAt
                  ? ` · 上次同步 ${dataActions.serverLastSyncAt.slice(11, 19)}`
                  : ""
              }`}
            </Text>
            <TextField
              title="服务器地址"
              prompt="https://your-server.example.com"
              value={serverUrlInput}
              onChanged={setServerUrlInput}
              padding={10}
              background={palette.panel}
              clipShape={{ type: "rect", cornerRadius: RADII.compactInput }}
            />
            <TextField
              title="Bearer 令牌 (仅存 Keychain)"
              prompt="留空保持原令牌"
              value={serverTokenInput}
              onChanged={setServerTokenInput}
              padding={10}
              background={palette.panel}
              clipShape={{ type: "rect", cornerRadius: RADII.compactInput }}
            />
            <Toggle
              title="启用自动同步（5分钟节流）"
              value={serverEnabledInput}
              onChanged={setServerEnabledInput}
            />
            <HStack spacing={8}>
              <Button
                title="保存配置"
                action={() =>
                  void runAction(async () => {
                    await dataActions.onSaveServerConfig(
                      serverUrlInput,
                      serverTokenInput,
                      serverEnabledInput
                    )
                    setServerTokenInput("")
                    return "同步配置已保存"
                  })
                }
                buttonStyle="bordered"
                frame={{ maxWidth: "infinity" }}
              />
              <Button
                title="测试连接"
                action={() => void runAction(dataActions.onTestServer)}
                buttonStyle="bordered"
                frame={{ maxWidth: "infinity" }}
              />
            </HStack>
            <Button
              title="立即同步"
              action={() => void runAction(dataActions.onRunServerSync)}
              disabled={busy}
              buttonStyle="borderedProminent"
              frame={{ maxWidth: "infinity" }}
            />
          </YoursGlassCard>
        </VStack>
      </ScrollView>
    )
  }

  if (subView === "skills") {
    const promptText =
      `$yours-agent 请基于我的 Yours Vault 训练记录，帮我设计一份「${skillPreset}」计划，` +
      `输出 *.plan.json（及缺失动作的 *.exercise.json）放到 inbox/ 目录。` +
      (skillPromptExtra.trim() ? `\n补充需求：${skillPromptExtra.trim()}` : "")

    return (
      <ScrollView>
        <VStack
          alignment="leading"
          spacing={LAYOUT.componentGap}
          padding={{ horizontal: LAYOUT.pageInset, top: 12, bottom: 110 }}
        >
          <HStack>
            <Button title="‹ 我的" action={() => setSubView("main")} />
            <Spacer />
            <Text font="headline" fontWeight="semibold" foregroundStyle={palette.fg}>
              Skills 与 AI 协作
            </Text>
            <Spacer />
            <Text>   </Text>
          </HStack>

          <YoursGlassCard palette={palette}>
            <Text font="body" foregroundStyle={palette.fg}>
              有思本身不内置 AI。你可以将训练导出至 Vault，复制以下提示词交给你的 AI Agent 生成新动作或计划。
            </Text>
            <Link url="https://github.com/Maqiaogongmin/Yours">查看有思项目与 Skills 仓库</Link>
          </YoursGlassCard>

          <YoursGlassCard palette={palette}>
            <Text font="caption" foregroundStyle={palette.muted}>
              周期预设
            </Text>
            <ScrollView axes="horizontal">
              <HStack spacing={8}>
                {["4周增肌", "力量突破", "减脂维持", "恢复减载"].map((p) => (
                  <Button
                    key={p}
                    title={p}
                    action={() => setSkillPreset(p)}
                    buttonStyle={skillPreset === p ? "borderedProminent" : "bordered"}
                  />
                ))}
              </HStack>
            </ScrollView>
            <TextField
              title="自由补充"
              prompt="如：每周练 4 天，避开肩部过顶推举"
              value={skillPromptExtra}
              onChanged={setSkillPromptExtra}
              padding={10}
              background={palette.panel}
              clipShape={{ type: "rect", cornerRadius: RADII.compactInput }}
            />
            <Text font="caption" foregroundStyle={palette.muted}>
              {promptText}
            </Text>
            <Button
              title="复制 $yours-agent 提示词"
              action={async () => {
                await Pasteboard.setString(promptText)
                setStatusMessage("提示词已复制到剪贴板")
              }}
              buttonStyle="borderedProminent"
              frame={{ maxWidth: "infinity" }}
            />
            {statusMessage ? (
              <Text font="caption" foregroundStyle={palette.accent}>
                {statusMessage}
              </Text>
            ) : null}
          </YoursGlassCard>
        </VStack>
      </ScrollView>
    )
  }

  if (subView === "settings") {
    return (
      <ScrollView>
        <VStack
          alignment="leading"
          spacing={LAYOUT.componentGap}
          padding={{ horizontal: LAYOUT.pageInset, top: 12, bottom: 110 }}
        >
          <HStack>
            <Button title="‹ 我的" action={() => setSubView("main")} />
            <Spacer />
            <Text font="headline" fontWeight="semibold" foregroundStyle={palette.fg}>
              设置
            </Text>
            <Spacer />
            <Text>   </Text>
          </HStack>

          <YoursGlassCard palette={palette}>
            <Text font="caption" foregroundStyle={palette.muted}>
              外观模式
            </Text>
            <YoursGlassTabs
              options={[
                { value: "system", label: "系统" },
                { value: "light", label: "浅色" },
                { value: "dark", label: "深色" },
              ]}
              selected={themeMode}
              onSelect={onChangeThemeMode}
              palette={palette}
            />
          </YoursGlassCard>

          <YoursGlassCard palette={palette}>
            <Text font="caption" foregroundStyle={palette.muted}>
              界面语言
            </Text>
            <ScrollView axes="horizontal">
              <HStack spacing={8}>
                {(["system", "zh", "en", "ja"] as LocaleSetting[]).map((loc) => (
                  <Button
                    key={loc}
                    title={localeLabel(loc)}
                    action={() => onChangeLocale(loc)}
                    buttonStyle={localeSetting === loc ? "borderedProminent" : "bordered"}
                  />
                ))}
              </HStack>
            </ScrollView>
          </YoursGlassCard>

          <YoursGlassCard palette={palette}>
            <Toggle
              title="减弱动态效果（跳过翻卡停留与场景动画）"
              value={reduceMotion}
              onChanged={onChangeReduceMotion}
            />
          </YoursGlassCard>
        </VStack>
      </ScrollView>
    )
  }

  if (subView === "about") {
    return (
      <ScrollView>
        <VStack
          alignment="leading"
          spacing={LAYOUT.componentGap}
          padding={{ horizontal: LAYOUT.pageInset, top: 12, bottom: 110 }}
        >
          <HStack>
            <Button title="‹ 我的" action={() => setSubView("main")} />
            <Spacer />
            <Text font="headline" fontWeight="semibold" foregroundStyle={palette.fg}>
              关于
            </Text>
            <Spacer />
            <Text>   </Text>
          </HStack>

          <YoursGlassCard palette={palette}>
            <Text font="title3" fontWeight="bold" foregroundStyle={palette.fg}>
              有思 Yours · Scripting 版
            </Text>
            <Text font="caption" foregroundStyle={palette.muted}>
              版本 1.0.0（对齐原版 1.12.4）
            </Text>
            <Text font="body" foregroundStyle={palette.fg}>
              本地优先、无账号依赖、原生 Liquid Glass 体验。兼容原版 yours-backup v1 ZIP、yours-vault v1 与自托管同步协议 v2。
            </Text>
            <Text font="caption" foregroundStyle={palette.muted}>
              内置动作数据来源于 wger（CC BY-SA 3.0）。更新通过 Scripting 分发。
            </Text>
          </YoursGlassCard>
        </VStack>
      </ScrollView>
    )
  }

  const locale = resolveLocale(localeSetting)
  const firstDayDisplay = summary.firstWorkoutDayKey
    ? `从 ${summary.firstWorkoutDayKey.replace(/-/g, ".")} 开始`
    : "还没有完成过训练记录"
  const backupBadge = dataActions.lastBackupAt
    ? `${dataActions.lastBackupAt.slice(5, 10)} 已备份`
    : "未备份"

  return (
    <ScrollView>
      <VStack
        alignment="leading"
        spacing={LAYOUT.componentGap}
        padding={{ horizontal: LAYOUT.pageInset, top: 12, bottom: 110 }}
      >
        <Text font="title" fontWeight="bold" foregroundStyle={palette.fg}>
          {t(locale, "tabProfile")}
        </Text>

        <YoursGlassCard palette={palette}>
          <HStack frame={{ maxWidth: "infinity" }}>
            <VStack alignment="leading" spacing={4}>
              <Text font="subheadline" fontWeight="medium" foregroundStyle={palette.fg}>
                有思陪你记录了
              </Text>
              <Text font="caption" foregroundStyle={palette.muted} monospacedDigit={true}>
                {firstDayDisplay}
              </Text>
            </VStack>
            <Spacer />
            <HStack spacing={2} alignment="lastTextBaseline">
              <Text font="largeTitle" fontWeight="bold" foregroundStyle={palette.fg} monospacedDigit={true}>
                {String(summary.totalWorkoutDays)}
              </Text>
              <Text font="caption" foregroundStyle={palette.muted}>
                天
              </Text>
            </HStack>
          </HStack>
        </YoursGlassCard>

        <YoursGlassCard palette={palette}>
          <VStack alignment="center" spacing={10} frame={{ maxWidth: "infinity" }}>
            <Text font="caption" foregroundStyle={palette.muted}>
              训练量
            </Text>
            <HStack spacing={4} alignment="lastTextBaseline">
              <Text font={40} fontWeight="bold" foregroundStyle={palette.fg} monospacedDigit={true}>
                {formatVolume(summary.volumeByRange[volumeRange])}
              </Text>
              <Text font="headline" foregroundStyle={palette.muted}>
                kg
              </Text>
            </HStack>
            <VStack frame={{ maxWidth: 260 }}>
              <YoursGlassTabs
                options={[
                  { value: "day", label: "日" },
                  { value: "week", label: "周" },
                  { value: "month", label: "月" },
                  { value: "year", label: "年" },
                ]}
                selected={volumeRange}
                onSelect={onChangeVolumeRange}
                palette={palette}
              />
            </VStack>
          </VStack>
        </YoursGlassCard>

        <YoursGlassCard palette={palette}>
          <Button action={() => setSubView("data")} buttonStyle="plain">
            <HStack spacing={12} frame={{ maxWidth: "infinity", minHeight: 42 }}>
              <VStack
                frame={{ width: 32, height: 32 }}
                background={palette.accentSoft}
                clipShape={{ type: "rect", cornerRadius: 10 }}
              >
                <Image systemName="externaldrive" foregroundStyle={palette.accent} />
              </VStack>
              <Text font="body" fontWeight="semibold" foregroundStyle={palette.fg}>
                数据管理
              </Text>
              <Spacer />
              <Text font="caption" foregroundStyle={palette.muted} monospacedDigit={true}>
                {backupBadge}
              </Text>
              <Image systemName="chevron.right" font="caption" foregroundStyle={palette.subtle} />
            </HStack>
          </Button>

          <Button action={() => setSubView("skills")} buttonStyle="plain">
            <HStack spacing={12} frame={{ maxWidth: "infinity", minHeight: 42 }}>
              <VStack
                frame={{ width: 32, height: 32 }}
                background={palette.accentSoft}
                clipShape={{ type: "rect", cornerRadius: 10 }}
              >
                <Image systemName="folder.badge.plus" foregroundStyle={palette.accent} />
              </VStack>
              <Text font="body" fontWeight="semibold" foregroundStyle={palette.fg}>
                有思技能
              </Text>
              <Spacer />
              <Image systemName="chevron.right" font="caption" foregroundStyle={palette.subtle} />
            </HStack>
          </Button>

          <Button action={() => setSubView("about")} buttonStyle="plain">
            <HStack spacing={12} frame={{ maxWidth: "infinity", minHeight: 42 }}>
              <VStack
                frame={{ width: 32, height: 32 }}
                background={palette.accentSoft}
                clipShape={{ type: "rect", cornerRadius: 10 }}
              >
                <Image systemName="info.circle" foregroundStyle={palette.accent} />
              </VStack>
              <Text font="body" fontWeight="semibold" foregroundStyle={palette.fg}>
                {t(locale, "aboutYours")}
              </Text>
              <Spacer />
              <Text font="caption" foregroundStyle={palette.muted} monospacedDigit={true}>
                1.0.0
              </Text>
              <Image systemName="chevron.right" font="caption" foregroundStyle={palette.subtle} />
            </HStack>
          </Button>
        </YoursGlassCard>

        <YoursGlassCard palette={palette}>
          <Button action={() => setSubView("settings")} buttonStyle="plain">
            <HStack spacing={12} frame={{ maxWidth: "infinity", minHeight: 42 }}>
              <VStack
                frame={{ width: 32, height: 32 }}
                background={palette.accentSoft}
                clipShape={{ type: "rect", cornerRadius: 10 }}
              >
                <Image systemName="gearshape" foregroundStyle={palette.accent} />
              </VStack>
              <Text font="body" fontWeight="semibold" foregroundStyle={palette.fg}>
                设置
              </Text>
              <Spacer />
              <Image systemName="chevron.right" font="caption" foregroundStyle={palette.subtle} />
            </HStack>
          </Button>
        </YoursGlassCard>
      </VStack>
    </ScrollView>
  )
}
