// Original Yours Tab SVGs (assets/icons/tab_*.svg) and Brand Icon (yours-icon-512.png @ 128px)
// Embedded for the TS-only Scripting bundle so icons match the Flutter app 1:1.

export type TabIconKey = "home" | "plan" | "exercises" | "profile"

export const TAB_SVG_TEMPLATES: Record<TabIconKey, string> = {
  home: `<svg width="23" height="23" viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M24 50L48 27L72 50" stroke="currentColor" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M32 50V70H64V50" stroke="currentColor" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M42 70V58H54V70" stroke="currentColor" stroke-opacity="0.72" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="48" cy="45" r="4.4" fill="currentColor"/>
</svg>`,
  plan: `<svg width="23" height="23" viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M29 30H67" stroke="currentColor" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M29 48H67" stroke="currentColor" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M29 66H55" stroke="currentColor" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M23 30H29" stroke="currentColor" stroke-opacity="0.72" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M23 48H29" stroke="currentColor" stroke-opacity="0.72" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M23 66H29" stroke="currentColor" stroke-opacity="0.72" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="67" cy="66" r="4.4" fill="currentColor"/>
</svg>`,
  exercises: `<svg width="23" height="23" viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M31 29H65V45H31Z" stroke="currentColor" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M31 51H65V67H31Z" stroke="currentColor" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M39 37H57" stroke="currentColor" stroke-opacity="0.72" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M39 59H57" stroke="currentColor" stroke-opacity="0.72" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="48" cy="48" r="4.4" fill="currentColor"/>
</svg>`,
  profile: `<svg width="23" height="23" viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="48" cy="36" r="12" stroke="currentColor" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M26 72C31 59 39 53 48 53C57 53 65 59 70 72" stroke="currentColor" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M48 24V18" stroke="currentColor" stroke-opacity="0.72" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M36 41L31 45" stroke="currentColor" stroke-opacity="0.72" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M60 41L65 45" stroke="currentColor" stroke-opacity="0.72" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="48" cy="36" r="4" fill="currentColor"/>
</svg>`,
}

/**
 * Static white SVG strings (precomputed once at module load) for fast
 * `renderingMode="template"` + `foregroundStyle={color}` tinting without
 * re-parsing SVG XML on tab switches.
 */
export const TAB_SVG_TEMPLATE_CODE: Record<TabIconKey, string> = {
  home: TAB_SVG_TEMPLATES.home.replace(/currentColor/g, "#FFFFFF"),
  plan: TAB_SVG_TEMPLATES.plan.replace(/currentColor/g, "#FFFFFF"),
  exercises: TAB_SVG_TEMPLATES.exercises.replace(/currentColor/g, "#FFFFFF"),
  profile: TAB_SVG_TEMPLATES.profile.replace(/currentColor/g, "#FFFFFF"),
}

/**
 * Returns inline SVG code with `currentColor` replaced by `color`,
 * preserving original stroke-opacity="0.72" sub-paths faithfully.
 */
export function getTabSvgCode(key: TabIconKey, color: string): string {
  return TAB_SVG_TEMPLATES[key].replace(/currentColor/g, color)
}

