/**
 * Balance status bar — browser half.
 * Copyright (c) 2026 Tovan. MIT License. Project: DSH Balance Status Bar.
 *
 * Renders a water-wave capsule bar in `sidebar.footer.action` (the full-width
 * action stack directly above the Settings/account seat at the sidebar foot).
 * The amount is the account's recharge balance (the same "充值余额" the
 * account settings page shows), refreshed from the account Remote. Fill color:
 * highlight yellow while the balance is below the warning line, sky blue at or
 * above it; the remaining part keeps a pale tint of the same colour so the
 * state never disappears at a small fill. The "余额" and "预警线" labels are
 * embedded inside the capsule; the gear opens a small panel to edit the
 * warning line and to pick an image from the user's own library as the
 * background.
 *
 * Plain JavaScript on purpose: React arrives from the module table, the
 * widget's own state lives in React, and settings read/write through the
 * shared `configForms` service (namespace: balance-status).
 */
// v2.24.1
window.__ModuleLoader__.load({
  id: '@local/balance-status',
  factory(require) {
    const React = require('react')
    const ReactDOM = require('react-dom')
    const {
      createElement: h, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore,
    } = React

    const NS = 'balance-status'

    const FALLBACK = {
      warningLine: 20,
      fillLow: '#FFD400',
      fillHigh: '#87CEEB',
      effect: 'wave',
    }

    const REFRESH_MS = 15000
    const RETRY_MS = 2500
    const RETRY_MAX_MS = 15000

    // Effects are grouped in the settings picker: natural ambience versus
    // country landmark themes.
    const EFFECT_GROUPS = [
      { key: 'nature', effects: ['wave', 'maple', 'rain', 'sakura', 'meteor', 'snow', 'clouds'] },
      { key: 'country', effects: ['korea', 'japan'] },
    ]
    const EFFECTS = EFFECT_GROUPS.flatMap(group => group.effects)
    /** Ruyi cloud scroll tile painted in the status-bar ink colour. */
    function cloudTile(ink) {
      return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='40' viewBox='0 0 80 40'%3E%3Cg fill='none' stroke='${encodeURIComponent(ink)}' stroke-width='1.3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M0 30q10-12 20 0t20 0t20 0t20 0'/%3E%3Cpath d='M0 20q10-12 20 0t20 0t20 0t20 0'/%3E%3Cpath d='M22 30q3-7 9-2'/%3E%3Cpath d='M52 20q3-7 9-2'/%3E%3Cpath d='M12 11q3-6 8-1'/%3E%3C/g%3E%3C/svg%3E")`
    }
    // Country landmark themes: each entry lists SVG paths on a 160x32 viewBox
    // that draw that country's best-known landmark as a silhouette.
    const SAKURA_PETALS_PATH = 'M266.146,183.011c38.797,11.465,26.51-50.785-4.785-24.51c-1.541,1.295-2.043,1.016-0.678-0.635c25.672-30.996-38.6-42.023-24.368-2.543c0.334,0.926,0.014,1.045-0.517,0.16c-22.221-37.119-54.038,23.451-11.018,21.551c1.808-0.08,1.918,0.344,0.174,0.746c-40.99,9.488,11.184,56.52,17.734,17.27c0.306-1.828,0.551-1.553,0.616,0.41c1.252,36.951,55.334,5.959,22.626-11.701C263.967,182.697,264.003,182.376,266.146,183.011z'
    const SAKURA_CENTER_PATH = 'M254.688,176.291c-2.128-0.32-2.822,0.832-1.546,2.564c1.275,1.73,1.491,3.76,0.478,4.508s-2.891-0.055-4.167-1.785s-2.585-1.408-2.906,0.719c-0.319,2.127-1.604,3.715-2.851,3.525c-1.247-0.188-2.005-2.082-1.685-4.209s-0.833-2.822-2.562-1.545c-1.73,1.277-3.76,1.492-4.509,0.477c-0.749-1.014,0.055-2.889,1.785-4.166c1.729-1.277,1.406-2.586-0.722-2.906c-2.127-0.32-3.713-1.604-3.523-2.852c0.188-1.246,2.082-2.004,4.21-1.684c2.127,0.32,2.821-0.832,1.545-2.563c-1.277-1.732-1.491-3.76-0.478-4.51c1.016-0.748,2.891,0.055,4.167,1.787c1.276,1.73,2.584,1.406,2.904-0.721c0.321-2.127,1.604-3.713,2.852-3.525s2.006,2.082,1.685,4.209c-0.32,2.127,0.833,2.822,2.563,1.545c1.729-1.277,3.761-1.492,4.508-0.477c0.749,1.016-0.055,2.891-1.784,4.168c-1.73,1.275-1.407,2.584,0.72,2.904c2.128,0.32,3.714,1.604,3.525,2.852C258.708,175.854,256.815,176.611,254.688,176.291z'

    const COUNTRY_ART = {
      // Korean minhwa scene in a 264x32 (aspect-true) space: red sun disc, pine
      // branch and cloud bands behind a symmetric folk tiger mask, with a Korean
      // flag trigram set on the right. Hero mask sits in the text-free middle.
      korea: [
        { d: 'M24 4a6 6 0 1 0 0 12a6 6 0 1 0 0-12Z', opacity: .12 },
        { d: 'M44 29C44 25 48 23 52 25C54 22 60 22 62 25C66 24 70 26 68 29C64 30 48 30 44 29Z', opacity: .08 },
        {
          d: 'M34 30C38 24 44 20 52 17L53 19C46 22 41 26 38 30Z'
            + 'M50 17C52 12 57 10 62 12C58 14 55 16 53 19Z'
            + 'M57 15C61 11 66 10 71 12C67 14 63 16 60 19Z'
            + 'M40 23C43 18 47 15 51 16C48 18 45 21 43 24Z',
          opacity: .14,
        },
        {
          d: 'M99 14L94 4L102 10C104 9 110 9 112 10L120 4L115 14C119 15 121 18 121 22C121 27 116 30 109 30C102 30 97 27 97 22C97 18 99 15 99 14Z'
            + 'M98 13L96 7L100.5 10Z'
            + 'M116 13L118 7L113.5 10Z'
            + 'M100.5 20.5a2 2 0 1 0 4 0a2 2 0 1 0-4 0Z'
            + 'M109.5 20.5a2 2 0 1 0 4 0a2 2 0 1 0-4 0Z'
            + 'M102 12.4H104V13.6H102Z'
            + 'M105.5 11.8H108.5V13H105.5Z'
            + 'M110 12.4H112V13.6H110Z'
            + 'M104.5 23H109.5L107 25.5Z'
            + 'M103.4 27H110.6V28H103.4Z',
          rule: 'evenodd', opacity: .24, transform: 'translate(107 30) scale(0.85) translate(-107 -30)',
        },
        { d: 'M97 21L91 19.5L97 22.2Z', opacity: .18, transform: 'translate(107 30) scale(0.85) translate(-107 -30)' },
        { d: 'M117 21L123 19.5L117 22.2Z', opacity: .18, transform: 'translate(107 30) scale(0.85) translate(-107 -30)' },
        { d: 'M196 13.5H212V15H196Z', opacity: .14 },
        { d: 'M196 17.8H202.5V19.3H196Z', opacity: .14 },
        { d: 'M205.5 17.8H212V19.3H205.5Z', opacity: .14 },
        { d: 'M196 22.1H212V23.6H196Z', opacity: .14 },
      ],
      // Ukiyo-e print in a 264x32 space: distant snow-capped Fuji, auspicious
      // cloud band, Hokusai's clawed wave as the hero in the middle gap and two
      // cherry blossoms from the same CC0 artwork as accents.
      japan: [
        { d: 'M66 3.5a5.5 5.5 0 1 0 0 11a5.5 5.5 0 1 0 0-11Z', opacity: .12 },
        {
          d: 'M148 30C164 25 180 14 196 6C212 14 228 25 244 30Z'
            + 'M189.5 12C191 8.5 194 6.5 196 6C198 6.5 201 8.5 202.5 12L198 16.5L196 14.5L194 16.5Z',
          rule: 'evenodd', opacity: .13,
        },
        { d: 'M150 29C150 25 155 23 159 25C161 22 167 22 169 25C173 24 177 26 175 29C171 30 154 30 150 29Z', opacity: .07 },
        {
          d: 'M80 30C80 20 89 11 102 9C113 7 124 12 129 20C121 15 110 16 106 22C114 22 119 26 120 30Z'
            + 'M102 9C98 5 91 5 87 9C91 7 96 9 100 13Z'
            + 'M108 8C107 4 102 2 97 4C101 4 104 6 106 10Z',
          opacity: .2, transform: 'translate(104 30) scale(0.87) translate(-104 -30)',
        },
        { d: SAKURA_PETALS_PATH, transform: 'translate(129 5.4) scale(0.085)', opacity: .26 },
        { d: SAKURA_CENTER_PATH, transform: 'translate(129 5.4) scale(0.085)', opacity: .26 },
        { d: SAKURA_PETALS_PATH, transform: 'translate(165.2 7.7) scale(0.06)', opacity: .2 },
        { d: SAKURA_CENTER_PATH, transform: 'translate(165.2 7.7) scale(0.06)', opacity: .2 },
      ],
    }
    // Real public-domain / CC0 artwork used by the country themes.
    const ART_JAPAN_WAVE = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NjAgNjYwIj4KPHBhdGggZD0ibTAgMHY1M2g2NjB2LTUzaC02NjB6IiBmaWxsPSIjZmFmNjdhIi8+CjxwYXRoIGQ9Im0wIDUzdjEyMmMxOC4yMjItMC4zOCAzOC4yMDMtNi4zNiA1My0xNy4xNiAxNi43NzYtMTIuMjQgMjkuNjY2LTI5LjQ1IDUxLTM0LjQxIDEwLjEtMi4zNSAyMC44Ni0xLjMzIDI4LjkxIDUuOSA3LjA4IDYuMzYgOS45NyAxNi44OS0wLjkxIDIwLjY3LTAuMDgtNi44Ni03LjgzLTEzLjYtMTAuNTctMy45OC01Ljg0IDIwLjU2IDIzLjk0IDI4Ljk2IDM4LjU3IDI4Ljk4IDE5Ljc0IDAuMDMgNDAuNjMtNC45NCA1Ny0xNi40NCAxOS4wOS0xMy40MSAzMy4xMi0zMy4wNyA1OC0zNi4yNyA4Ljc0LTEuMTMgMTguNzQgMi4xOSAyNC42NyA4LjggNiA2LjY5IDYuOTkgMTUuNTUtMi42NyAxOC45MS0wLjA3LTYuMzEtNi4zOC0xNC40OC0xMC4yNi00Ljk2LTguMTkgMjAuMTEgMjMuMzMgMjkuODkgMzcuMjYgMjkuOTYgMjAuMTIgMC4xIDQxLjMtNC43MSA1OC0xNi40NCAxOS4xMS0xMy40MiAzMy4xMS0zMy4wOCA1OC0zNi4yNyA4Ljc0LTEuMTIgMTguNzMgMi4xOSAyNC42NyA4LjggNiA2LjY5IDYuOTkgMTUuNTUtMi42NyAxOC45MS0wLjA4LTYuODYtNy44My0xMy42LTEwLjU3LTMuOTgtNS44NCAyMC41NiAyMy45NCAyOC45NiAzOC41NyAyOC45OCAxOS43NCAwLjAzIDQwLjYzLTQuOTQgNTctMTYuNDQgMTkuMDktMTMuNDEgMzMuMTItMzMuMDcgNTgtMzYuMjcgOC43NC0xLjEzIDE4Ljc0IDIuMTkgMjQuNjcgOC44IDYgNi42OSA2Ljk5IDE1LjU1LTIuNjcgMTguOTEtMC4wNy01LjU3LTUuMDItMTQuNC05LjgyLTUuODktMy40NCA2LjEgMC40MSAxNS4yOCA0LjkzIDE5LjcxIDkuOTcgOS43NyAyNC43MyAxMS4xOCAzNy44OSAxMS4xOHYtMTIyaC02NjB6IiBmaWxsPSIjZWRmNDg0Ii8+CjxwYXRoIGQ9Im0wIDE3NXY3NGMxNy4yMzUtMC4zNiAzNi43NzEtNS45MyA1MS0xNS43NyAxOC42MS0xMi44OCAzMS42My0zMS4zIDU1LTM2LjU1IDkuMjItMi4wNyAxOS44IDAuMzkgMjYuODMgNi43OSA3Ljg2IDcuMTYgNy45NSAxNi40NC0xLjgzIDIxLjUzIDEuMjQtNS4yNy0yLjQ5LTE1LjY3LTguMjYtNy44NS0xMy42NiAxOC41MiAyMS43MiAzMS41MyAzNC4yNiAzMS44MyAyMC4xNCAwLjUgNDIuMTgtNC4xIDU5LTE1Ljc1IDE3LjUzLTEyLjE1IDMwLjg3LTMxLjI4IDUzLTM1Ljk0IDkuODQtMi4wOCAxOS44OC0xLjI4IDI3LjkxIDUuMzkgNy40NSA2LjE4IDEwLjMgMTYuNSAwLjA5IDIxLjMyLTAuMDctNS45NC02LjUxLTEzLjktMTAuMjYtNC45NC04LjE5IDE5LjU4IDIyLjM0IDI5Ljg3IDM2LjI2IDI5Ljk0IDE5Ljg3IDAuMSA0MS4zOS00LjI4IDU4LTE1Ljc3IDE4LjctMTIuOTQgMzIuMTYtMzIuMyA1Ni0zNi43NiA4Ljk2LTEuNjggMTkuMDUgMC44MyAyNS44MyA3IDcuODYgNy4xNiA3Ljk1IDE2LjQ0LTEuODMgMjEuNTMgMS4yNC01LjI3LTIuNDktMTUuNjctOC4yNi03Ljg1LTEzLjY2IDE4LjUyIDIxLjcyIDMxLjUzIDM0LjI2IDMxLjgzIDIwLjE0IDAuNSA0Mi4xOC00LjEgNTktMTUuNzUgMTcuNTMtMTIuMTUgMzAuODctMzEuMjggNTMtMzUuOTQgOS44NC0yLjA4IDE5Ljg4LTEuMjggMjcuOTEgNS4zOSA3LjQ1IDYuMTggMTAuMyAxNi41IDAuMDkgMjEuMzItMC4wNi01LjI0LTUuMTEtMTMuODEtOS44Mi01Ljg1LTMuNzIgNi4yOCAwLjEzIDE1LjI1IDQuODYgMTkuNjcgMTAuMzkgOS42NyAyNC41MSAxMS4xOCAzNy45NiAxMS4xOHYtNzRjLTEzLjM1IDAtMjguMDUtMS45OC0zNy44OS0xMi4wOS00LjA3LTQuMTktOC4wMi0xMi4xMS00LjkzLTE3Ljg3IDQuMTQtNy43MyAxMC41Mi0xLjQyIDkuODIgNC45NiA5LjA2LTEuODcgOC40OS0xMi44MiAzLjQ3LTE4LjkxLTYuMTMtNy40Mi0xNy4yNy0xMC0yNi40Ny04LjgtMjQuODkgMy4yNC0zOC44OSAyMi44NS01OCAzNi4yNy0xNi4yNSAxMS40MS0zNy4zNCAxNi42Ny01NyAxNi40NC0xMi44Ni0wLjE2LTQ0LjY0LTEwLjIzLTM3LjI2LTI4Ljk4IDMuMjYtOC4yNyAxMS4wNC0zLjA2IDEwLjI2IDMuOTggOS4wNi0xLjg3IDguNDktMTIuODIgMy40Ny0xOC45MS02LjEzLTcuNDItMTcuMjctMTAtMjYuNDctOC44LTI0LjkgMy4yMy0zOC44NyAyMi44NC01OCAzNi4yNy0xNi4yNSAxMS40MS0zNy4zNCAxNi42Ny01NyAxNi40NC0xMi45MS0wLjE2LTQ0LjU4LTEwLjIxLTM3LjI2LTI4Ljk4IDMuMzQtOC41OCAxMS4wNi0zLjI1IDEwLjI2IDMuOTggOS4wNi0xLjg3IDguNDktMTIuODIgMy40Ny0xOC45MS02LjEzLTcuNDItMTcuMjctMTAtMjYuNDctOC44LTI0Ljg5IDMuMjQtMzguODkgMjIuODUtNTggMzYuMjctMTYuMjUgMTEuNDEtMzcuMzQgMTYuNjctNTcgMTYuNDQtMTIuODYtMC4xNi00NC42NC0xMC4yMy0zNy4yNi0yOC45OCAzLjI2LTguMjcgMTEuMDQtMy4wNiAxMC4yNiAzLjk4IDEwLjI4LTIuMTMgNy44OS0xNC45NCAxLjgyLTIwLjY3LTguMjUtNy43OC0yMC4zOS04LjMzLTMwLjgyLTUuOS0yMS4zMzQgNC45Ni0zNC4yMjQgMjIuMTctNTEgMzQuNDEtMTQuNjM0IDEwLjY4LTM0LjAzMyAxNi4zOS01MiAxNy4xNnoiIGZpbGw9IiM2ZGFkOTciLz4KPHBhdGggZD0ibTEzOSAxMzh2N2gxbC0xLTdtMTY1IDB2N2gxbC0xLTdtMTY1IDB2N2gxbC0xLTdtMTY1IDB2N2gxbC0xLTdtLTUwMiA2djRoMWwtMS00bTE2NSAwdjRoMWwtMS00bTE2NSAwdjRoMWwtMS00bTE2NSAwdjRoMWwtMS00eiIgZmlsbD0iI2E3Y2U4ZSIvPgo8cGF0aCBkPSJtMCAyNDl2NzRjMTcuMzAzLTAuMzYgMzYuNzg5LTUuODkgNTEtMTUuOTEgMTcuNjU1LTEyLjQ1IDMwLjg0NC0zMC41NCA1My0zNS43NSA5LjM0LTIuMiAxOS4xLTEuMzkgMjYuOTYgNC41OSA4Ljk5IDYuODMgMTEuMDIgMTcuMzUgMC4wNCAyMy4wNyAxLjI0LTUuMjctMi40OS0xNS42Ny04LjI2LTcuODUtMTMuNTkgMTguNDMgMjEuNjcgMzEuNyAzNC4yNiAzMS44NSAxOS44NSAwLjIzIDQxLjI5LTMuOSA1OC0xNS4yMiAxOC0xMi4xOCAzMS40Ni0zMS43NCA1NC0zNi40OSA5Ljg0LTIuMDggMTkuODgtMS4yOCAyNy45MSA1LjM5IDcuNDUgNi4xOCAxMC4zIDE2LjUgMC4wOSAyMS4zMi0wLjA4LTYuMzUtNi40LTE0LjYzLTEwLjI2LTQuOTgtOC4xMyAyMC4zNiAyMyAyOS44MSAzNy4yNiAyOS45OCAxOS4xMiAwLjIyIDM5Ljk2LTQuMzYgNTYtMTUuMjIgMTkuNzQtMTMuMzYgMzMuNzMtMzMuNyA1OS0zNy4zNSAxNC44Mi0yLjE0IDQ0LjMzIDE2Ljk1IDIyIDI4LjU3IDEuMjQtNS4yNy0yLjQ5LTE1LjY3LTguMjYtNy44NS0xMy41OSAxOC40MyAyMS42NyAzMS43IDM0LjI2IDMxLjg1IDE5Ljg1IDAuMjMgNDEuMjktMy45IDU4LTE1LjIyIDE4LTEyLjE4IDMxLjQ2LTMxLjc0IDU0LTM2LjQ5IDkuODQtMi4wOCAxOS44OC0xLjI4IDI3LjkxIDUuMzkgNy40NSA2LjE4IDEwLjMgMTYuNSAwLjA5IDIxLjMyLTAuMDYtNC45My0zLjgzLTE0LjIxLTkuMjYtNi44NS00LjI2IDUuNzgtMC45MiAxNS4xNSAzLjM5IDE5LjgxIDkuNzEgMTAuNDcgMjUuNDkgMTIuMDQgMzguODcgMTIuMDR2LTc0Yy0xMy4yNCAwLTI2LjcxLTEuOTEtMzYuOTgtMTEuMTgtNC44NC00LjM3LTkuNDUtMTIuMTgtNS44NC0xOC43NiA0LjMtNy44MyA5LjY0LTAuNzIgOS44MiA0Ljk0IDkuNDItMi42OCA4LjI2LTEzLjY0IDIuNTMtMTkuNy02LjcxLTcuMS0xNy4xNS05LjIyLTI2LjUzLTcuODctMjQuODUgMy41Ny0zOC43MSAyMy40My01OCAzNi44LTE2LjA4IDExLjE0LTM3LjY1IDE2LjIzLTU3IDE1Ljc1LTEyLjEyLTAuMjktNDcuNzUtMTIuODMtMzUuMjYtMzAuOTIgNS4zNy03Ljc3IDkuMTkgMS41OSA4LjI2IDYuOTQgMTAuMjYtMy41IDkuOC0xNC43NiAyLjctMjEuNTMtNi45LTYuNTktMTcuNDgtOC41My0yNi43LTcuMTctMjQuMjYgMy41Ny0zOC4yNiAyMy45Ni01NyAzNi45My0xNS44OCAxMC45OC0zNi45MiAxNS44Ni01NiAxNS43Ny0xMy41LTAuMDctNDIuNjYtOS4zOS0zNy41Ny0yOCAyLjU4LTkuNCAxMC4zMy00LjMyIDEwLjU3IDMgOS40Mi0yLjY4IDguMjYtMTMuNjQgMi41My0xOS43LTYuNzEtNy4xLTE3LjE1LTkuMjItMjYuNTMtNy44Ny0yNC44NSAzLjU3LTM4LjcxIDIzLjQzLTU4IDM2LjgtMTYuMDggMTEuMTQtMzcuNjUgMTYuMjMtNTcgMTUuNzUtMTIuMTItMC4yOS00Ny43NS0xMi44My0zNS4yNi0zMC45MiA1LjM3LTcuNzcgOS4xOSAxLjU5IDguMjYgNi45NCAxMC4yNi0zLjUgOS44LTE0Ljc2IDIuNy0yMS41My03LjMtNi45Ni0xOS4wNi04Ljk2LTI4LjctNi43OS0yMy4zNyA1LjI1LTM2LjM5IDIzLjY3LTU1IDM2LjU1LTE0LjA2MSA5LjcyLTMzLjAxMiAxNS4wNC01MCAxNS43N3oiIGZpbGw9IiMyNTY5NmQiLz4KPHBhdGggZD0ibTAgMzIzdjMzN2g2NjB2LTMzN2MtMTMuMzIgMC0yOC4xMi0yLjA1LTM3Ljk0LTEyLjA0LTQuMzMtNC40LTguMS0xMS44My00Ljg4LTE3Ljk0IDQuMzUtOC4yNyA5LjYzLTAuOTUgOS44MiA0Ljk4IDkuNDItMi42OCA4LjI2LTEzLjY0IDIuNTMtMTkuNy02LjcxLTcuMS0xNy4xNS05LjIyLTI2LjUzLTcuODctMjUuMjYgMy42My0zOS4yNSAyMy45OS01OSAzNy4zNS0xNS45OSAxMC44Mi0zNi45MyAxNS40NC01NiAxNS4yMi0xMi4xNi0wLjE1LTQ3LjY5LTEyLjk0LTM1LjI2LTMwLjk0IDUuMzctNy43NyA5LjE5IDEuNTkgOC4yNiA2Ljk0IDkuNjQtMy4yOSAxMC4wNi0xMy44IDMuNTMtMjAuNy02LjQzLTYuOC0xNi40Ny05LjEzLTI1LjUzLTguMDEtMjUuMjQgMy4xLTM5LjY0IDIzLjE1LTU5IDM2LjgtMTUuNCAxMC44NS0zNi4zMiAxNi4xMy01NSAxNS45MS0xMy42Ny0wLjE3LTQzLjc4LTguNzEtMzguNTctMjggMi42Ny05Ljg1IDEwLjMyLTQuNjMgMTAuNTcgMyA5LjQyLTIuNjggOC4yNi0xMy42NCAyLjUzLTE5LjctNi43MS03LjEtMTcuMTUtOS4yMi0yNi41My03Ljg3LTI1LjI2IDMuNjMtMzkuMjUgMjMuOTktNTkgMzcuMzUtMTUuOTkgMTAuODItMzYuOTMgMTUuNDQtNTYgMTUuMjItMTIuMTYtMC4xNS00Ny42OS0xMi45NC0zNS4yNi0zMC45NCA1LjM3LTcuNzcgOS4xOSAxLjU5IDguMjYgNi45NCAxMC45LTMuNzIgOS40Ny0xNS43MiAxLjgzLTIyLjMyLTguMjItNy4wOS0xOS43LTcuNzMtMjkuODMtNS4zNC0yMi4xNTYgNS4yMS0zNS4zNDUgMjMuMy01MyAzNS43NS0xNC4wNDQgOS45LTMyLjk0NyAxNS4xOC01MCAxNS45MXoiIGZpbGw9IiMxMzI5MjkiLz4KPC9zdmc+Cg=='
    const ART_KOREA_TAEGEUK = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9Ii03MiAtNDggMTQ0IDk2Ij4KPGcgc3Ryb2tlPSIjMDAwIiBzdHJva2Utd2lkdGg9IjQiPgo8cGF0aCBkPSJNLTM0Ljk0Ni0zNy43Mi00OC4yNi0xNy43NW00Ljk5MiAzLjMyOCAxMy4zMTMtMTkuOTdtNC45OTIgMy4zMjktMTMuMzEyIDE5Ljk2OW02My4yMzYgNDIuMTU3IDYuMTAxLTkuMTUybTEuMTEtMS42NjQgNi4xMDEtOS4xNTNtNC45OTMgMy4zMjgtNi4xMDIgOS4xNTNtLTEuMTEgMS42NjQtNi4xMDEgOS4xNTJtNC45OTIgMy4zMjkgNi4xMDItOS4xNTNtMS4xMS0xLjY2NCA2LjEtOS4xNTNNLTQ4LjI1OSAxNy43NWwxMy4zMTMgMTkuOTdtNC45OTItMy4zMjktNi4xMDItOS4xNTJtLTEuMTA5LTEuNjY0LTYuMTAyLTkuMTUzbTQuOTkzLTMuMzI4IDEzLjMxMiAxOS45N202My4yMzYtNDIuMTU4LTYuMTAxLTkuMTUzbS0xLjExLTEuNjY0LTYuMTAxLTkuMTUybTQuOTkyLTMuMzI4IDEzLjMxMyAxOS45NjltNC45OTItMy4zMjgtNi4xMDItOS4xNTNtLTEuMTEtMS42NjQtNi4xLTkuMTUzIi8+CjwvZz4KPHBhdGggZmlsbD0iI2NkMmUzYSIgZD0iTTkuOTg1IDYuNjU2QTE4IDE4IDAgMSAxLTE5Ljk3LTEzLjMxM2EyNCAyNCAwIDEgMSAzOS45MzggMjYuNjI2Ii8+CjxwYXRoIGZpbGw9IiMwMDQ3YTAiIGQ9Ik0wIDBhMTIgMTIgMCAxIDEgMTkuOTcgMTMuMzEzIDI0IDI0IDAgMSAxLTM5Ljk0LTI2LjYyNkExMiAxMiAwIDEgMCAwIDAiLz4KPC9zdmc+Cg=='
    const ART_JAPAN_FLAG = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA5MDAgNjAwIj48cGF0aCBmaWxsPSIjZmZmIiBkPSJNMCAwaDkwMHY2MDBIMHoiLz48Y2lyY2xlIGZpbGw9IiNiYzAwMmQiIGN4PSI0NTAiIGN5PSIzMDAiIHI9IjE4MCIvPjwvc3ZnPgo='

    // Microsoft Office inspired colour palette; every swatch carries its own
    // human readable colour name (localized) instead of a hex code.
    const COLOR_PALETTE = [
      { value: '#FFD400', key: 'color.brightYellow' },
      { value: '#FFC000', key: 'color.gold' },
      { value: '#ED7D31', key: 'color.orange' },
      { value: '#FF7C80', key: 'color.coral' },
      { value: '#FF0000', key: 'color.red' },
      { value: '#C00000', key: 'color.burgundy' },
      { value: '#7030A0', key: 'color.purple' },
      { value: '#A5A5A5', key: 'color.silver' },
      { value: '#92D050', key: 'color.lime' },
      { value: '#00B050', key: 'color.emerald' },
      { value: '#00B0A0', key: 'color.teal' },
      { value: '#00B0F0', key: 'color.azure' },
      { value: '#87CEEB', key: 'color.skyBlue' },
      { value: '#0070C0', key: 'color.sapphire' },
      { value: '#002060', key: 'color.navy' },
      { value: '#9DC3E6', key: 'color.mistyBlue' },
      { value: '#FFF2CC', key: 'color.paleYellow' },
      { value: '#FFE699', key: 'color.honey' },
      { value: '#FFD966', key: 'color.warmYellow' },
      { value: '#FCE4D6', key: 'color.peach' },
      { value: '#FFB6C1', key: 'color.lightPink' },
      { value: '#FF69B4', key: 'color.hotPink' },
      { value: '#FF6B9D', key: 'color.rose' },
      { value: '#FFA07A', key: 'color.lightSalmon' },
      { value: '#833C0C', key: 'color.brownRed' },
      { value: '#A0522D', key: 'color.sienna' },
      { value: '#548235', key: 'color.forestGreen' },
      { value: '#B4C6E7', key: 'color.periwinkle' },
      { value: '#E4DFEC', key: 'color.paleViolet' },
      { value: '#8A2BE2', key: 'color.violet' },
      { value: '#4B0082', key: 'color.indigo' },
      { value: '#1E90FF', key: 'color.dodgerBlue' },
      { value: '#00CED1', key: 'color.turquoise' },
      { value: '#F0F8FF', key: 'color.snowWhite' },
      { value: '#808080', key: 'color.midGray' },
      { value: '#2F4F4F', key: 'color.darkSlate' },
    ]
    // Eleven-point maple leaf matching the Canadian flag design. Path from
    // Font Awesome Free 5.15.4 (brand icon "canadian-maple-leaf", CC BY 4.0),
    // viewBox 0 0 512 512.
    const MAPLE_PATH = 'M383.8 351.7c2.5-2.5 105.2-92.4 105.2-92.4l-17.5-7.5c-10-4.9-7.4-11.5-5-17.4 2.4-7.6 20.1-67.3 20.1-67.3s-47.7 10-57.7 12.5c-7.5 2.4-10-2.5-12.5-7.5s-15-32.4-15-32.4-52.6 59.9-55.1 62.3c-10 7.5-20.1 0-17.6-10 0-10 27.6-129.6 27.6-129.6s-30.1 17.4-40.1 22.4c-7.5 5-12.6 5-17.6-5C293.5 72.3 255.9 0 255.9 0s-37.5 72.3-42.5 79.8c-5 10-10 10-17.6 5-10-5-40.1-22.4-40.1-22.4S183.3 182 183.3 192c2.5 10-7.5 17.5-17.6 10-2.5-2.5-55.1-62.3-55.1-62.3S98.1 167 95.6 172s-5 9.9-12.5 7.5C73 177 25.4 167 25.4 167s17.6 59.7 20.1 67.3c2.4 6 5 12.5-5 17.4L23 259.3s102.6 89.9 105.2 92.4c5.1 5 10 7.5 5.1 22.5-5.1 15-10.1 35.1-10.1 35.1s95.2-20.1 105.3-22.6c8.7-.9 18.3 2.5 18.3 12.5S241 512 241 512h30s-5.8-102.7-5.8-112.8 9.5-13.4 18.4-12.5c10 2.5 105.2 22.6 105.2 22.6s-5-20.1-10-35.1 0-17.5 5-22.5z'
    const MAPLE_LEAVES = [
      { left: '6%', delay: '0s', duration: '6.2s', size: 13, color: '#D97B29' },
      { left: '24%', delay: '1.8s', duration: '7.1s', size: 10, color: '#C4661F' },
      { left: '46%', delay: '.8s', duration: '5.8s', size: 14, color: '#E08A3C' },
      { left: '66%', delay: '2.6s', duration: '7.4s', size: 11, color: '#B85E1C' },
      { left: '85%', delay: '3.4s', duration: '6.6s', size: 12, color: '#D97B29' },
    ]
    // Cherry blossom from the CC0 SVGRepo "cherry-blossom" flower: five
    // notched petals plus the small centre detail.
    const SAKURA_VIEWBOX = '200 126 94 90'
    const SAKURA_PETALS = [
      { left: '6%', delay: '0s', duration: '6.8s', size: 12 },
      { left: '23%', delay: '1.4s', duration: '7.5s', size: 10 },
      { left: '43%', delay: '2.2s', duration: '6.4s', size: 13 },
      { left: '64%', delay: '.7s', duration: '7.9s', size: 11 },
      { left: '84%', delay: '3.0s', duration: '7.0s', size: 12 },
    ]
    // Several impact points across the liquid. Each point receives one drop per
    // rhythm cycle: its rings expand quickly, then the surface stays still until
    // the next drop. Phases are offset so drops land in a steady tick-tick-tick
    // rhythm instead of one continuous stream.
    const RAIN_RIPPLES = [
      { left: '24%', top: '46%', phase: 0 },
      { left: '50%', top: '54%', phase: 1.7 },
      { left: '76%', top: '48%', phase: 3.4 },
    ]
    const RAIN_RING_COUNT = 3
    const RAIN_RING_GAP = 0.22
    const RAIN_RHYTHM = 5.1
    const METEORS = [
      { top: '2%', delay: '0s', duration: '4.6s' },
      { top: '30%', delay: '1.8s', duration: '5.4s' },
      { top: '56%', delay: '3.4s', duration: '4.9s' },
    ]
    // Six-arm snowflake crystal with inner, middle and tip branches
    // (symmetric generated lines, 24x24 viewBox).
    const SNOW_PATH = 'M12 22.2L12 1.8 M3.2 17.1L20.8 6.9 M3.2 6.9L20.8 17.1 M15.6 12L16.5 10.8 M15.6 12L16.5 13.2 M18.2 12L19.7 10.1 M18.2 12L19.7 13.9 M20.6 12L21.8 10.4 M20.6 12L21.8 13.6 M13.8 15.1L15.3 15.3 M13.8 15.1L13.2 16.5 M15.1 17.4L17.5 17.7 M15.1 17.4L14.2 19.6 M16.3 19.4L18.3 19.7 M16.3 19.4L15.6 21.3 M10.2 15.1L10.8 16.5 M10.2 15.1L8.7 15.3 M8.9 17.4L9.8 19.6 M8.9 17.4L6.5 17.7 M7.7 19.4L8.4 21.3 M7.7 19.4L5.7 19.7 M8.4 12L7.5 13.2 M8.4 12L7.5 10.8 M5.8 12L4.3 13.9 M5.8 12L4.3 10.1 M3.4 12L2.2 13.6 M3.4 12L2.2 10.4 M10.2 8.9L8.7 8.7 M10.2 8.9L10.8 7.5 M8.9 6.6L6.5 6.3 M8.9 6.6L9.8 4.4 M7.7 4.6L5.7 4.3 M7.7 4.6L8.4 2.7 M13.8 8.9L13.2 7.5 M13.8 8.9L15.3 8.7 M15.1 6.6L14.2 4.4 M15.1 6.6L17.5 6.3 M16.3 4.6L15.6 2.7 M16.3 4.6L18.3 4.3'
    // Snowfall has two sway variants and three depth tiers: small far flakes
    // (slower, fainter), medium flakes, and large near flakes (faster, brighter).
    const SNOWFLAKES = [
      { left: '4%', delay: '0s', duration: '9.6s', size: 9, opacity: .72, color: '#b7d6ec', variant: 'a' },
      { left: '13%', delay: '2.2s', duration: '11.4s', size: 13, opacity: .95, color: '#eef8ff', variant: 'b' },
      { left: '27%', delay: '.8s', duration: '8.4s', size: 7, opacity: .68, color: '#a9cbe6', variant: 'a' },
      { left: '38%', delay: '3.5s', duration: '10.6s', size: 11, opacity: .9, color: '#f2faff', variant: 'b' },
      { left: '50%', delay: '1.4s', duration: '9s', size: 15, opacity: .97, color: '#e8f5ff', variant: 'a' },
      { left: '61%', delay: '4.2s', duration: '12.2s', size: 8, opacity: .74, color: '#b7d6ec', variant: 'b' },
      { left: '73%', delay: '.3s', duration: '8.8s', size: 12, opacity: .92, color: '#f2faff', variant: 'a' },
      { left: '84%', delay: '2.8s', duration: '10.8s', size: 10, opacity: .82, color: '#cfe4f4', variant: 'b' },
      { left: '93%', delay: '1.9s', duration: '9.4s', size: 6, opacity: .65, color: '#a9cbe6', variant: 'a' },
    ]
    const SNOW_DUST = [
      { left: '8%', delay: '.5s', duration: '6.4s', size: 3 },
      { left: '21%', delay: '2.6s', duration: '7.8s', size: 2 },
      { left: '33%', delay: '1.2s', duration: '6.9s', size: 2.5 },
      { left: '46%', delay: '3.8s', duration: '8.2s', size: 2 },
      { left: '58%', delay: '.9s', duration: '7.1s', size: 3 },
      { left: '71%', delay: '2.1s', duration: '6.6s', size: 2 },
      { left: '86%', delay: '3.3s', duration: '7.6s', size: 2.5 },
    ]

    const INK = '#14212b'

    const CSS = `
.bs-slot{width:100%;display:flex;justify-content:center;padding:0 10px 8px;box-sizing:border-box}
.bs-pill{position:relative;display:flex;align-items:center;gap:6px;width:100%;height:32px;box-sizing:border-box;padding:0 4px 0 12px;border-radius:999px;overflow:hidden;background:#e4e9ef;box-shadow:0 2px 10px rgba(20,33,43,.14),0 0 0 1px rgba(20,33,43,.10),inset 0 1px 0 rgba(255,255,255,.6);isolation:isolate}
.bs-liquid{position:absolute;left:0;top:0;bottom:0;z-index:0;overflow:hidden;border-radius:inherit;background:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,0));contain:paint;transition:width .65s cubic-bezier(.22,.61,.36,1)}
.bs-wave{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden}
.bs-wave::before,.bs-wave::after{content:"";position:absolute;left:0;top:0;bottom:0;width:200%;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='32' viewBox='0 0 96 32'%3E%3Cpath d='M0 19 C 16 8, 32 8, 48 19 C 64 30, 80 30, 96 19 V32 H0 Z' fill='%23ffffff' fill-opacity='0.5'/%3E%3C/svg%3E");background-repeat:repeat-x;background-size:64px 100%;opacity:.6;will-change:transform}
.bs-wave::before{animation:bs-wave-a 6s linear infinite}
.bs-wave::after{background-size:44px 100%;opacity:.35;animation:bs-wave-b 9s linear infinite}
.bs-bubble{position:absolute;bottom:4px;width:5px;height:5px;border-radius:50%;background:rgba(255,255,255,.55);pointer-events:none;will-change:transform,opacity;animation:bs-bubble 3.2s ease-in-out infinite}
.bs-fx{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden;border-radius:inherit;contain:paint}
.bs-art{position:absolute;inset:0;z-index:2;pointer-events:none;overflow:hidden;border-radius:inherit;background-repeat:no-repeat;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 7%,#000 93%,transparent 100%);mask-image:linear-gradient(90deg,transparent 0,#000 7%,#000 93%,transparent 100%)}
.bs-art-japan{background-size:auto 200%;background-position:left top;background-repeat:repeat-x;opacity:.8;filter:saturate(.85)}
.bs-art-korea{background-size:auto 118%;background-position:43% 50%;opacity:.85}
.bs-clouds{position:absolute;inset:0;z-index:2;pointer-events:none;overflow:hidden;border-radius:inherit;-webkit-mask-image:linear-gradient(90deg,#000 0,#000 68%,rgba(0,0,0,.35) 100%);mask-image:linear-gradient(90deg,#000 0,#000 68%,rgba(0,0,0,.35) 100%)}
.bs-clouds::before,.bs-clouds::after{content:"";position:absolute;top:0;left:0;height:100%;background-image:var(--bs-cloud);background-repeat:repeat;will-change:transform;backface-visibility:hidden}
.bs-clouds::before{width:calc(100% + 80px);background-size:80px 40px;opacity:.2;animation:bs-cloud-drift-a 26s linear infinite}
.bs-clouds::after{width:calc(100% + 120px);background-size:120px 60px;opacity:.11;animation:bs-cloud-drift-b 46s linear infinite}
.bs-maple{position:absolute;top:-16px;display:block;will-change:transform;backface-visibility:hidden;animation:bs-fall 6s linear infinite}
.bs-maple svg,.bs-sakura svg{display:block;width:100%;height:100%;overflow:visible}
.bs-sakura{position:absolute;top:-16px;display:block;will-change:transform;backface-visibility:hidden;animation:bs-fall 7s linear infinite}
.bs-meteor{position:absolute;width:34px;height:2px;border-radius:2px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.98));box-shadow:0 0 7px rgba(255,255,255,.8);opacity:0;will-change:transform,opacity;backface-visibility:hidden;transform-origin:right center;animation:bs-meteor-fall 5s linear infinite}
.bs-meteor::after{content:"";position:absolute;right:-1px;top:-1.5px;width:5px;height:5px;border-radius:50%;background:#fff;box-shadow:0 0 8px rgba(255,255,255,.95)}
.bs-ripple{position:absolute;width:10px;height:10px;border:1.5px solid rgba(255,255,255,.95);border-radius:50%;box-shadow:0 0 4px rgba(255,255,255,.4);transform:translate(-50%,-50%) scale(.2);opacity:0;will-change:transform,opacity;backface-visibility:hidden;animation:bs-ripple 4s linear infinite}
.bs-splash{position:absolute;left:50%;top:50%;width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.95);box-shadow:0 0 7px rgba(255,255,255,.85);transform:translate(-50%,-50%);opacity:0;will-change:transform,opacity;backface-visibility:hidden;animation:bs-splash 4s ease-out infinite}
.bs-rain{position:absolute;top:-12px;width:1.5px;height:10px;border-radius:1px;background:linear-gradient(180deg,rgba(255,255,255,0),rgba(255,255,255,.95));opacity:0;will-change:transform,opacity;backface-visibility:hidden;animation:bs-rain-drop 1.9s linear infinite}
.bs-snow{position:absolute;top:-20px;display:block;will-change:transform;backface-visibility:hidden;animation:bs-snow-fall-a 9.6s linear infinite}
.bs-snow-variant-b{animation-name:bs-snow-fall-b}
.bs-snow svg{display:block;width:100%;height:100%;overflow:visible}
.bs-snow path{fill:none;stroke:currentColor;stroke-width:1.3;stroke-linecap:round;stroke-linejoin:round}
.bs-snow circle{fill:currentColor}
.bs-snow-dust{position:absolute;top:-10px;border-radius:50%;background:rgba(255,255,255,.85);opacity:0;will-change:transform,opacity;backface-visibility:hidden;animation:bs-snow-dust-fall 7s linear infinite}
.bs-empty{position:absolute;top:0;bottom:0;right:0;z-index:1;border-radius:0 999px 999px 0;background:linear-gradient(180deg,#fafcfe 0%,#e8edf3 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.85);pointer-events:none;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 9px);mask-image:linear-gradient(90deg,transparent 0,#000 9px);transition:width .65s cubic-bezier(.22,.61,.36,1)}
.bs-meniscus{position:absolute;top:1px;bottom:1px;width:10px;z-index:2;border-radius:999px;pointer-events:none;background:radial-gradient(ellipse 62% 120% at 50% 50%,rgba(255,255,255,.5),rgba(255,255,255,0) 72%);filter:blur(.4px);transform:translateX(-50%);transition:left .65s cubic-bezier(.22,.61,.36,1),opacity .3s ease}
.bs-gloss{position:absolute;top:0;left:0;right:0;height:48%;z-index:1;pointer-events:none;border-radius:inherit;background:linear-gradient(180deg,rgba(255,255,255,.4) 0%,rgba(255,255,255,.12) 55%,rgba(255,255,255,0) 100%)}
.bs-rim{position:absolute;inset:0;z-index:1;pointer-events:none;border-radius:inherit;box-shadow:inset 0 0 0 1px rgba(20,33,43,.12),inset 0 1px 0 rgba(255,255,255,.6),inset 0 -1px 0 rgba(20,33,43,.12)}
.bs-warnmark{position:absolute;top:2px;bottom:2px;width:2.5px;z-index:2;border-radius:2px;pointer-events:none;background:linear-gradient(180deg,rgba(255,255,255,.95) 0%,var(--bs-mark,#7a5c00) 20%,var(--bs-mark,#7a5c00) 80%,rgba(255,255,255,.95) 100%);box-shadow:0 0 0 1px rgba(255,255,255,.45),0 0 5px rgba(20,33,43,.22),inset 0 0 1px rgba(255,255,255,.55);animation:bs-mark-glow 3.8s ease-in-out infinite;transition:left .65s cubic-bezier(.22,.61,.36,1)}
@keyframes bs-mark-glow{0%,100%{opacity:.9}50%{opacity:1}}
@keyframes bs-cloud-drift-a{from{transform:translate3d(0,0,0)}to{transform:translate3d(-80px,0,0)}}
@keyframes bs-cloud-drift-b{from{transform:translate3d(0,0,0)}to{transform:translate3d(-120px,0,0)}}
.bs-content{position:relative;z-index:3;display:flex;align-items:baseline;gap:6px;flex:1 1 auto;min-width:0;color:#0d1721;text-shadow:0 1px 0 rgba(255,255,255,.35)}
.bs-amount{min-width:0;font-size:12px;font-weight:700;line-height:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}
.bs-amount-pulse{animation:bs-pulse .6s ease}
.bs-warning{min-width:0;font-size:11px;line-height:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.85;font-variant-numeric:tabular-nums;margin-left:auto}
.bs-gear{position:relative;z-index:4;flex:none;display:grid;place-items:center;width:24px;height:24px;padding:0;border:0;border-radius:999px;background:rgba(20,33,43,.06);color:rgba(20,33,43,.7);cursor:pointer;box-shadow:inset 0 0 0 1px rgba(20,33,43,.06);transition:background .15s ease}
.bs-gear:hover{background:rgba(20,33,43,.12);color:#14212b}
.bs-gear:focus-visible{outline:2px solid rgba(20,33,43,.55);outline-offset:1px}
.bs-pill-neutral .bs-gear{background:var(--dsw-alias-button-floating-fill,rgba(0,0,0,.06));color:var(--dsw-alias-label-secondary);box-shadow:none}
.bs-pill-neutral .bs-gear:hover{color:var(--dsw-alias-label-primary)}
.bs-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0;padding:0;margin:-1px}
@keyframes bs-wave-a{from{transform:translate3d(0,0,0)}to{transform:translate3d(-64px,0,0)}}
@keyframes bs-wave-b{from{transform:translate3d(0,0,0)}to{transform:translate3d(44px,0,0)}}
@keyframes bs-bubble{0%{transform:translateY(0) scale(.7);opacity:0}25%{opacity:.6}70%{opacity:.3}100%{transform:translateY(-14px) scale(1);opacity:0}}
@keyframes bs-pulse{0%{transform:scale(1)}35%{transform:scale(1.08);color:#0d1822}100%{transform:scale(1)}}
@keyframes bs-fall{0%{transform:translate3d(0,-16px,0) rotate(0deg) rotateY(0deg)}22%{transform:translate3d(7px,2px,0) rotate(75deg) rotateY(65deg)}48%{transform:translate3d(-5px,13px,0) rotate(165deg) rotateY(20deg)}74%{transform:translate3d(8px,25px,0) rotate(255deg) rotateY(70deg)}100%{transform:translate3d(0,44px,0) rotate(360deg) rotateY(120deg)}}
@keyframes bs-meteor-fall{0%{transform:translate3d(-40px,-20px,0) rotate(32deg);opacity:0}6%{opacity:1}44%{opacity:.95}58%{opacity:0}100%{transform:translate3d(240px,132px,0) rotate(32deg);opacity:0}}
@keyframes bs-ripple{0%{transform:translate(-50%,-50%) scale(.15);opacity:0}3%{opacity:.95}32%{transform:translate(-50%,-50%) scale(2);opacity:.12}38%{opacity:0}100%{transform:translate(-50%,-50%) scale(2);opacity:0}}
@keyframes bs-splash{0%{transform:translate(-50%,-50%) scale(.3);opacity:0}2%{opacity:1}13%{transform:translate(-50%,-50%) scale(1.7);opacity:0}100%{opacity:0}}
@keyframes bs-rain-drop{0%{transform:translateY(-4px);opacity:0}2%{opacity:.95}11%{transform:translateY(16px);opacity:.2}16%{opacity:0}100%{opacity:0}}
@keyframes bs-snow-fall-a{0%{transform:translate3d(0,-20px,0) rotate(-8deg)}18%{transform:translate3d(7px,4px,0) rotate(14deg)}36%{transform:translate3d(-4px,16px,0) rotate(-12deg)}54%{transform:translate3d(8px,28px,0) rotate(16deg)}72%{transform:translate3d(-5px,40px,0) rotate(-8deg)}100%{transform:translate3d(1px,56px,0) rotate(2deg)}}
@keyframes bs-snow-fall-b{0%{transform:translate3d(0,-20px,0) rotate(7deg)}18%{transform:translate3d(-7px,4px,0) rotate(-13deg)}36%{transform:translate3d(5px,16px,0) rotate(11deg)}54%{transform:translate3d(-8px,28px,0) rotate(-15deg)}72%{transform:translate3d(4px,40px,0) rotate(7deg)}100%{transform:translate3d(-1px,56px,0) rotate(-2deg)}}
@keyframes bs-snow-dust-fall{0%{transform:translate3d(0,-8px,0);opacity:0}12%{opacity:.85}88%{opacity:.45}100%{transform:translate3d(-5px,52px,0);opacity:0}}
@media (prefers-reduced-motion:reduce){.bs-wave::before,.bs-wave::after,.bs-bubble,.bs-amount-pulse,.bs-warnmark,.bs-maple,.bs-sakura,.bs-meteor,.bs-ripple,.bs-rain,.bs-splash,.bs-snow,.bs-snow-dust,.bs-clouds::before,.bs-clouds::after{animation:none}.bs-liquid,.bs-empty,.bs-meniscus,.bs-warnmark{transition:none}}
.bs-pop{position:fixed;z-index:1000;width:252px;max-height:calc(100vh - 16px);overflow-y:auto;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:12px;border:1px solid var(--dsw-alias-border-l1,transparent);border-radius:var(--dsw-radius-xl,12px);background:var(--dsw-specific-input-major,#fff);box-shadow:var(--dsw-shadow-lv2,0 4px 16px rgba(0,0,0,.18));font-size:12px;line-height:18px;color:var(--dsw-alias-label-primary,#222)}
.bs-pop-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.bs-pop-title{font-size:13px;font-weight:600}
.bs-pop-close{display:grid;place-items:center;width:24px;height:24px;padding:0;border:0;border-radius:var(--dsw-radius-sm,6px);background:transparent;color:var(--dsw-alias-label-secondary,#666);cursor:pointer}
.bs-pop-close:hover{background:var(--dsw-alias-button-floating-fill,var(--dsw-alias-card-fill-hover,rgba(0,0,0,.06)));color:var(--dsw-alias-label-primary,#222)}
.bs-pop-close:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#247bbf));outline-offset:2px}
.bs-row{display:flex;flex-direction:column;gap:4px}
.bs-row-label{font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary,#666)}
.bs-input{box-sizing:border-box;height:28px;padding:3px 8px;border:.5px solid var(--dsw-alias-border-l3,var(--dsw-alias-border-l1,#ccc));border-radius:var(--dsw-radius-sm,6px);background:var(--dsw-alias-card-tile-fill,transparent);color:var(--dsw-alias-label-primary,#222);font:inherit}
.bs-input:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#247bbf));outline-offset:1px}
.bs-select{box-sizing:border-box;height:28px;padding:2px 6px;border:.5px solid var(--dsw-alias-border-l3,var(--dsw-alias-border-l1,#ccc));border-radius:var(--dsw-radius-sm,6px);background:var(--dsw-alias-card-tile-fill,transparent);color:var(--dsw-alias-label-primary,#222);font:inherit;cursor:pointer}
.bs-select:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#247bbf));outline-offset:1px}
.bs-colors{display:flex;flex-direction:column;gap:8px}
.bs-swatches{display:flex;flex-wrap:wrap;gap:5px}
.bs-swatch{width:18px;height:18px;padding:0;border-radius:6px;border:1px solid rgba(20,33,43,.18);cursor:pointer;transition:transform .12s ease,box-shadow .12s ease}
.bs-swatch:hover{transform:scale(1.1)}
.bs-swatch:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#247bbf));outline-offset:1px}
.bs-swatch[aria-pressed="true"]{box-shadow:0 0 0 2px var(--dsw-specific-input-major,#fff),0 0 0 3.5px var(--dsw-alias-label-primary,#222)}
.bs-error{font-size:11px;line-height:15px;color:var(--dsw-alias-state-error-primary,#d33)}
`

    function clamp(value, lo, hi) {
      return Math.min(Math.max(value, lo), hi)
    }

    /**
     * Format a decimal balance string the way the account settings page does:
     * two decimals rounded down, grouped digits, `<symbol>0.01` for sub-cent
     * amounts. Fraction digits are truncated from the string, so no
     * floating-point rounding can move the displayed cent.
     */
    function formatMoney(amount, symbol) {
      const text = String(amount ?? '').trim()
      if (!text || !/^-?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(text)) return `${symbol}--`
      let body = text
      let negative = false
      if (body.startsWith('-')) { negative = true; body = body.slice(1) }
      if (/[eE]/.test(body)) {
        const value = Number(text)
        if (!Number.isFinite(value)) return `${symbol}--`
        if (value === 0) return `${symbol}0.00`
        if (!negative && value < 0.01) return `<${symbol}0.01`
        body = Math.abs(value).toFixed(2)
        negative = value < 0
      }
      const dot = body.indexOf('.')
      let intPart = dot >= 0 ? body.slice(0, dot) : body
      let fracRaw = dot >= 0 ? body.slice(dot + 1) : ''
      intPart = (intPart || '0').replace(/^0+(?=\d)/, '')
      fracRaw = fracRaw.replace(/\D+$/, '')
      const fracPart = (fracRaw + '00').slice(0, 2)
      const raw = Number(`${intPart}.${fracRaw || '0'}`)
      if (!negative) {
        if (raw === 0) return `${symbol}0.00`
        if (raw < 0.01) return `<${symbol}0.01`
      }
      const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
      return negative ? `-${symbol}${grouped}.${fracPart}` : `${symbol}${grouped}.${fracPart}`
    }

    function toAmount(amount) {
      const value = Number(amount)
      return Number.isFinite(value) ? value : 0
    }

    function validColor(value) {
      if (typeof value !== 'string' || !value) return false
      try {
        return typeof CSS !== 'undefined' && CSS.supports('color', value)
      } catch {
        return /^#[0-9a-f]{3,8}$/i.test(value) || /^(rgb|hsl|oklch|color)\(/.test(value)
      }
    }

    /** Relative luminance of a hex colour (0 dark … 1 light); non-hex returns 1. */
    function hexLuminance(value) {
      const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value || '')
      if (!match) return 1
      let hex = match[1]
      if (hex.length === 3) hex = hex.split('').map(part => part + part).join('')
      const channels = [0, 2, 4].map(index => {
        const channel = parseInt(hex.slice(index, index + 2), 16) / 255
        return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
      })
      return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
    }

    /** Text/icon ink that stays readable on a given state colour. */
    function inkFor(value) {
      return hexLuminance(value) > 0.42
        ? { ink: '#0d1721', soft: 'rgba(20,33,43,.75)', shadow: '0 1px 0 rgba(255,255,255,.35)' }
        : { ink: '#f7fbff', soft: 'rgba(255,255,255,.85)', shadow: '0 1px 2px rgba(0,0,0,.4)' }
    }

    function SlidersIcon() {
      return h('svg', {
        width: 13, height: 13, viewBox: '0 0 14 14', fill: 'none',
        'aria-hidden': true, style: { display: 'block' },
      },
      h('path', {
        d: 'M2 4.2h10M2 9.8h10M5.6 2.5v3.4M8.4 8.1v3.4',
        stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round',
      }),
      h('circle', { cx: 5.6, cy: 4.2, r: 1.7, fill: 'currentColor' }),
      h('circle', { cx: 8.4, cy: 9.8, r: 1.7, fill: 'currentColor' }))
    }

    function CloseIcon() {
      return h('svg', {
        width: 12, height: 12, viewBox: '0 0 12 12', fill: 'none',
        'aria-hidden': true, style: { display: 'block' },
      },
      h('path', {
        d: 'M2.5 2.5l7 7M9.5 2.5l-7 7',
        stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round',
      }))
    }

    /** Number input that keeps a local draft while editing and commits on blur/Enter. */
    function NumberField({ label, value, onCommit }) {
      const [draft, setDraft] = useState(value == null ? '' : String(value))
      const [editing, setEditing] = useState(false)
      useEffect(() => {
        if (!editing) setDraft(value == null ? '' : String(value))
      }, [value, editing])
      const commit = () => {
        setEditing(false)
        const text = draft.trim()
        if (text === '') {
          setDraft(value == null ? '' : String(value))
          return
        }
        const n = Number(text)
        if (!Number.isFinite(n)) {
          setDraft(value == null ? '' : String(value))
          return
        }
        onCommit(n)
      }
      return h('label', { className: 'bs-row' },
        h('span', { className: 'bs-row-label' }, label),
        h('input', {
          className: 'bs-input', type: 'number', step: 'any', inputMode: 'decimal', min: 0,
          value: draft,
          onFocus: () => setEditing(true),
          onChange: (event) => { setEditing(true); setDraft(event.target.value) },
          onBlur: commit,
          onKeyDown: (event) => {
            if (event.key === 'Enter' && !event.isComposing) { event.preventDefault(); commit() }
          },
        }))
    }

    /** Fixed popover with the small settings; portaled to document.body. */
    function SettingsPanel({ form, config, t, anchorRect, anchorEl, onClose }) {
      const panelRef = useRef(null)
      const [error, setError] = useState('')
      const [draftEffect, setDraftEffect] = useState(EFFECTS.includes(config.effect) ? config.effect : 'wave')
      const [draftHigh, setDraftHigh] = useState(validColor(config.fillHigh) ? config.fillHigh : FALLBACK.fillHigh)
      const [draftLow, setDraftLow] = useState(validColor(config.fillLow) ? config.fillLow : FALLBACK.fillLow)
      const [pos, setPos] = useState(() => {
        const rect = anchorRect()
        return { left: clamp(rect.right - 252, 8, Math.max(8, window.innerWidth - 260)), top: clamp(rect.bottom + 8, 8, Math.max(8, window.innerHeight - 340)) }
      })

      // Keep the popover anchored to the gear and inside the viewport.
      useLayoutEffect(() => {
        const update = () => {
          const rect = anchorRect()
          const panel = panelRef.current
          const width = panel ? panel.offsetWidth : 252
          const height = panel ? panel.offsetHeight : 320
          let left = clamp(rect.right - width, 8, Math.max(8, window.innerWidth - width - 8))
          let top = rect.top - height - 8
          if (top < 8) top = rect.bottom + 8
          if (top + height > window.innerHeight - 8) top = Math.max(8, window.innerHeight - height - 8)
          setPos({ left, top })
        }
        update()
        window.addEventListener('resize', update)
        window.addEventListener('scroll', update, true)
        let observer
        if (typeof ResizeObserver !== 'undefined' && panelRef.current) {
          observer = new ResizeObserver(update)
          observer.observe(panelRef.current)
        }
        return () => {
          window.removeEventListener('resize', update)
          window.removeEventListener('scroll', update, true)
          if (observer) observer.disconnect()
        }
      }, [])

      // Focus the first input on open; restore focus to the gear on close.
      useLayoutEffect(() => {
        panelRef.current?.querySelector('input[type="number"]')?.focus()
        return () => {
          if (typeof anchorEl?.focus === 'function' && document.activeElement !== anchorEl) anchorEl.focus()
        }
      }, [])

      // Escape / outside click close the panel; a pending number edit is
      // flushed first so the typed value is committed instead of lost.
      useEffect(() => {
        const flushInput = () => {
          const active = document.activeElement
          if (active instanceof HTMLInputElement && panelRef.current?.contains(active)) active.blur()
        }
        const onKeyDown = (event) => {
          if (event.key === 'Escape') { flushInput(); onClose() }
        }
        const onPointerDown = (event) => {
          const target = event.target
          if (panelRef.current && panelRef.current.contains(target)) return
          if (anchorEl && anchorEl.contains(target)) return
          flushInput()
          onClose()
        }
        document.addEventListener('keydown', onKeyDown)
        document.addEventListener('pointerdown', onPointerDown)
        return () => {
          document.removeEventListener('keydown', onKeyDown)
          document.removeEventListener('pointerdown', onPointerDown)
        }
      }, [onClose, anchorEl])

      const reportSaveFailure = () => setError(t('settings.saveFailed'))

      const saveWarningLine = (value) => {
        setError('')
        if (!Number.isFinite(value) || value <= 0) {
          setError(t('settings.warningInvalid'))
          return
        }
        form.set('warningLine', value)
          .then((ok) => { if (!ok) reportSaveFailure() })
          .catch(reportSaveFailure)
      }

      const saveFullAmount = (value) => {
        setError('')
        if (!Number.isFinite(value) || value <= 0) {
          setError(t('settings.amountInvalid'))
          return
        }
        form.set('balance', value)
          .then((ok) => { if (!ok) reportSaveFailure() })
          .catch(reportSaveFailure)
      }

      const saveEffect = (value) => {
        if (!EFFECTS.includes(value)) return
        setError('')
        form.set('effect', value)
          .then((ok) => { if (!ok) reportSaveFailure() })
          .catch(reportSaveFailure)
      }

      const saveColor = (field, color, setDraft) => {
        setDraft(color)
        setError('')
        form.set(field, color)
          .then((ok) => { if (!ok) reportSaveFailure() })
          .catch(reportSaveFailure)
      }

      /** Human readable palette name of a stored colour value. */
      const colorName = (value) => {
        const entry = COLOR_PALETTE.find(item => item.value.toUpperCase() === String(value || '').toUpperCase())
        return entry ? t(entry.key) : t('settings.customColor')
      }

      return ReactDOM.createPortal(
        h('div', {
          ref: panelRef, className: 'bs-pop', role: 'dialog',
          'aria-label': t('settings.title'), style: pos,
        },
        h('div', { className: 'bs-pop-head' },
          h('span', { className: 'bs-pop-title' }, t('settings.title')),
          h('button', {
            type: 'button', className: 'bs-pop-close',
            'aria-label': t('settings.close'), title: t('settings.close'),
            onClick: onClose,
          }, h(CloseIcon))),
        h(NumberField, {
          label: t('settings.warning'), value: config.warningLine,
          onCommit: saveWarningLine,
        }),
        h(NumberField, {
          label: t('settings.fullAmount'), value: Number(config.balance) > 0 ? Number(config.balance) : 50,
          onCommit: saveFullAmount,
        }),
        h('label', { className: 'bs-row' },
          h('span', { className: 'bs-row-label' }, t('settings.effect')),
          h('select', {
            className: 'bs-select',
            value: draftEffect,
            onChange: (event) => { setDraftEffect(event.target.value); saveEffect(event.target.value) },
          }, EFFECT_GROUPS.map(group => h('optgroup', {
            key: group.key,
            label: t(`settings.group.${group.key}`),
          }, group.effects.map(id => h('option', { key: id, value: id }, t(`effect.${id}`))))))),
        h('div', { className: 'bs-colors' },
          h('div', { className: 'bs-row' },
            h('span', { className: 'bs-row-label' }, `${t('settings.colorHigh')} · ${colorName(draftHigh)}`),
            h('div', { className: 'bs-swatches' },
              COLOR_PALETTE.map(item => h('button', {
                key: item.value, type: 'button', className: 'bs-swatch',
                style: { background: item.value }, title: t(item.key), 'aria-label': t(item.key),
                'aria-pressed': draftHigh.toUpperCase() === item.value.toUpperCase() ? 'true' : 'false',
                onClick: () => saveColor('fillHigh', item.value, setDraftHigh),
              })))),
          h('div', { className: 'bs-row' },
            h('span', { className: 'bs-row-label' }, `${t('settings.colorLow')} · ${colorName(draftLow)}`),
            h('div', { className: 'bs-swatches' },
              COLOR_PALETTE.map(item => h('button', {
                key: item.value, type: 'button', className: 'bs-swatch',
                style: { background: item.value }, title: t(item.key), 'aria-label': t(item.key),
                'aria-pressed': draftLow.toUpperCase() === item.value.toUpperCase() ? 'true' : 'false',
                onClick: () => saveColor('fillLow', item.value, setDraftLow),
              }))))),
        error ? h('span', { className: 'bs-error', role: 'alert' }, error) : null),
        document.body)
    }

    /** The water-wave balance capsule plus its settings gear. */
    function BalanceBar({ wide, t, form, account, theme }) {
      const formSubscribe = useMemo(() => (listener) => form.subscribe(listener), [form])
      const formSnapshotOf = useMemo(() => () => form.getSnapshot(), [form])
      const formSnapshot = useSyncExternalStore(formSubscribe, formSnapshotOf)
      const accountSubscribe = useMemo(() => (listener) => account.subscribe(listener), [account])
      const accountSnapshotOf = useMemo(() => () => account.getSnapshot(), [account])
      const accountSnapshot = useSyncExternalStore(accountSubscribe, accountSnapshotOf)
      const themeSubscribe = useMemo(() => (listener) => theme.subscribe(listener), [theme])
      const themeSnapshotOf = useMemo(() => () => theme.getSnapshot(), [theme])
      const themeSnapshot = useSyncExternalStore(themeSubscribe, themeSnapshotOf)
      const [open, setOpen] = useState(false)
      const gearRef = useRef(null)
      // A collapsed rail removes the pill; never let the panel reappear alone.
      useEffect(() => {
        if (!wide) setOpen(false)
      }, [wide])
      // Pulse the amount whenever a poll reports a lower balance (consumption).
      const lastBalance = useRef(undefined)
      const [pulseKey, setPulseKey] = useState(0)
      useEffect(() => {
        const wallet = accountSnapshot.wallet
        const current = wallet ? wallet.balance : undefined
        const previous = lastBalance.current
        lastBalance.current = current
        if (previous !== undefined && current !== undefined && Number(current) < Number(previous)) {
          setPulseKey(key => key + 1)
        }
      }, [accountSnapshot.wallet])

      if (!wide) return null

      const value = formSnapshot.value
      const ready = formSnapshot.status === 'ready' && value !== null && typeof value === 'object'
      const config = { ...FALLBACK, ...(ready ? value : {}) }
      const wallet = accountSnapshot.wallet
      const balanceText = wallet ? wallet.balance : undefined
      const currency = wallet?.currency === 'USD' ? '$' : '¥'
      const balance = toAmount(balanceText)
      const warning = Number(config.warningLine)
      const warningLine = Number.isFinite(warning) && warning > 0 ? warning : FALLBACK.warningLine
      const low = balance < warningLine
      const fullAmount = Number(config.balance) > 0 ? Number(config.balance) : 50
      const ratio = clamp(balance / fullAmount, 0, 1)
      const warnRatio = clamp(warningLine / fullAmount, 0, 1)
      const fillLow = validColor(config.fillLow) ? config.fillLow : FALLBACK.fillLow
      const fillHigh = validColor(config.fillHigh) ? config.fillHigh : FALLBACK.fillHigh
      const fill = low ? fillLow : fillHigh
      const ink = inkFor(fill)
      const hasBalance = typeof balanceText === 'string' && balanceText.length > 0
      const gearStyle = hasBalance ? { color: ink.soft } : undefined
      const balanceLabel = `${t('widget.balance')} ${formatMoney(hasBalance ? balanceText : '', currency)}`
      const warningLabel = `${t('widget.warning')} ${formatMoney(warningLine, currency)}`

      const dark = themeSnapshot.dark
      const pillStyle = hasBalance
        ? {
          background: dark
            ? `linear-gradient(135deg, color-mix(in srgb, ${fill} 84%, #ffffff) 0%, color-mix(in srgb, ${fill} 96%, #1b1d20) 46%, color-mix(in srgb, ${fill} 84%, #121417) 100%)`
            : `linear-gradient(135deg, color-mix(in srgb, ${fill} 74%, #ffffff) 0%, ${fill} 48%, color-mix(in srgb, ${fill} 86%, #22303c) 100%)`,
          boxShadow: dark
            ? '0 2px 14px rgba(0,0,0,.42), 0 0 0 1px rgba(255,255,255,.14), inset 0 1px 0 rgba(255,255,255,.35)'
            : '0 2px 10px rgba(20,33,43,.16), 0 0 0 1px rgba(20,33,43,.12), inset 0 1px 0 rgba(255,255,255,.45)',
          '--bs-mark': `color-mix(in srgb, ${fill} 50%, #202a34)`,
        }
        : { background: 'color-mix(in srgb, var(--dsw-alias-label-primary) 9%, var(--dsw-specific-input-major, #ffffff))' }
      const emptyStyle = {
        background: dark
          ? 'linear-gradient(180deg, rgba(255,255,255,.76) 0%, rgba(255,255,255,.54) 100%)'
          : 'linear-gradient(180deg, #fafcfe 0%, #e8edf3 100%)',
      }
      const contentStyle = hasBalance
        ? { color: ink.ink, textShadow: ink.shadow }
        : { color: 'var(--dsw-alias-label-primary)' }
      const effect = EFFECTS.includes(config.effect) ? config.effect : 'wave'
      const showBubbles = hasBalance && ratio > 0.12
      const liquidPercent = (ratio * 100).toFixed(2)
      const emptyPercent = ((1 - ratio) * 100).toFixed(2)
      const showLevel = hasBalance && ratio < 0.995

      return h('div', { className: 'bs-slot' },
        h('style', null, CSS),
        h('div', {
          className: `bs-pill${hasBalance ? '' : ' bs-pill-neutral'}`,
          style: pillStyle,
        },
        hasBalance && h('span', { className: 'bs-liquid', style: { width: `${liquidPercent}%` } },
          effect === 'wave' && h('span', { className: 'bs-wave', 'aria-hidden': true }),
          effect === 'rain' && h('span', { className: 'bs-fx', 'aria-hidden': true },
            RAIN_RIPPLES.map((drop, index) => h('span', {
              key: `drop-${index}`, className: 'bs-rain',
              style: { left: drop.left, animationDelay: `${drop.phase.toFixed(2)}s`, animationDuration: `${RAIN_RHYTHM}s` },
            })),
            RAIN_RIPPLES.map((ripple, pointIndex) => h('span', { key: `point-${pointIndex}` },
              Array.from({ length: RAIN_RING_COUNT }, (_, ring) => {
                const delay = ripple.phase + ring * RAIN_RING_GAP
                return h('span', {
                  key: `ring-${ring}`,
                  className: 'bs-ripple',
                  style: {
                    left: ripple.left,
                    top: ripple.top,
                    animationDelay: `${delay.toFixed(2)}s`,
                    animationDuration: `${RAIN_RHYTHM}s`,
                  },
                })
              }),
              h('span', {
                key: 'splash',
                className: 'bs-splash',
                style: {
                  left: ripple.left,
                  top: ripple.top,
                  animationDelay: `${ripple.phase.toFixed(2)}s`,
                  animationDuration: `${RAIN_RHYTHM}s`,
                },
              })))),
          effect === 'wave' && showBubbles && h('span', { className: 'bs-bubble', style: { left: '22%', animationDelay: '0s' } }),
          effect === 'wave' && showBubbles && h('span', { className: 'bs-bubble', style: { left: '51%', animationDelay: '1.1s', width: '4px', height: '4px' } }),
          effect === 'wave' && showBubbles && h('span', { className: 'bs-bubble', style: { left: '75%', animationDelay: '2.2s' } })),
        showLevel && h('span', { className: 'bs-empty', 'aria-hidden': true, style: { ...emptyStyle, width: `${emptyPercent}%` } }),
        showLevel && h('span', { className: 'bs-meniscus', 'aria-hidden': true, style: { left: `${liquidPercent}%` } }),
        hasBalance && effect === 'maple' && h('span', { className: 'bs-fx', 'aria-hidden': true },
          MAPLE_LEAVES.map((leaf, index) => h('span', {
            key: index, className: 'bs-maple',
            style: { left: leaf.left, color: leaf.color, width: leaf.size, height: leaf.size, animationDelay: leaf.delay, animationDuration: leaf.duration },
          }, h('svg', { viewBox: '0 0 512 512', 'aria-hidden': true },
            h('path', { d: MAPLE_PATH, fill: 'currentColor' }))))),
        hasBalance && effect === 'sakura' && h('span', { className: 'bs-fx', 'aria-hidden': true },
          SAKURA_PETALS.map((petal, index) => h('span', {
            key: index, className: 'bs-sakura',
            style: { left: petal.left, width: petal.size, height: petal.size, animationDelay: petal.delay, animationDuration: petal.duration },
          }, h('svg', { viewBox: SAKURA_VIEWBOX, 'aria-hidden': true },
            h('path', { d: SAKURA_PETALS_PATH, fill: '#f7aec4' }),
            h('path', { d: SAKURA_CENTER_PATH, fill: '#fbd3de' }))))),
        hasBalance && effect === 'meteor' && h('span', { className: 'bs-fx', 'aria-hidden': true },
          METEORS.map((meteor, index) => h('span', {
            key: index, className: 'bs-meteor',
            style: { top: meteor.top, animationDelay: meteor.delay, animationDuration: meteor.duration },
          }))),
        hasBalance && effect === 'snow' && h('span', { className: 'bs-fx', 'aria-hidden': true },
          SNOWFLAKES.map((flake, index) => h('span', {
            key: index,
            className: `bs-snow${flake.variant === 'b' ? ' bs-snow-variant-b' : ''}`,
            style: {
              left: flake.left, color: flake.color, width: flake.size, height: flake.size,
              opacity: flake.opacity, animationDelay: flake.delay, animationDuration: flake.duration,
            },
          }, h('svg', { viewBox: '0 0 24 24', 'aria-hidden': true },
            h('path', { d: SNOW_PATH }),
            h('circle', { cx: 12, cy: 12, r: 1.1 })))),
          SNOW_DUST.map((dot, index) => h('span', {
            key: `dust-${index}`, className: 'bs-snow-dust',
            style: {
              left: dot.left, width: dot.size, height: dot.size,
              animationDelay: dot.delay, animationDuration: dot.duration,
            },
          }))),
        hasBalance && h('span', { className: 'bs-gloss', 'aria-hidden': true }),
        hasBalance && effect === 'japan' && h('span', {
          className: 'bs-art bs-art-japan', 'aria-hidden': true,
          style: { backgroundImage: `url("${ART_JAPAN_WAVE}")` },
        }),
        hasBalance && effect === 'korea' && h('span', {
          className: 'bs-art bs-art-korea', 'aria-hidden': true,
          style: { backgroundImage: `url("${ART_KOREA_TAEGEUK}")` },
        }),
        hasBalance && effect === 'clouds' && h('span', {
          className: 'bs-clouds', 'aria-hidden': true,
          style: { '--bs-cloud': cloudTile(ink.ink) },
        }),
        hasBalance && h('span', { className: 'bs-rim', 'aria-hidden': true }),
        hasBalance && warnRatio > 0.02 && warnRatio < 0.98 && h('span', {
          className: 'bs-warnmark', 'aria-hidden': true,
          title: warningLabel,
          style: { left: `calc(${(warnRatio * 100).toFixed(2)}% - 1.25px)` },
        }),
        h('span', { className: 'bs-content', style: contentStyle },
          h('span', {
            key: pulseKey,
            className: `bs-amount${pulseKey > 0 ? ' bs-amount-pulse' : ''}`,
            title: balanceLabel,
          }, balanceLabel),
          h('span', { className: 'bs-warning', title: warningLabel }, warningLabel)),
        h('span', { className: 'bs-sr' }, hasBalance ? (low ? t('a11y.low') : t('a11y.high')) : t('a11y.unavailable')),
        h('button', {
          ref: gearRef, type: 'button', className: 'bs-gear',
          style: gearStyle,
          'aria-label': t('settings.title'), title: t('settings.title'),
          'aria-haspopup': 'dialog', 'aria-expanded': open,
          onClick: () => setOpen(previous => !previous),
        }, h(SlidersIcon))),
        open && gearRef.current
          ? h(SettingsPanel, {
            form, config, t,
            anchorRect: () => gearRef.current.getBoundingClientRect(),
            anchorEl: gearRef.current,
            onClose: () => setOpen(false),
          })
          : null)
    }

    return {
      inject: ['slots', 'locale', 'configForms', 'remote', 'remote.account', 'accountUi', 'remoteAccess', 'theme'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, {
          zh: {
            'widget.balance': '余额',
            'widget.warning': '预警线',
            'a11y.low': '余额低于预警线',
            'a11y.high': '余额高于预警线',
            'a11y.unavailable': '余额暂不可用',
            'settings.title': '余额状态设置',
            'settings.close': '关闭',
            'settings.warning': '预警线',
            'settings.warningInvalid': '预警线必须大于 0。',
            'settings.fullAmount': '满格金额',
            'settings.amountInvalid': '满格金额必须大于 0。',
            'settings.effect': '动态效果',
            'settings.group.nature': '自然效果',
            'settings.group.country': '国家主题',
            'settings.colorHigh': '高于预警线颜色',
            'settings.colorLow': '低于预警线颜色',
            'settings.customColor': '自定义',
            'color.brightYellow': '高亮黄',
            'color.gold': '金黄',
            'color.orange': '橙色',
            'color.coral': '珊瑚粉',
            'color.red': '正红',
            'color.burgundy': '酒红',
            'color.purple': '紫色',
            'color.silver': '银灰',
            'color.lime': '草绿',
            'color.emerald': '翠绿',
            'color.teal': '青碧',
            'color.azure': '亮蓝',
            'color.skyBlue': '天蓝',
            'color.sapphire': '宝蓝',
            'color.navy': '藏青',
            'color.mistyBlue': '雾蓝',
            'color.paleYellow': '鹅黄',
            'color.honey': '蜜黄',
            'color.warmYellow': '暖黄',
            'color.peach': '桃白',
            'color.lightPink': '淡粉',
            'color.hotPink': '亮粉',
            'color.rose': '玫红',
            'color.lightSalmon': '浅橙',
            'color.brownRed': '棕红',
            'color.sienna': '赭石',
            'color.forestGreen': '深绿',
            'color.periwinkle': '淡蓝紫',
            'color.paleViolet': '薄紫',
            'color.violet': '亮紫',
            'color.indigo': '靛紫',
            'color.dodgerBlue': '道奇蓝',
            'color.turquoise': '碧蓝',
            'color.snowWhite': '雪白',
            'color.midGray': '中灰',
            'color.darkSlate': '墨绿灰',
            'effect.wave': '水波',
            'effect.maple': '枫叶飘落',
            'effect.rain': '雨滴波纹',
            'effect.sakura': '樱花飘落',
            'effect.meteor': '流星',
            'effect.snow': '雪花',
            'effect.clouds': '云纹底纹',
            'effect.korea': '韩国 · 太极虎',
            'effect.japan': '日本 · 浮世绘',
            'settings.saveFailed': '保存失败，请重试。',
          },
          en: {
            'widget.balance': 'Balance',
            'widget.warning': 'Warning line',
            'a11y.low': 'Balance is below the warning line',
            'a11y.high': 'Balance is above the warning line',
            'a11y.unavailable': 'Balance is unavailable',
            'settings.title': 'Balance status settings',
            'settings.close': 'Close',
            'settings.warning': 'Warning line',
            'settings.warningInvalid': 'The warning line must be greater than 0.',
            'settings.fullAmount': 'Full amount',
            'settings.amountInvalid': 'The full amount must be greater than 0.',
            'settings.effect': 'Ambient effect',
            'settings.group.nature': 'Natural effects',
            'settings.group.country': 'Country themes',
            'settings.colorHigh': 'Colour above the warning line',
            'settings.colorLow': 'Colour below the warning line',
            'settings.customColor': 'Custom',
            'color.brightYellow': 'Bright yellow',
            'color.gold': 'Gold',
            'color.orange': 'Orange',
            'color.coral': 'Coral',
            'color.red': 'Red',
            'color.burgundy': 'Burgundy',
            'color.purple': 'Purple',
            'color.silver': 'Silver',
            'color.lime': 'Lime green',
            'color.emerald': 'Emerald',
            'color.teal': 'Teal',
            'color.azure': 'Azure',
            'color.skyBlue': 'Sky blue',
            'color.sapphire': 'Sapphire',
            'color.navy': 'Navy',
            'color.mistyBlue': 'Misty blue',
            'color.paleYellow': 'Pale yellow',
            'color.honey': 'Honey',
            'color.warmYellow': 'Warm yellow',
            'color.peach': 'Peach',
            'color.lightPink': 'Light pink',
            'color.hotPink': 'Hot pink',
            'color.rose': 'Rose red',
            'color.lightSalmon': 'Light salmon',
            'color.brownRed': 'Brown red',
            'color.sienna': 'Sienna',
            'color.forestGreen': 'Forest green',
            'color.periwinkle': 'Periwinkle',
            'color.paleViolet': 'Pale violet',
            'color.violet': 'Violet',
            'color.indigo': 'Indigo',
            'color.dodgerBlue': 'Dodger blue',
            'color.turquoise': 'Turquoise',
            'color.snowWhite': 'Snow white',
            'color.midGray': 'Mid gray',
            'color.darkSlate': 'Dark slate',
            'effect.wave': 'Waves',
            'effect.maple': 'Maple leaves',
            'effect.rain': 'Raindrops',
            'effect.sakura': 'Cherry blossoms',
            'effect.meteor': 'Meteors',
            'effect.snow': 'Snowflakes',
            'effect.clouds': 'Cloud pattern',
            'effect.korea': 'South Korea · Taeguk tiger',
            'effect.japan': 'Japan · Ukiyo-e print',
            'settings.saveFailed': 'Saving failed. Please try again.',
          },
        }), 'balance-status: dictionaries')

        // Shared recharge-balance snapshot: read through the account Remote
        // (the same 充值余额 the account settings page shows), refreshed on the
        // account stream's change/refresh events and periodically. A transient
        // read failure keeps the last known amount instead of blanking it.
        const listeners = new Set()
        let snapshot = { status: 'loading', wallet: undefined }
        let running = false
        let pending = false
        const publish = (next) => {
          snapshot = next
          for (const listener of listeners) listener()
        }
        const signedIn = () => ctx.accountUi.getSnapshot().view?.status === 'credential-stored'
        const load = async () => {
          if (running) { pending = true; return }
          running = true
          try {
            const result = await ctx.remote.account.getBalance(
              ctx.accountUi.clientMetadata(ctx.locale.getSnapshot().active))
            const balance = result?.ok === true ? result.value : undefined
            if (balance?.status === 'ready') {
              const wallets = Array.isArray(balance.value) ? balance.value : []
              const wallet = wallets.find(candidate => candidate.currency === 'CNY') ?? wallets[0]
              publish({ status: wallet ? 'ready' : 'failed', wallet })
            } else {
              publish({
                status: 'failed',
                wallet: snapshot.wallet,
              })
            }
          } catch {
            publish({ status: 'failed', wallet: snapshot.wallet })
          } finally {
            running = false
            if (pending) {
              pending = false
              void load()
            }
          }
        }
        const account = {
          getSnapshot: () => snapshot,
          subscribe: (listener) => {
            listeners.add(listener)
            return () => { listeners.delete(listener) }
          },
        }
        // Live theme scheme so the glass can adapt to light and dark sidebars.
        const themeListeners = new Set()
        let themeSnapshot = { dark: ctx.theme.getTheme().active.colorScheme === 'dark' }
        const theme = {
          getSnapshot: () => themeSnapshot,
          subscribe: (listener) => {
            themeListeners.add(listener)
            return () => { themeListeners.delete(listener) }
          },
        }
        ctx.effect(() => {
          const onChange = () => {
            const next = { dark: ctx.theme.getTheme().active.colorScheme === 'dark' }
            if (next.dark === themeSnapshot.dark) return
            themeSnapshot = next
            for (const listener of themeListeners) listener()
          }
          return ctx.on('theme/change', onChange)
        }, 'balance-status: theme scheme')
        // Poll a successful read once a minute; an unavailable or failed read
        // retries quickly (2.5s, growing to 15s) so the pill does not sit on
        // "--" while the account connection or credentials are still settling.
        // A signed-out account backs off to the slow poll.
        ctx.effect(() => {
          let disposed = false
          let timer
          let attempt = 0
          const run = () => {
            if (disposed) return
            void load().then(() => {
              if (disposed) return
              let delay = REFRESH_MS
              if (snapshot.status !== 'ready') {
                attempt = Math.min(attempt + 1, 6)
                delay = signedIn() ? Math.min(RETRY_MS * attempt, RETRY_MAX_MS) : REFRESH_MS
              } else {
                attempt = 0
              }
              timer = window.setTimeout(run, delay)
            })
          }
          run()
          const offChange = ctx.on('account-ui/change', () => { void load() })
          const offRefresh = ctx.on('account-ui/refresh', () => { void load() })
          const onFocus = () => { void load() }
          window.addEventListener('focus', onFocus)
          return () => {
            disposed = true
            window.clearTimeout(timer)
            window.removeEventListener('focus', onFocus)
            offChange()
            offRefresh()
          }
        }, 'balance-status: account balance')

        ctx.remoteAccess.whenAccess('account/watch', () => ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
          name: 'sidebar.footer.action',
          id: 'balance-status',
          order: 10,
          locale: NS,
          inject: () => ({ form: ctx.configForms.get('balance-status'), account, theme }),
        }, BalanceBar)))
      },
    }
  },
})
