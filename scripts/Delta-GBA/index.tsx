import { Script } from "scripting"
import { buildEmulatorHtml } from "./emulator-html"
import {
  deleteRom,
  ensureDirectories,
  exportSave,
  getRomMeta,
  importRomFromPicker,
  importSave,
  listRoms,
  loadCheats,
  loadPrefs,
  loadSaveBase64,
  readRomChunk,
  releaseRomCache,
  saveBatteryBase64,
  saveCheats,
  savePrefs,
  triggerHaptic,
} from "./storage-bridge"

async function main() {
  let controller: WebViewController | null = null

  try {
    await ensureDirectories()

    controller = new WebViewController({
      allowsInlineMediaPlayback: true,
      mediaTypesRequiringUserActionForPlayback: "none",
      settings: {
        isScrollEnabled: false,
        bounces: false,
        showsHorizontalScrollIndicator: false,
        showsVerticalScrollIndicator: false,
        allowsBackForwardNavigationGestures: false,
        allowsLinkPreview: false,
        backgroundColor: "#000000",
        underPageBackgroundColor: "#000000",
      },
    })

    await controller.addScriptMessageHandler("listRoms", async () => {
      return await listRoms()
    })

    await controller.addScriptMessageHandler("importRom", async () => {
      return await importRomFromPicker()
    })

    await controller.addScriptMessageHandler("deleteRom", async (params: { fileName: string }) => {
      return await deleteRom(params?.fileName || "")
    })

    await controller.addScriptMessageHandler("getRomMeta", async (params: { fileName: string }) => {
      return await getRomMeta(params?.fileName || "")
    })

    await controller.addScriptMessageHandler(
      "readRomChunk",
      async (params: { fileName: string; offset: number; length: number }) => {
        return await readRomChunk(params?.fileName || "", params?.offset || 0, params?.length || 0)
      }
    )

    await controller.addScriptMessageHandler("releaseRomCache", () => {
      releaseRomCache()
      return { ok: true }
    })

    await controller.addScriptMessageHandler("loadSave", async (params: { gameId: string }) => {
      return await loadSaveBase64(params?.gameId || "")
    })

    await controller.addScriptMessageHandler(
      "saveBattery",
      async (params: { gameId: string; base64: string }) => {
        return await saveBatteryBase64(params?.gameId || "", params?.base64 || "")
      }
    )

    await controller.addScriptMessageHandler(
      "exportSave",
      async (params: { gameId: string; displayName?: string }) => {
        return await exportSave(params?.gameId || "", params?.displayName)
      }
    )

    await controller.addScriptMessageHandler("importSave", async (params: { gameId: string }) => {
      return await importSave(params?.gameId || "")
    })

    await controller.addScriptMessageHandler("loadCheats", (params: { gameId: string }) => {
      return { code: loadCheats(params?.gameId || "") }
    })

    await controller.addScriptMessageHandler(
      "saveCheats",
      (params: { gameId: string; code: string }) => {
        saveCheats(params?.gameId || "", params?.code || "")
        return { ok: true }
      }
    )

    await controller.addScriptMessageHandler("getPrefs", () => {
      return loadPrefs()
    })

    await controller.addScriptMessageHandler("setPrefs", (patch: Record<string, unknown>) => {
      return savePrefs(patch || {})
    })

    await controller.addScriptMessageHandler("haptic", (params: { style?: string }) => {
      triggerHaptic(params?.style)
      return { ok: true }
    })

    await controller.addScriptMessageHandler("closeApp", () => {
      controller?.dismiss()
      return { ok: true }
    })

    const html = buildEmulatorHtml(loadPrefs())
    if (!(await controller.loadHTML(html, "https://delta-gba.local/"))) {
      throw new Error("无法打开模拟器页面。")
    }
    await controller.present({
      fullscreen: true,
      navigationTitle: "Delta GBA",
    })

    // Flush any unsaved SRAM/Flash changes before exiting.
    try {
      const pending = await controller.evaluateJavaScript<{ gameId: string; base64: string } | null>(
        "return typeof window.__DELTA_FLUSH_SAVE__ === 'function' ? window.__DELTA_FLUSH_SAVE__() : null"
      )
      if (pending && pending.gameId && pending.base64) {
        await saveBatteryBase64(pending.gameId, pending.base64)
      }
    } catch {
      // WebView may already be torn down on dismissal; periodic auto-save already wrote to disk.
    }
  } catch (err) {
    console.error("[Delta GBA] Startup error:", err)
    try {
      await Dialog.alert({
        title: "Delta GBA 启动失败",
        message: String(err),
      })
    } catch {
      // Ignore if Dialog is unavailable.
    }
  } finally {
    releaseRomCache()
    controller?.dispose()
    Script.exit()
  }
}

main()