export const BRAND_ICON_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAAAXNSR0IArs4c6QAAAERlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAAgKADAAQAAAABAAAAgAAAAABIjgR3AAAM90lEQVR4Ae1deWxcxRn/1l4f63ttJyaNE8dOsJ0LpRSSipSAytUCQkKhiNA/WlRR0UZRpUIlyh8oFe0fRWpaKEeFEKqqQtVGEFHqVqUHAdLScrRuIG7smITEV+3EZ3yt7bX7/cZ+K5vY740fu9l5MzPW0+6+930z3/Gbb443Mw5Fo9EZsslYC2QYq7lVXFjAAsBwIFgAWAAYbgHD1bcRwALAcAsYrr6NABYAhlvAcPVtBLAAMNwChqtvI4AFgOEWMFx9GwEsAAy3gOHq2whgAWC4BQxX30YACwDDLWC4+jYCWAAYbgHD1bcRwALAcAsYrr6NABYAhlvAcPXDpuofn56hKb6QwhkhyuTLxGQcACbi0xTiv6qyCK2J5gqft/WP0+neMZrhv+xMs1pFowAwPjVNV6wtpvtvqKHPbYhSSSRLAGBgbJKOtPbTj/50kt49M0i5YXNAEDJlb+D45DTdvq2CnvzyFirJz6I4/56Z2xUZ4uifmZVBAyOTtPf5D+hQYzfl8m8TkhFaTnLYv6yykH66ZzMV52bS5EScptn7zh++4x6egQa04DEhGQEA9PX2XVtFpQXZNDXFP1DzF7nwDDSgnesfao8B7QGA2l1RmE27Li2lOPcBFvH7gnugAS14wKt70h4AiOQri3IompfFDkVYd4cAaEALHhNaAe1HARjdY8wvavMM/5Ko1KAFjwkzA9pHgAye4OkajFH3UExqsgcTQqAFD3h1T/oDgH3Yx8O7V472SDkUTgcteAzwP2kPANRgOPIX/+ykvvMTHNZ58MchfrELz0ADWhOcL2yje4hDRx61eu81a6g4L+w6vMPQDzSgBY8BgwD9IwBmAB+4vpru3bmG4nHvHiBoQAse8OqetG4CxtiBd29fRQ/eWE2TmAOA/z0u0IAWPOBFHjonbQEwNhmnay6N0oHddaI9n53U8fD+HDpAiz4AeJEH8tI1aQmACa7Bmy4poJ/dtYkKs8OzoV/O94kIgaYAvMgDeSFPHZN2AMAij3Kez3+aHbeO3/nj/f8yfZ+gBy/yQF7I01lAohMQtAIAQndWZoge/1I9bV9XzJ04hG6/7p/lQx7IC3ki79mmRB8IaAMAdN4wd/+9m9fTbVtX0ji/3v2Evk/wIy/kibxRBsrSJWkDAHTUvnF1Je3dtZZiU8nvtCFP5I0ydOoUagGAUa6huz9dQftv3sALOTDLJ1c/M3gpEC6ZhDyRN8pAWShThxR4AGCd3w5uo398ex0v6EQzgPH+4lO98+9zc069IxPiwvf5z5b6jrxRBspCmSg76CnQAJjgGlldGqFn9myisoIsUUNlHIIxPnj3HTwuLnzHPZmEKICyUCbKBm+QU2YkEtkfRAUwJCuOhOm5uzfR5WuLuN2Xq43wM3rzD73SSi+820Unzo7ScCxON20sc31PMN9GWCtQUZRNW1YV0O+bzonZQtmmZH4+KnwPJADw0gZN92M8U3fr1hXc45dzPgwe4dW+T7zRTo/++TTl8PLvcEYGvX16iIpyw7SzpoSmJGs06DaszKNVvHIIIMDyEcnuhAp+T8gQOAAg4GLF7sNfrKGvX7V6WS9sItyAH/pPD337UItwFmotnIbrdd4XULsij7auLmAQyAEKINi2upDCHFH+2tInFpwgwgQpBQ4AeEN3z2c/RfsZAGiPZRJ68Kj5b50apHt/1USjnMf8rWAhRgCaFIBgR1WxaNuRN4DhldAcXFVdQv/jdQTvnBkSzYsXj0rPAwUAjL+/sLGcnuBZuUz2DpoCmZTNNfSjvhh95ZfHqGMgxk66sO+LaIC+wFsfDdKN9eVUxusCZAIBRMBWs2v5pdEHXcN0vHtk0fxl5EwHzYWWSIcUEmWik4dw+9juWlGb45KDfWz8HByfovt+3UQtPaOU7bLtC89AA1rwgFcmQRZEGMgGGWU7pDJ5p5omEABAOEZn6+k762l1cY54X5+Yp3WZ780IYXUvLwh5+QQdOcl7/iS2e4EGtOABL/KQKQtrCCAbZISsss1Tqh3slb/yTQDaWHTent2zkXZW4wWPXAcNdTeHQ/0jr56iZ/7eKWqolzGc5xgmNrYPE2r29dhQItnWgK6yJIfqK/Lpd8d6RWdV9eGh0gBw7P7D2zbQnbyxczmrcxCSn/1HJz3yx1Niy7dMh84BAD4R/tEfwGvgHVVF0q+C0ZncuDKfN5eE6dXjfZyT2sNDpQGAqdYHPl9F3+JFmuN4wSPR6QMJnA/j73uxRdReP+v7ARh0M974cIAu4wmfOh7zi5EB0OGRJrnpuIInpzBL+DrzI6KompQFgFjPd3kF/eDWGmJ7Sr/gweROY+cwffWF/9JgTL4jt5iDEL5j7MTDrQN09foS0cbLLgpB9NpZU0zt/TH6d8ewsiBQshOIdn4XG/xRDv1wguwiDNS0Dt7R882DzdR9nod7kr34xZzv3EMeyAt5Im/Z2jy7rjAkdIAusn0Xp9yL9akcADCEqq/Io6fuqKPCnEzp9XyYFxjlKeF9LzbTUY4AiATJSsgLeSJvlIGyXAYfiWdiXSHrAF2gk4rDQ6WaAITX8vxseu6uetp8Sb5YzyfjRPgD13debqWXjp5bVo9fJn/QoOY394xR7/AET0aV8h2JDglTIRKU84kk23iK+Q/cLxnhdQQqjQyUAQDaTBj5qTtq6bra6LLeteNMnwOH2+jxN9vFWD9VXS7M+b/Xfl5El114cQShJRLo1pXm8hRzLjU09fLwchawEqwpJ1EGAFiB++B1VfS1HavEXL2s5nk8R/D8e930UMNJbvMzpObvZfP+OB2AhfD/5skBHu/n0mfWFElP+GAEsYWjGjBzmN85yM4yflyGZP9OXkP5CSRDDVlfHqF72PkxHOEimTBr99qJfvpuw4eCA81AqpNTBspE2TKzi45M0A06QlfZ6OHwpupTCQCgdmzncXN5Pr+AkTjFA+1vThht8gjtfamFhsbjC97upcpYTr54k4gyUTZkgCyJnp9L7xC6QUfoqspUsRIAgGEreJmV5LQ7ZXE17OHXr/cdbCEc8ig7NHMcmIxPlImyIQNkgUwuvk88g47QVZWkDABkDQI7j/FQ8f7fttI7bbMdMlneZNNheAgZIAtkcpqHZJeTyvyUAQBafpkLL3ie/FsHHXr/HOVxHyDdCTJAFsgE2WR0AI0qSa1DojD5jss1zdAZDr0qjaUhC2QSEPaS3+u5q+7Jf5j+KuRDp/nLuXywp4RFRZlkFFUnAsyPnW6SO3RuNOl45sjlHcBm27p0yLhImeoAQAjnWHERSRO3vCycIEzDl+DJH8gmIA2e1bZIdSIAVx6ZPqBifagFwJCWX6EgZiPAAhea90OdCLBgBO3mCJl21o0/Vc8cubyqt0OXKjmWl69CAGDBZWwjQ7M8GySH2pELn27J67kbbwqe2SYgBUYNUpYWAEHyVgpkVaYJEBGUu9E4ncMtidM73AjS9Cyo8tsIkCbAqFKsBYAqnkiTHMo0AYkRgHsLoNQ8+gU+E+3ABXcX3pChWciR0l/qAGBZCPBCSUpttkTmjme9ZHPolsjmIt9WCADy0wAX2UbSxcm41gse0oUliVApACSCgJtyMlZ240/VM0cuLw97PU+VfEvkqxYApBGwhDZpv+2gwE0QtRCgDgAc23nZx+u5m+1T/czRwa0cGRo3/iQ/s8PAJBs0aNlZAATNY0mWV5kmALtonUOa3XQEjex5AW75JPtZUOVXIgJgQ0UbH74gs9kWW6o6Bid4WXiyXeg/P8gCmWS2e0FH6KrKJhIlAICDHN9uGxaGcTvVA3QnesepsUutwxhx8CRkgmyQcakE3eB86OpGtxR/Ku4rAQBsrOjk/XU/OTL7L1uFDZ3e8txnmGlwVtABpukbm1IuAkAmyAYZIWtiRDsnP3RCpICO0FWVjS3KnA+AjRWNXaPihM4rKwuoiI9WwT3so0dt6R2bpIf/0ka/eb83qce/JKtWQc5jfIJID/8Tiisr86kkd6H8Q3wM7fdfa6ef/+usOK106TiRLInk8glFo1FgVIkEQcT//OMj2W6pK6G6FRGxUvgYH9/acLyfWjjE4jQQlROOtqsty6Vb6qO0mfVAMGg+O0YNzQPUNHdUrSrOhx2VAoDjWByegA6Vs90KJ3BiO7Yqp2o4ci71GST5lRkGzjcmHL3A2aJTMJ9C7e9Bkl/teKq2n7WQzgJACzf6V8ICwL/ttOC0ANDCjf6VsADwbzstOC0AtHCjfyUsAPzbTgtOCwAt3OhfCQsA/7bTgtMCQAs3+lfCAsC/7bTgtADQwo3+lbAA8G87LTgtALRwo38lLAD8204LTgsALdzoXwkLAP+204LTAkALN/pXwgLAv+204LQA0MKN/pWwAPBvOy04LQC0cKN/JSwA/NtOC04LAC3c6F8JCwD/ttOC0wJACzf6V8ICwL/ttOC0ANDCjf6V+D9BxtsRG/B6NQAAAABJRU5ErkJggg=="

let cachedBrandIcon: UIImage | null | undefined

export function getBrandIconImage(): UIImage | null {
  if (cachedBrandIcon !== undefined) return cachedBrandIcon
  try {
    const data = Data.fromBase64String(BRAND_ICON_PNG_BASE64)
    cachedBrandIcon = data ? UIImage.fromData(data) : null
  } catch {
    cachedBrandIcon = null
  }
  return cachedBrandIcon
}
