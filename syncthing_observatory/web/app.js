"use strict";
// Font Awesome Free 7.3.1 by @fontawesome, copyright 2026 Fonticons, Inc.
// https://fontawesome.com/license/free · CC BY 4.0 https://creativecommons.org/licenses/by/4.0/
// Solid, regular and brand SVGs reduced to viewBox width and path data for local, offline use.
const iconPaths = {
  "github": [512,"M216.5 362.5c-66-8-112.5-55.5-112.5-117 0-25 9-52 24-70-6.5-16.5-5.5-51.5 2-66 20-2.5 47 8 63 22.5 19-6 39-9 63.5-9s44.5 3 62.5 8.5c15.5-14 43-24.5 63-22 7 13.5 8 48.5 1.5 65.5 16 19 24.5 44.5 24.5 70.5 0 61.5-46.5 108-113.5 116.5 17 11 28.5 35 28.5 62.5l0 52C323 491.5 335.5 500 350.5 494 441 459.5 512 369 512 257 512 115.5 397 0 255.5 0S0 115.5 0 257c0 111 70.5 203 165.5 237.5 13.5 5 26.5-4 26.5-17.5l0-40c-7 3-16 5-24 5-33 0-52.5-18-66.5-51.5-5.5-13.5-11.5-21.5-23-23-6-.5-8-3-8-6 0-6 10-10.5 20-10.5 14.5 0 27 9 40 27.5 10 14.5 20.5 21 33 21s20.5-4.5 32-16c8.5-8.5 15-16 21-21z"],
  "chart-pie": [576,"M512.4 240l-176 0c-17.7 0-32-14.3-32-32l0-176c0-17.7 14.4-32.2 31.9-29.9 107 14.2 191.8 99 206 206 2.3 17.5-12.2 31.9-29.9 31.9zM222.6 37.2c18.1-3.8 33.8 11 33.8 29.5l0 197.3c0 5.6 2 11 5.5 15.3L394 438.7c11.7 14.1 9.2 35.4-6.9 44.1-34.1 18.6-73.2 29.2-114.7 29.2-132.5 0-240-107.5-240-240 0-115.5 81.5-211.9 190.2-234.8zM477.8 288l64 0c18.5 0 33.3 15.7 29.5 33.8-10.2 48.4-35 91.4-69.6 124.2-12.3 11.7-31.6 9.2-42.4-3.9L374.9 340.4c-17.3-20.9-2.4-52.4 24.6-52.4l78.2 0z"],
  "folder-tree": [576,"M48 24C48 10.7 37.3 0 24 0S0 10.7 0 24L0 392c0 30.9 25.1 56 56 56l184 0 0-48-184 0c-4.4 0-8-3.6-8-8l0-232 192 0 0-48-192 0 0-88zM336 224l192 0c26.5 0 48-21.5 48-48l0-96c0-26.5-21.5-48-48-48l-82.7 0c-8.5 0-16.6-3.4-22.6-9.4l-8.6-8.6c-9-9-21.2-14.1-33.9-14.1L336 0c-26.5 0-48 21.5-48 48l0 128c0 26.5 21.5 48 48 48zm0 288l192 0c26.5 0 48-21.5 48-48l0-96c0-26.5-21.5-48-48-48l-82.7 0c-8.5 0-16.6-3.4-22.6-9.4l-8.6-8.6c-9-9-21.2-14.1-33.9-14.1L336 288c-26.5 0-48 21.5-48 48l0 128c0 26.5 21.5 48 48 48z"],
  "list": [512,"M40 48C26.7 48 16 58.7 16 72l0 48c0 13.3 10.7 24 24 24l48 0c13.3 0 24-10.7 24-24l0-48c0-13.3-10.7-24-24-24L40 48zM192 64c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L192 64zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-288 0zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-288 0zM16 232l0 48c0 13.3 10.7 24 24 24l48 0c13.3 0 24-10.7 24-24l0-48c0-13.3-10.7-24-24-24l-48 0c-13.3 0-24 10.7-24 24zM40 368c-13.3 0-24 10.7-24 24l0 48c0 13.3 10.7 24 24 24l48 0c13.3 0 24-10.7 24-24l0-48c0-13.3-10.7-24-24-24l-48 0z"],
  "arrow-rotate-left": [512,"M256 64c-56.8 0-107.9 24.7-143.1 64l47.1 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 192c-17.7 0-32-14.3-32-32L0 32C0 14.3 14.3 0 32 0S64 14.3 64 32l0 54.7C110.9 33.6 179.5 0 256 0 397.4 0 512 114.6 512 256S397.4 512 256 512c-87 0-163.9-43.4-210.1-109.7-10.1-14.5-6.6-34.4 7.9-44.6s34.4-6.6 44.6 7.9c34.8 49.8 92.4 82.3 157.6 82.3 106 0 192-86 192-192S362 64 256 64z"],
  "arrows-rotate": [512,"M65.9 228.5c13.3-93 93.4-164.5 190.1-164.5 53 0 101 21.5 135.8 56.2 .2 .2 .4 .4 .6 .6l7.6 7.2-47.9 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l128 0c17.7 0 32-14.3 32-32l0-128c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 53.4-11.3-10.7C390.5 28.6 326.5 0 256 0 127 0 20.3 95.4 2.6 219.5 .1 237 12.2 253.2 29.7 255.7s33.7-9.7 36.2-27.1zm443.5 64c2.5-17.5-9.7-33.7-27.1-36.2s-33.7 9.7-36.2 27.1c-13.3 93-93.4 164.5-190.1 164.5-53 0-101-21.5-135.8-56.2-.2-.2-.4-.4-.6-.6l-7.6-7.2 47.9 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L32 320c-8.5 0-16.7 3.4-22.7 9.5S-.1 343.7 0 352.3l1 127c.1 17.7 14.6 31.9 32.3 31.7S65.2 496.4 65 478.7l-.4-51.5 10.7 10.1c46.3 46.1 110.2 74.7 180.7 74.7 129 0 235.7-95.4 253.4-219.5z"],
  "circle-check": [512,"M256 512a256 256 0 1 1 0-512 256 256 0 1 1 0 512zm0-464a208 208 0 1 0 0 416 208 208 0 1 0 0-416zm70.7 121.9c7.8-10.7 22.8-13.1 33.5-5.3 10.7 7.8 13.1 22.8 5.3 33.5L243.4 366.1c-4.1 5.7-10.5 9.3-17.5 9.8-7 .5-13.9-2-18.8-6.9l-55.9-55.9c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l36 36 105.6-145.2z"],
  "circle-pause": [512,"M256 48a208 208 0 1 1 0 416 208 208 0 1 1 0-416zm0 464a256 256 0 1 0 0-512 256 256 0 1 0 0 512zM224 184c0-13.3-10.7-24-24-24s-24 10.7-24 24l0 144c0 13.3 10.7 24 24 24s24-10.7 24-24l0-144zm112 0c0-13.3-10.7-24-24-24s-24 10.7-24 24l0 144c0 13.3 10.7 24 24 24s24-10.7 24-24l0-144z"],
  "circle-question": [512,"M256 512a256 256 0 1 0 0-512 256 256 0 1 0 0 512zm0-336c-17.7 0-32 14.3-32 32 0 13.3-10.7 24-24 24s-24-10.7-24-24c0-44.2 35.8-80 80-80s80 35.8 80 80c0 47.2-36 67.2-56 74.5l0 3.8c0 13.3-10.7 24-24 24s-24-10.7-24-24l0-8.1c0-20.5 14.8-35.2 30.1-40.2 6.4-2.1 13.2-5.5 18.2-10.3 4.3-4.2 7.7-10 7.7-19.6 0-17.7-14.3-32-32-32zM224 368a32 32 0 1 1 64 0 32 32 0 1 1 -64 0z"],
  "clock": [512,"M464 256a208 208 0 1 1 -416 0 208 208 0 1 1 416 0zM0 256a256 256 0 1 0 512 0 256 256 0 1 0 -512 0zM232 120l0 136c0 8 4 15.5 10.7 20l96 64c11 7.4 25.9 4.4 33.3-6.7s4.4-25.9-6.7-33.3L280 243.2 280 120c0-13.3-10.7-24-24-24s-24 10.7-24 24z"],
  "eye": [576,"M288 32c-80.8 0-145.5 36.8-192.6 80.6-46.8 43.5-78.1 95.4-93 131.1-3.3 7.9-3.3 16.7 0 24.6 14.9 35.7 46.2 87.7 93 131.1 47.1 43.7 111.8 80.6 192.6 80.6s145.5-36.8 192.6-80.6c46.8-43.5 78.1-95.4 93-131.1 3.3-7.9 3.3-16.7 0-24.6-14.9-35.7-46.2-87.7-93-131.1-47.1-43.7-111.8-80.6-192.6-80.6zM144 256a144 144 0 1 1 288 0 144 144 0 1 1 -288 0zm144-64c0 35.3-28.7 64-64 64-11.5 0-22.3-3-31.7-8.4-1 10.9-.1 22.1 2.9 33.2 13.7 51.2 66.4 81.6 117.6 67.9s81.6-66.4 67.9-117.6c-12.2-45.7-55.5-74.8-101.1-70.8 5.3 9.3 8.4 20.1 8.4 31.7z"],
  "file-pen": [640,"M128.1 0c-35.3 0-64 28.7-64 64l0 384c0 35.3 28.7 64 64 64l146.2 0 10.9-54.5c4.3-21.7 15-41.6 30.6-57.2l132.2-132.2 0-97.5c0-17-6.7-33.3-18.7-45.3L322.8 18.7C310.8 6.7 294.5 0 277.6 0L128.1 0zM389.6 176l-93.5 0c-13.3 0-24-10.7-24-24l0-93.5 117.5 117.5zM332.3 466.9l-11.9 59.6c-.2 .9-.3 1.9-.3 2.9 0 8 6.5 14.6 14.6 14.6 1 0 1.9-.1 2.9-.3l59.6-11.9c12.4-2.5 23.8-8.6 32.7-17.5l118.9-118.9-80-80-118.9 118.9c-8.9 8.9-15 20.3-17.5 32.7zm267.8-123c22.1-22.1 22.1-57.9 0-80s-57.9-22.1-80 0l-28.8 28.8 80 80 28.8-28.8z"],
  "folder-minus": [512,"M448 448L64 448c-35.3 0-64-28.7-64-64L0 96C0 60.7 28.7 32 64 32l138.7 0c13.8 0 27.3 4.5 38.4 12.8l38.4 28.8c5.5 4.2 12.3 6.4 19.2 6.4L448 80c35.3 0 64 28.7 64 64l0 240c0 35.3-28.7 64-64 64zM184 240c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0z"],
  "lock": [384,"M128 96l0 64 128 0 0-64c0-35.3-28.7-64-64-64s-64 28.7-64 64zM64 160l0-64C64 25.3 121.3-32 192-32S320 25.3 320 96l0 64c35.3 0 64 28.7 64 64l0 224c0 35.3-28.7 64-64 64L64 512c-35.3 0-64-28.7-64-64L0 224c0-35.3 28.7-64 64-64z"],
  "plug-circle-xmark": [640,"M192-32c17.7 0 32 14.3 32 32l0 96 128 0 0-96c0-17.7 14.3-32 32-32s32 14.3 32 32l0 96 64 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l0 48.7c-98.6 8.1-176 90.7-176 191.3 0 27.3 5.7 53.3 16 76.9l0 3.1c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-66.7C165.2 398.1 96 319.1 96 224l0-64c-17.7 0-32-14.3-32-32S78.3 96 96 96l64 0 0-96c0-17.7 14.3-32 32-32zM496 256a144 144 0 1 1 0 288 144 144 0 1 1 0-288zm59.3 107.3c6.2-6.2 6.2-16.4 0-22.6s-16.4-6.2-22.6 0l-36.7 36.7-36.7-36.7c-6.2-6.2-16.4-6.2-22.6 0s-6.2 16.4 0 22.6l36.7 36.7-36.7 36.7c-6.2 6.2-6.2 16.4 0 22.6s16.4 6.2 22.6 0l36.7-36.7 36.7 36.7c6.2 6.2 16.4 6.2 22.6 0s6.2-16.4 0-22.6l-36.7-36.7 36.7-36.7z"],
  "server": [448,"M64 32C28.7 32 0 60.7 0 96l0 64c0 35.3 28.7 64 64 64l320 0c35.3 0 64-28.7 64-64l0-64c0-35.3-28.7-64-64-64L64 32zm216 72a24 24 0 1 1 0 48 24 24 0 1 1 0-48zm56 24a24 24 0 1 1 48 0 24 24 0 1 1 -48 0zM64 288c-35.3 0-64 28.7-64 64l0 64c0 35.3 28.7 64 64 64l320 0c35.3 0 64-28.7 64-64l0-64c0-35.3-28.7-64-64-64L64 288zm216 72a24 24 0 1 1 0 48 24 24 0 1 1 0-48zm56 24a24 24 0 1 1 48 0 24 24 0 1 1 -48 0z"],
  "thumbtack": [384,"M32 32C32 14.3 46.3 0 64 0L320 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-29.5 0 10.3 134.1c37.1 21.2 65.8 56.4 78.2 99.7l3.8 13.4c2.8 9.7 .8 20-5.2 28.1S362 352 352 352L32 352c-10 0-19.5-4.7-25.5-12.7s-8-18.4-5.2-28.1L5 297.8c12.4-43.3 41-78.5 78.2-99.7L93.5 64 64 64C46.3 64 32 49.7 32 32zM160 400l64 0 0 112c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-112z"],
  "location-dot": [384,"M0 188.6C0 84.4 86 0 192 0S384 84.4 384 188.6c0 119.3-120.2 262.3-170.4 316.8-11.8 12.8-31.5 12.8-43.3 0-50.2-54.5-170.4-197.5-170.4-316.8zM192 256a64 64 0 1 0 0-128 64 64 0 1 0 0 128z"],
  "arrow-down": [384,"M169.4 502.6c12.5 12.5 32.8 12.5 45.3 0l160-160c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 402.7 224 32c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 370.7-105.4-105.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160z"],
  "arrow-left": [512,"M9.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L109.3 288 480 288c17.7 0 32-14.3 32-32s-14.3-32-32-32l-370.7 0 105.4-105.4c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160z"],
  "arrow-right-arrow-left": [512,"M502.6 150.6l-96 96c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L402.7 160 32 160c-17.7 0-32-14.3-32-32S14.3 96 32 96l370.7 0-41.4-41.4c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l96 96c12.5 12.5 12.5 32.8 0 45.3zm-397.3 352l-96-96c-12.5-12.5-12.5-32.8 0-45.3l96-96c12.5-12.5 32.8-12.5 45.3 0s12.5 32.8 0 45.3L109.3 352 480 352c17.7 0 32 14.3 32 32s-14.3 32-32 32l-370.7 0 41.4 41.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0z"],
  "arrow-up": [384,"M214.6 9.4c-12.5-12.5-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L160 109.3 160 480c0 17.7 14.3 32 32 32s32-14.3 32-32l0-370.7 105.4 105.4c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-160-160z"],
  "arrow-up-right-from-square": [512,"M320 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l82.7 0-201.4 201.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L448 109.3 448 192c0 17.7 14.3 32 32 32s32-14.3 32-32l0-160c0-17.7-14.3-32-32-32L320 0zM80 96C35.8 96 0 131.8 0 176L0 432c0 44.2 35.8 80 80 80l256 0c44.2 0 80-35.8 80-80l0-80c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 80c0 8.8-7.2 16-16 16L80 448c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l80 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L80 96z"],
  "bell": [448,"M224 0c-13.3 0-24 10.7-24 24l0 9.7C118.6 45.3 56 115.4 56 200l0 14.5c0 37.7-10 74.7-29 107.3L5.1 359.2C1.8 365 0 371.5 0 378.2 0 399.1 16.9 416 37.8 416l372.4 0c20.9 0 37.8-16.9 37.8-37.8 0-6.7-1.8-13.3-5.1-19L421 321.7c-19-32.6-29-69.6-29-107.3l0-14.5c0-84.6-62.6-154.7-144-166.3l0-9.7c0-13.3-10.7-24-24-24zM392.4 368l-336.9 0 12.9-22.1C91.7 306 104 260.6 104 214.5l0-14.5c0-66.3 53.7-120 120-120s120 53.7 120 120l0 14.5c0 46.2 12.3 91.5 35.5 131.4L392.4 368zM156.1 464c9.9 28 36.6 48 67.9 48s58-20 67.9-48l-135.8 0z"],
  "circle-nodes": [512,"M418.4 157.9c35.3-8.3 61.6-40 61.6-77.9 0-44.2-35.8-80-80-80-43.4 0-78.7 34.5-80 77.5L136.2 151.1C121.7 136.8 101.9 128 80 128 35.8 128 0 163.8 0 208s35.8 80 80 80c12.2 0 23.8-2.7 34.1-7.6L259.7 407.8c-2.4 7.6-3.7 15.8-3.7 24.2 0 44.2 35.8 80 80 80s80-35.8 80-80c0-27.7-14-52.1-35.4-66.4l37.8-207.7zM156.3 232.2c2.2-6.9 3.5-14.2 3.7-21.7l183.8-73.5c3.6 3.5 7.4 6.7 11.6 9.5L317.6 354.1c-5.5 1.3-10.8 3.1-15.8 5.5L156.3 232.2z"],
  "magnifying-glass": [512,"M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376C296.3 401.1 253.9 416 208 416 93.1 416 0 322.9 0 208S93.1 0 208 0 416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z"],
  "shield-halved": [512,"M256 0c4.6 0 9.2 1 13.4 2.9L457.8 82.8c22 9.3 38.4 31 38.3 57.2-.5 99.2-41.3 280.7-213.6 363.2-16.7 8-36.1 8-52.8 0-172.4-82.5-213.1-264-213.6-363.2-.1-26.2 16.3-47.9 38.3-57.2L242.7 2.9C246.9 1 251.4 0 256 0zm0 66.8l0 378.1c138-66.8 175.1-214.8 176-303.4l-176-74.6 0 0z"],
  "table-cells-large": [448,"M384 96l-128 0 0 128 128 0 0-128zm64 128l0 192c0 35.3-28.7 64-64 64L64 480c-35.3 0-64-28.7-64-64L0 96C0 60.7 28.7 32 64 32l320 0c35.3 0 64 28.7 64 64l0 128zM64 288l0 128 128 0 0-128-128 0zm128-64l0-128-128 0 0 128 128 0zm64 64l0 128 128 0 0-128-128 0z"],
  "xmark": [384,"M55.1 73.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L147.2 256 9.9 393.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192.5 301.3 329.9 438.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.8 256 375.1 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192.5 210.7 55.1 73.4z"],
  "sort": [384,"M2.4 204.2c5 12 16.6 19.8 29.6 19.8l320 0c12.9 0 24.6-7.8 29.6-19.8s2.2-25.7-6.9-34.9l-160-160c-12.5-12.5-32.8-12.5-45.3 0l-160 160c-9.2 9.2-11.9 22.9-6.9 34.9zm0 103.5c-5 12-2.2 25.7 6.9 34.9l160 160c12.5 12.5 32.8 12.5 45.3 0l160-160c9.2-9.2 11.9-22.9 6.9-34.9S364.9 288 352 288L32 288c-12.9 0-24.6 7.8-29.6 19.8z"],
  "sort-up": [384,"M32 224c-12.9 0-24.6-7.8-29.6-19.8S.2 178.5 9.4 169.4l160-160c12.5-12.5 32.8-12.5 45.3 0l160 160c9.2 9.2 11.9 22.9 6.9 34.9S364.9 224 352 224L32 224z"],
  "sort-down": [384,"M32 288c-12.9 0-24.6 7.8-29.6 19.8S.2 333.5 9.4 342.6l160 160c12.5 12.5 32.8 12.5 45.3 0l160-160c9.2-9.2 11.9-22.9 6.9-34.9S364.9 288 352 288L32 288z"],
  "hard-drive": [448,"M64 32C28.7 32 0 60.7 0 96L0 260.1C18.1 247.4 40.2 240 64 240l320 0c23.8 0 45.9 7.4 64 20.1L448 96c0-35.3-28.7-64-64-64L64 32zM448 352c0-35.3-28.7-64-64-64L64 288c-35.3 0-64 28.7-64 64l0 64c0 35.3 28.7 64 64 64l320 0c35.3 0 64-28.7 64-64l0-64zM224 384a32 32 0 1 1 64 0 32 32 0 1 1 -64 0zm128-32a32 32 0 1 1 0 64 32 32 0 1 1 0-64z"],
  "folder": [512,"M64 448l384 0c35.3 0 64-28.7 64-64l0-240c0-35.3-28.7-64-64-64L298.7 80c-6.9 0-13.7-2.2-19.2-6.4L241.1 44.8C230 36.5 216.5 32 202.7 32L64 32C28.7 32 0 60.7 0 96L0 384c0 35.3 28.7 64 64 64z"],
  "folder-open": [576,"M56 225.6L32.4 296.2 32.4 96c0-35.3 28.7-64 64-64l138.7 0c13.8 0 27.3 4.5 38.4 12.8l38.4 28.8c5.5 4.2 12.3 6.4 19.2 6.4l117.3 0c35.3 0 64 28.7 64 64l0 16-365.4 0c-41.3 0-78 26.4-91.1 65.6zM477.8 448L99 448c-32.8 0-55.9-32.1-45.5-63.2l48-144C108 221.2 126.4 208 147 208l378.8 0c32.8 0 55.9 32.1 45.5 63.2l-48 144c-6.5 19.6-24.9 32.8-45.5 32.8z"],
  "triangle-exclamation": [512,"M256 0c14.7 0 28.2 8.1 35.2 21l216 400c6.7 12.4 6.4 27.4-.8 39.5S486.1 480 472 480L40 480c-14.1 0-27.2-7.4-34.4-19.5s-7.5-27.1-.8-39.5l216-400c7-12.9 20.5-21 35.2-21zm0 352a32 32 0 1 0 0 64 32 32 0 1 0 0-64zm0-192c-18.2 0-32.7 15.5-31.4 33.7l7.4 104c.9 12.5 11.4 22.3 23.9 22.3 12.6 0 23-9.7 23.9-22.3l7.4-104c1.3-18.2-13.1-33.7-31.4-33.7z"],
  "chevron-right": [320,"M311.1 233.4c12.5 12.5 12.5 32.8 0 45.3l-192 192c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L243.2 256 73.9 86.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l192 192z"],
  "eye-slash": [576,"M41-24.9c-9.4-9.4-24.6-9.4-33.9 0S-2.3-.3 7 9.1l528 528c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-96.4-96.4c2.7-2.4 5.4-4.8 8-7.2 46.8-43.5 78.1-95.4 93-131.1 3.3-7.9 3.3-16.7 0-24.6-14.9-35.7-46.2-87.7-93-131.1-47.1-43.7-111.8-80.6-192.6-80.6-56.8 0-105.6 18.2-146 44.2L41-24.9zM204.5 138.7c23.5-16.8 52.4-26.7 83.5-26.7 79.5 0 144 64.5 144 144 0 31.1-9.9 59.9-26.7 83.5l-34.7-34.7c12.7-21.4 17-47.7 10.1-73.7-13.7-51.2-66.4-81.6-117.6-67.9-8.6 2.3-16.7 5.7-24 10l-34.7-34.7zM325.3 395.1c-11.9 3.2-24.4 4.9-37.3 4.9-79.5 0-144-64.5-144-144 0-12.9 1.7-25.4 4.9-37.3L69.4 139.2c-32.6 36.8-55 75.8-66.9 104.5-3.3 7.9-3.3 16.7 0 24.6 14.9 35.7 46.2 87.7 93 131.1 47.1 43.7 111.8 80.6 192.6 80.6 37.3 0 71.2-7.9 101.5-20.6l-64.2-64.2z"],
};
function fa(name) {
  const [width,path] = iconPaths[name];
  return '<svg class="fa" width="1em" height="1em" viewBox="0 0 ' + width +
    ' 512" aria-hidden="true" fill="currentColor"><path d="' + path + '"/></svg>';
}
for (const el of document.querySelectorAll("[data-icon]")) {
  el.insertAdjacentHTML("afterbegin", fa(el.dataset.icon));
}
const $ = selector => document.querySelector(selector);
function setupTheme() {
  const key = "syncthing-observatory.theme";
  const system = matchMedia("(prefers-color-scheme: dark)");
  const button = $("#theme");
  let mode = "system";
  let next;
  function apply(value) {
    mode = value === "dark" || value === "light" ? value : "system";
    const preferred = system.matches ? "dark" : "light";
    document.documentElement.dataset.theme = mode === "system" ? preferred : mode;
    // The first click from System always changes the visible theme.
    const order = ["system", system.matches ? "light" : "dark", preferred];
    next = order[(order.indexOf(mode) + 1) % order.length];
    button.dataset.mode = mode;
    button.title = "Theme: " + mode + ". Switch to " + next;
    button.setAttribute("aria-label", button.title);
  }
  try { mode = localStorage.getItem(key); } catch { /* Use the system theme. */ }
  apply(mode);
  button.onclick = () => {
    apply(next);
    try {
      if (mode === "system") localStorage.removeItem(key);
      else localStorage.setItem(key, mode);
    } catch { /* Keep the choice for this tab when storage is disabled. */ }
  };
  system.addEventListener("change", () => apply(mode));
  window.addEventListener("storage", event => {
    if (event.key === key || event.key === null) apply(event.newValue);
  });
}
setupTheme();
const nav = [...document.querySelectorAll("nav button")];
const esc = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const count = n => n == null ? "—" : n.toLocaleString();
const relativeFormat = new Intl.RelativeTimeFormat(undefined, {style:"short"});
const ageUnits = [
  ["year", 365 * 86400], ["month", 30 * 86400], ["day", 86400],
  ["hour", 3600], ["minute", 60], ["second", 1]
];
function relativeTime(timestamp) {
  const date = new Date(timestamp * 1000);
  if (!Number.isFinite(timestamp) || !(date.getTime() > 0)) return "—";
  const seconds = (Date.now() - date.getTime()) / 1000;
  let label = "just now";
  if (seconds >= 10) {
    const [unit, size] = ageUnits.find(([,size]) => seconds >= size);
    label = relativeFormat.format(-Math.floor(seconds / size), unit);
  }
  return '<time datetime="' + date.toISOString() + '" title="' + esc(date.toLocaleString()) +
    '">' + esc(label) + '</time>';
}
function bytes(n) {
  if (n == null) return "—";
  const i = Math.max(0, Math.min(5, Math.floor(Math.log10(n || 1) / 3)));
  return (n / 1000 ** i).toLocaleString(undefined, {maximumFractionDigits: 1}) +
    " " + ["B", "KB", "MB", "GB", "TB", "PB"][i];
}
const statusIcons = new Map([
  ["Paused","circle-pause"], ["Waiting","clock"], ["Stale","clock"],
  ["Syncing","arrows-rotate"], ["Scanning","magnifying-glass"], ["Preparing","clock"],
  ["Unknown","circle-question"], ["Excluded in preview","eye-slash"]
]);
const checkmark = '<svg class="fa" width="1em" height="1em" viewBox="0 0 16 16" aria-hidden="true">' +
  '<path d="M2.5 8.5 6 12 13.5 4" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function statusMark(text, tone = "", percent = "") {
  const icon = statusIcons.get(text) || (tone === "bad" || tone === "hold" ? "triangle-exclamation" : "");
  const symbol = tone === "good" || tone === "estimated" ? checkmark : icon ? fa(icon) : "";
  const compact = tone === "estimated" || ["Up to date","Reporting","Stale","Paused"].includes(text) || percent;
  const label = compact ? '<span class="sr-only">' + esc(text) + ' </span>' : esc(text);
  return '<span class="status ' + tone + (text === "Syncing" ? ' syncing' : '') +
    '" title="' + esc(text) + '">' + symbol + label + percent + '</span>';
}
const meter = (fraction, tone, name, decorative = false) => '<progress class="' + tone + '" max="1" value="' +
  Math.min(1, Math.max(0, fraction)) + '" aria-label="' + name + '"' +
  (decorative ? ' aria-hidden="true"' : '') + '></progress>';
let reports = [], rows = [], view = 0, selected = null, disconnected = false;
const pinKey = "syncthing-observatory.pins";
function loadPins() {
  try {
    const saved = JSON.parse(localStorage.getItem(pinKey));
    if (Array.isArray(saved)) return new Set(saved.filter(id => typeof id === "string"));
  } catch { /* Keep pinning available when browser storage is disabled. */ }
  return new Set();
}
let pins = loadPins();
function pinButton(row) {
  const pinned = pins.has(row.id);
  return '<button class="pin" data-pin="' + row.index + '" aria-pressed="' + pinned +
    '" aria-label="Pin ' + esc(row.name) + '" title="' + (pinned ? "Unpin folder" : "Pin folder") + '">' +
    fa("thumbtack") + '</button>';
}
function togglePin(row) {
  if (pins.has(row.id)) pins.delete(row.id);
  else pins.add(row.id);
  try {
    localStorage.setItem(pinKey, JSON.stringify([...pins]));
    $("#pin-warning").hidden = true;
  } catch {
    $("#pin-warning").hidden = false;
  }
  render();
}
window.addEventListener("storage", event => {
  if (event.key === pinKey || event.key === null) {
    pins = loadPins();
    render();
  }
});
const stale = r => disconnected || r.error || Date.now()/1000 - r.updated > (r.local ? 90 : 180);
function statusParts(f) {
  if (f.issue) return [f.issue, f.issue === "Local changes" ? "hold" : "bad"];
  if (f.state === "paused") return ["Paused", "hold"];
  if (f.state === "idle") return f.needTotalItems || f.needBytes || f.needDeletes ?
    ["Waiting", "hold"] : ["Up to date", "good"];
  if (!f.state || f.state === "unknown") return ["Unknown"];
  const names = {"sync-preparing":"Preparing", syncing:"Syncing", scanning:"Scanning"};
  return [names[f.state] || f.state, "busy"];
}
function byteFraction(f) {
  return f.globalBytes > 0 && f.needBytes != null ? Math.max(0, 1 - f.needBytes/f.globalBytes) : null;
}
function status(f, reason = "") {
  if (reason === "Stale report") return statusMark("Stale");
  const [text,tone] = statusParts(f);
  if (reason && reason !== text) {
    return statusMark(reason, reason === "Transfer errors" ? "bad" : "hold");
  }
  const fraction = text === "Syncing" && f.needBytes > 0 ? byteFraction(f) : null;
  return statusMark(text,tone,fraction == null ? "" : Math.floor(fraction*100) + "%");
}
const sortState = new Map();
const collator = new Intl.Collator(undefined,{numeric:true,sensitivity:"base"});
function sortButton(scope, key, label, first = "asc", hint = "") {
  const sort = sortState.get(scope);
  const dir = sort?.key === key ? sort.dir : "";
  const next = !dir ? first : dir !== first ? "" : dir === "asc" ? "desc" : "asc";
  const action = next ? "Sort " + (next === "asc" ? "ascending" : "descending") : "Restore default order";
  const state = dir ? (dir === "asc" ? "ascending" : "descending") + ". " : "";
  const glyph = !dir ? "sort" : dir === "asc" ? "sort-up" : "sort-down";
  return '<button class="sort-button' + (dir ? ' active' : '') + '" data-sort-scope="' + esc(scope) +
    '" data-sort-key="' + esc(key) + '" data-sort-next="' + next + '" title="' + action +
    '" aria-label="' + esc(label + (hint ? " " + hint : "")) + '. ' + state + action + '">' +
    '<span>' + esc(label) + (hint ? '<small>' + esc(hint) + '</small>' : '') + '</span>' +
    fa(glyph) + '</button>';
}
// Sort a view of the rows. Folder actions and disk slices still use their original indices.
function sorted(scope, items, columns) {
  const sort = sortState.get(scope);
  const value = sort && columns[sort.key];
  if (!value) return items;
  const direction = sort.dir === "asc" ? 1 : -1;
  return [...items].sort((a,b) => {
    const x = value(a), y = value(b);
    if (x == null || y == null) return Number(x == null) - Number(y == null);
    if (typeof x !== typeof y) return typeof x === "number" ? -1 : 1;
    return direction * (typeof x === "number" ? x-y : collator.compare(x,y));
  });
}
const isTransfer = f => !f.issue && f.state !== "paused" &&
  (f.state?.startsWith("sync") || f.needTotalItems || f.needBytes || f.needDeletes);
const matches = (...words) => words.join(" ").toLowerCase().includes($("input").value.trim().toLowerCase());
const entries = r => Object.entries(r.data?.folders || {});
const hasIssue = f => f.issue || f.state === "unknown";
let issueDevice = null;
let health = new Map();
const folder = row => '<button class="folder" data-index="' + row.index + '">' + esc(row.name) + '</button>';
const empty = text => '<p class="empty">' + text + '</p>';
const volumeKind = v => v.internal == null ? "" : v.internal ? "Internal" : "External";
const volumeName = v => esc([volumeKind(v), v.name].filter(Boolean).join(" · ") || "Volume");
const lowSpace = v => v.total > 0 && v.free / v.total < .05;
function disk(v, report, id) {
  const low = lowSpace(v);
  const kind = volumeKind(v);
  const detail = [kind, low && '<strong>Low space</strong>'].filter(Boolean).join(" · ");
  return '<div class="disk' + (low ? ' low' : '') + '">' + fa("hard-drive") +
    '<div><h3>' + esc(v.name || "Volume") + '</h3>' + (detail ? '<small>' + detail + '</small>' : '') + '</div>' +
    '<div class="disk-size"><b>' + bytes(v.free) + ' free</b><small>of ' + bytes(v.total) + '</small></div>' +
    (report ? '<button class="open-drive" data-drive="' + esc(diskMap.volumeKey(report.data.id,id)) +
      '" aria-label="Open ' + volumeName(v) + ' on ' + esc(report.label) + ' in Storage">' +
      fa("chevron-right") + '</button>' : '') +
    (v.total > 0 ? meter(1 - v.free / v.total, low ? "low" : "", volumeName(v) + " space used or reserved") : "") +
    '</div>';
}
function issueLink(r, total) {
  const label = count(total) + (total === 1 ? " issue" : " issues");
  return '<a class="status bad issue-link" href="#issues/' + encodeURIComponent(r.data.id) +
    '" aria-label="View ' + label + ' on ' + esc(r.label) + '">' + fa("triangle-exclamation") + label + '</a>';
}
function source(r) {
  const d = r.data, folders = entries(r), bad = health.get(r).count;
  const state = !d ? statusMark(r.error || "Connecting", r.error ? "bad" : "") :
    stale(r) ? statusMark("Stale") : bad ? issueLink(r, bad) : statusMark("Reporting", "good");
  const origin = r.local ? "Local" : stale(r) ? "Stale" : "Reporting";
  const name = d ? '<a class="device-link" href="#devices/' + encodeURIComponent(d.id) + '">' +
    esc(r.label) + '</a>' : esc(r.label);
  return '<article><div class="source-heading"><div><h2>' + name + '</h2>' +
    (d && r.label !== origin ? '<small>' + origin + '</small>' : '') + '</div>' + state + '</div>' +
    (d ? '<p class="source-meta"><span>' + quantity(folders.length,"folder") + ' · ' +
      quantity(Object.values(d.links).filter(Boolean).length,"connection") + '</span>' +
      relativeTime(r.updated) + '</p>' +
      Object.entries(d.volumes).map(([id,v]) => disk(v,r,id)).join("") : "") +
    (d && r.error ? '<p class="source-error">' + esc(r.error) + '</p>' : '') + '</article>';
}
function transferDetails(f) {
  const remaining = [];
  if (f.needBytes > 0) remaining.push(bytes(f.needBytes) + ' left');
  if (f.needFiles > 0) remaining.push(quantity(f.needFiles,"file"));
  if (f.needDeletes > 0) remaining.push(quantity(f.needDeletes,"deletion"));
  if (!remaining.length && f.needTotalItems > 0) remaining.push(quantity(f.needTotalItems,"item") + ' left');
  return remaining;
}
function progress(f) {
  if (!isTransfer(f)) return "";
  const fraction = byteFraction(f);
  const details = transferDetails(f).slice(0,2).map(text => '<span>' + text + '</span>').join("");
  return (fraction != null && f.needBytes > 0 ?
    meter(fraction, "transfer", "Estimated bytes complete", f.state === "syncing") : "") +
    (details ? '<small class="transfer-left">' + details + '</small>' : "");
}
function overview(filtered) {
  if (!reports.some(r => r.data)) {
    if (disconnected) return empty("Waiting for the local Observatory server. It will reconnect automatically.");
    if (!reports.some(r => r.error)) return empty("Looking for Syncthing…");
    return empty("Start Syncthing under the same user account as Observatory and check that its web interface is enabled. Retrying automatically.");
  }
  if (!rows.length) return empty("Add a folder in Syncthing to see it here.");
  if (!filtered.length) return empty("No matching folders reported.");
  const local = !stale(reports[0]) ? reports[0].data : null;
  const peers = local ? Object.keys(local.links).filter(id => local.links[id] &&
    !reports.some(r => r.data?.id === id && !stale(r))) : [];
  const columns = {name:row => row.name, size:row => row.size};
  const header = (key,label,hint="",isLocal=false) => {
    const sort = sortState.get("overview");
    const active = sort?.key === key || (key === "name" && sort?.key === "size");
    const aria = active ? ' aria-sort="' + (sort.dir === "asc" ? "ascending" : "descending") + '"' : "";
    return '<th scope="col"' + (isLocal ? ' class="local-column"' : '') + aria + '>' +
      sortButton("overview",key,label,"asc",hint) +
      (key === "name" ? sortButton("overview","size","Size","desc") : "") + '</th>';
  };
  const directHeaders = reports.map(r => {
    const key = "device-" + (r.data?.id || r.label);
    columns[key] = row => {
      const f = r.data?.folders[row.id];
      return f && !stale(r) ? statusParts(f)[0] : null;
    };
    const hints = [];
    if (r.local && r.label !== "Local") hints.push("Local");
    if (!r.data || stale(r)) hints.push("Unavailable");
    return header(key,r.label,hints.join(" · "),r.local);
  });
  const peerHeaders = peers.map(id => {
    const key = "peer-" + id;
    columns[key] = row => {
      const p = local.folders[row.id]?.peers[id];
      return p?.remoteState === "valid" ? p.completion : p?.remoteState;
    };
    return header(key,local.names[id] || id.slice(0,7),"Peer estimate");
  });
  const visible = sorted("overview",filtered,columns);
  if (pins.size) visible.sort((a,b) => Number(pins.has(b.id)) - Number(pins.has(a.id)));
  return '<div class="panel"><table><thead><tr>' + header("name","Folder") +
    directHeaders.join("") + peerHeaders.join("") +
    '</tr></thead><tbody>' + visible.map(row => '<tr><td><div class="folder-name">' + pinButton(row) +
      '<div>' + folder(row) + '<small>' + bytes(row.size) + ' indexed</small></div></div></td>' +
      reports.map(r => {
        const f = r.data?.folders[row.id];
        return (r.local ? '<td class="local-column">' : '<td>') +
          (!r.data ? "Unknown" : !f ? "—" : '<button data-index="' + row.index + '">' +
          (stale(r) ? statusMark("Stale") : status(f) + progress(f)) + '</button>') + '</td>';
      }).join("") + peers.map(id => {
        const f = local.folders[row.id], peer = f?.peers[id];
        if (!peer) return '<td>—</td>';
        const value = completeEstimate({r:reports[0], f, p:peer}) ?
          statusMark("100% (peer estimate)", "estimated") :
          peer.remoteState === "valid" && peer.completion != null ?
            Math.floor(peer.completion*100)/100 + "%" : esc(peer.remoteState || "Unknown");
        return '<td><button data-index="' + row.index + '">' + value + '</button></td>';
      }).join("") + '</tr>').join("") + '</tbody></table></div>';
}
function storage() {
  const cards = [];
  const byID = new Map(rows.map(row => [row.id,row]));
  for (const r of reports) {
    const volumes = [];
    for (const [id,v] of Object.entries(r.data?.volumes || {})) {
      const folders = entries(r).filter(([,f]) => f.volume === id).sort((a,b) => b[1].localBytes-a[1].localBytes);
      if (!matches(r.label, v.name, ...folders.map(([,f]) => f.label))) continue;
      const scope = "volume-" + r.data.id + "-" + id;
      const ordered = sorted(scope,folders,{name:([key]) => byID.get(key).name, size:([,f]) => f.localBytes});
      volumes.push('<section class="volume">' + disk(v) +
        '<div class="volume-head">' + sortButton(scope,"name","Folder") +
        sortButton(scope,"size","Indexed locally") + '</div>' + ordered.map(([key,f]) => '<div class="row line">' +
          folder(byID.get(key)) + '<span>' + bytes(f.localBytes) + '</span></div>').join("") + '</section>');
    }
    if (volumes.length) cards.push('<article><div class="line"><h2>' + esc(r.label) +
      (stale(r) ? " · stale" : "") + '</h2><small>' + quantity(volumes.length,"volume") + '</small>' +
      '</div>' + volumes.join("") + '</article>');
  }
  return '<div class="grid">' + cards.join("") + '</div>' + (cards.length ? '' : empty("No matching disks reported."));
}
// Keep a short history in this tab. The same snapshot may arrive on several polls.
let transferHistory = new Map();
const transferKey = (report,id) => JSON.stringify([report.data.id,id]);
function observeTransfers() {
  const next = new Map();
  for (const r of reports) {
    if (!r.data || stale(r) || !Number.isFinite(r.updated)) continue;
    for (const [id,f] of entries(r)) {
      if (f.state !== "syncing" || f.issue || !(f.needBytes > 0 && f.globalBytes >= f.needBytes)) continue;
      const key = transferKey(r,id);
      const points = transferHistory.get(key) || [];
      const last = points[points.length-1];
      if (last && last.at === r.updated && last.left === f.needBytes && last.size === f.globalBytes) {
        next.set(key,points);
        continue;
      }
      const point = {at:r.updated, left:f.needBytes, size:f.globalBytes};
      const advancing = last && point.at > last.at && point.left < last.left && point.size === last.size;
      const recent = advancing ? points.filter(p => point.at - p.at <= 180) : [];
      next.set(key,[...recent,point]);
    }
  }
  transferHistory = next;
}
function timeLeft(seconds) {
  const minutes = Math.ceil(seconds/60);
  if (minutes < 60) return minutes + " min";
  const hours = Math.floor(minutes/60);
  if (hours >= 24) return Math.floor(hours/24) + " d " + hours%24 + " h";
  return hours + " h " + minutes%60 + " min";
}
function transferEstimate(key) {
  const points = transferHistory.get(key);
  if (!points || points.length < 2) return "";
  const first = points[0], last = points[points.length-1];
  const speed = (first.left-last.left)/(last.at-first.at);
  if (speed < 1) return "";
  return '<span class="activity-estimate">' + fa("arrow-down") + bytes(speed) + '/s ' +
    '<span>' + fa("clock") + 'About ' + timeLeft(last.left/speed) + ' left</span></span>';
}
function activityItem({r,row,f}) {
  const key = transferKey(r,row.id);
  const fraction = byteFraction(f);
  const remaining = transferDetails(f);
  const percent = fraction == null ? "" : Math.floor(fraction*100) + "%";
  const progressBar = fraction != null && f.needBytes > 0 ?
    '<span class="activity-progress">' + meter(fraction,"transfer","Estimated bytes complete",true) +
      (f.state === "syncing" ? "" : '<b>' + percent + '</b>') + '</span>' : "";
  return '<button class="activity-item" data-index="' + row.index + '" data-activity="' + esc(key) + '">' +
    '<span class="activity-name">' + fa("folder") + '<b>' + esc(f.label || row.name) + '</b></span>' +
    status(f) + '<span class="activity-device">' + esc(r.label) + '</span>' +
    progressBar + (remaining.length ? '<span class="activity-remaining"><span>' + remaining.join(" · ") +
      '</span>' + transferEstimate(key) + '</span>' : "") +
    fa("chevron-right") + '</button>';
}
function activity(filtered) {
  const active = [], waiting = [], paused = [];
  const current = reports.filter(r => r.data && !stale(r));
  if (!current.length) return empty(disconnected ? "Observatory disconnected." : "Waiting for current reports…");
  for (const r of current) {
    for (const row of filtered) {
      const f = r.data.folders[row.id];
      if (!f || !(isTransfer(f) || f.state === "paused") || !matches(row.name,f.label,row.id,r.label)) continue;
      const group = f.state === "paused" ? paused : f.state === "idle" ? waiting : active;
      group.push({r,row,f});
    }
  }
  function section(title,items) {
    if (!items.length) return "";
    return '<section class="activity-group"><h2>' + title + ' <span>' + count(items.length) + '</span></h2>' +
      '<div class="activity-list">' + items.map(activityItem).join("") + '</div></section>';
  }
  const groups = section("In progress",active) + section("Waiting",waiting) + section("Paused",paused);
  return groups || empty($("input").value.trim() ? "No matching activity." :
    "No transfers, waiting folders or pauses in current reports.");
}

// A report can describe many folders with the same problem. Keep the device
// identity in the group key even when two devices have the same display name.
const issueKinds = new Map([
  ["Low disk space", "hard-drive"],
  ["Transfer errors", "arrow-right-arrow-left"],
  ["Access denied", "lock"],
  ["Missing path", "folder-minus"],
  ["Missing marker", "location-dot"],
  ["Folder error", "triangle-exclamation"],
  ["Local changes", "file-pen"],
  ["Unknown", "circle-question"],
  ["Report unavailable", "plug-circle-xmark"]
]);
const issueCompact = matchMedia("(max-width: 760px)");
let chosenIssue = null;
const quantity = (n, noun) => count(n) + " " + noun + (n === 1 ? "" : "s");
const pluralIssue = kind => kind === "Missing path" ? "Missing paths" : kind;
const issueTone = kind => kind === "Unknown" || kind === "Report unavailable" ? "quiet" :
  kind === "Local changes" ? "review" : "error";
function reportHealth(report) {
  if (!report.data || stale(report)) return {tone:"quiet", label:"Report unavailable", count:1};
  const issues = entries(report).filter(([,f]) => hasIssue(f));
  const errors = issues.some(([,f]) => issueTone(f.issue || "Unknown") === "error");
  const count = issues.length;
  if (count) return {tone:errors ? "error" : "review", label:quantity(count,"issue"), count};
  if (Object.values(report.data.volumes).some(lowSpace))
    return {tone:"review", label:"Low space", count};
  return {tone:"ok", label:"Healthy", count};
}
function swarmHealth() {
  const states = reports.map(r => health.get(r).tone);
  if (!states.some(t => t !== "quiet")) return {tone:"quiet", label:"No live reports"};
  if (states.some(t => t !== "ok")) return {tone:"review", label:"Needs attention"};
  return {tone:"ok", label:"Healthy"};
}
function healthLabel({tone,label}) {
  return '<b class="swarm-health health-' + tone + '">' + label + '</b>';
}
function issueGroups() {
  const groups = [];
  for (const r of reports) {
    if (issueDevice && r.data?.id !== issueDevice) continue;
    const byKind = new Map();
    if (!r.data || stale(r)) {
      if (matches(r.label, r.error, "Report unavailable")) byKind.set("Report unavailable", []);
    } else {
      for (const row of rows) {
        const f = r.data.folders[row.id];
        if (!f || !hasIssue(f)) continue;
        const kind = f.issue || "Unknown";
        if (!matches(r.label, f.label, row.name, row.id, pluralIssue(kind))) continue;
        if (!byKind.has(kind)) byKind.set(kind, []);
        byKind.get(kind).push({row,f});
      }
    }
    for (const [kind,items] of byKind) {
      const key = JSON.stringify([r.data?.id || r.label,kind]);
      if (kind === "Transfer errors") items.sort((a,b) => (b.f.needBytes || 0)-(a.f.needBytes || 0));
      const tone = issueTone(kind);
      groups.push({r,key,kind,items,tone,heading:items.length > 1 ? pluralIssue(kind) : kind});
    }
  }
  const order = [...issueKinds.keys()];
  return groups.sort((a,b) => order.indexOf(a.kind)-order.indexOf(b.kind) ||
    b.items.length-a.items.length || a.r.label.localeCompare(b.r.label));
}
function issueDetails({r,kind,items}) {
  if (!items.length) {
    const why = r.error ? esc(r.error) : r.updated ? "Last report " + relativeTime(r.updated) : "Waiting for a report";
    return '<p>' + why + '</p>';
  }
  const pending = kind === "Transfer errors" && items.every(({f}) => f.needBytes != null) ?
    items.reduce((sum,{f}) => sum + f.needBytes, 0) : 0;
  const list = sorted("affected",items,{
    name:x => x.f.label || x.row.name, pending:x => x.f.needBytes
  }).map(({row,f}) => {
    const detail = [];
    if (f.pullErrors) detail.push(quantity(f.pullErrors, "error"));
    if (f.needBytes) detail.push(bytes(f.needBytes) + (pending ? "" : " pending"));
    const volume = r.data.volumes[f.volume];
    if (kind === "Low disk space" && volume) detail.push(bytes(volume.free) + " free");
    const share = pending && items.length > 1 ? '<span class="issue-share" aria-hidden="true">' +
      meter(f.needBytes / pending,"","Share of pending bytes") + '</span>' : "";
    return '<button class="issue-folder" data-index="' + row.index + '" data-issue-focus="folder-' + esc(row.id) + '">' +
      fa("folder") +
      '<span class="issue-label">' + esc(f.label || row.name) + '</span>' +
      (detail.length ? '<small>' + detail.join(" · ") + share + '</small>' : '') +
      fa("chevron-right") + '</button>';
  }).join("");
  const total = pending ? sortButton("affected","pending",bytes(pending) + " pending") : "";
  return '<h3>' +
    sortButton("affected","name",quantity(items.length,"affected folder")) + total + '</h3>' + list;
}
function issues() {
  if (!reports.length) return empty(disconnected ? "Observatory disconnected." : "Waiting for reports…");
  if (issueDevice && !reports.some(r => r.data?.id === issueDevice))
    return empty("No report available for this device.");
  const groups = sorted("issues",issueGroups(),{kind:g => g.heading, count:g => g.items.length});
  if (!groups.length) return $("input").value.trim() ?
    '<div class="issue-empty">No matching issues. <button data-clear-issues>Clear search</button></div>' :
    '<div class="issue-empty">' + fa("circle-check") +
    'No issues in the current reports.</div>';
  const compact = issueCompact.matches;
  const overviewOnly = !issueDevice && groups.length > 1 && !$("input").value.trim();
  const collapsed = compact && (chosenIssue === "" || overviewOnly);
  const active = groups.find(g => g.key === chosenIssue) || (collapsed ? null : groups[0]);
  const list = groups.map(g => {
    const open = g === active;
    const {r,key,kind,items,tone} = g;
    const icon = fa(issueKinds.get(kind) || issueKinds.get("Folder error"));
    const state = compact ? 'aria-expanded' : 'aria-pressed';
    return '<div class="issue-group"><button class="issue-pick ' + tone + '" data-issue-focus="' + esc(key) +
      '" data-issue="' + esc(key) + '" ' + state + '="' + open + '">' +
      '<span class="issue-icon">' + icon + '</span><span class="issue-name"><b>' + esc(g.heading) +
      '</b><small>' + esc(r.label) + '</small></span>' +
      (items.length ? '<span class="issue-count" aria-label="' + quantity(items.length,"folder") + '">' + count(items.length) + '</span>' : '') +
      fa("chevron-right") + '</button>' +
      (compact && open ? '<section class="issue-detail">' + issueDetails(g) + '</section>' : '') + '</div>';
  }).join("");
  const heading = '<div class="issue-list-title">' + sortButton("issues","kind","Problem") +
    sortButton("issues","count","Folders","desc") + '</div>';
  const panel = compact ? "" : '<section class="issue-detail"><div class="issue-heading"><h2>' +
    esc(active.heading) + '</h2><span>' + esc(active.r.label) + '</span></div>' + issueDetails(active) + '</section>';
  return '<div class="issue-board"><section class="issue-list" aria-label="Issues by device">' +
    heading + list + '</section>' + panel + '</div>';
}
issueCompact.addEventListener("change", () => { if (view === 3) render(); });
let chosenDevice = null, deviceGroup = -1, revealDevice = false;
let includeKnown = false;
const typeIcons = {
  Server:'<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h2M7 17.5h2"/>',
  NAS:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 7v7m4-7v7m4-7v7M8 17h.1m4 0h.1m4 0h.1"/>',
  Laptop:'<rect x="4" y="4" width="16" height="12" rx="2"/><path d="M4 16l-2 3h20l-2-3"/>',
  Desktop:'<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M12 17v4m-5 0h10"/>',
  Computer:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m6 9 3 3-3 3m6 0h4"/>',
  Phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18.5h2"/>',
  Tablet:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M12 18.5h.1"/>',
  Unknown:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2m0 3h.1"/>'
};
const types = Object.keys(typeIcons);
const typeKey = "syncthing-observatory.local-device-types";
function loadTypes() {
  try {
    const saved = JSON.parse(localStorage.getItem(typeKey));
    return new Map(Object.entries(saved || {}).filter(([,type]) => types.includes(type)));
  } catch { return new Map(); }
}
let overrides = loadTypes(), savingType = null, typeError = null;
function typeMode() {
  return reports[0]?.typeMode || "local";
}
function classify(item) {
  const manual = typeMode() === "local" && overrides.get(item.id);
  if (manual) return {type:manual, origin:"This browser"};
  const shared = reports[0]?.sharedTypes?.[item.id];
  if (types.includes(shared)) return {type:shared, origin:"Shared"};
  const detected = item.report?.data.hardwareType;
  if (types.includes(detected)) return {type:detected, origin:"Detected"};
  const patterns = [
    ["Tablet", /\b(tablet|ipad\w*|galaxy tab)\b/],
    ["Phone", /\b(phone|iphone\w*|smartphone|pixel *(?:[0-9]\w*|fold)|galaxy [asz]\d+\w*)\b/],
    ["NAS", /\b(nas|diskstation|truenas|qnap|synology)\b/],
    ["Laptop", /\b(notebook|laptop|macbook\w*|thinkpad\w*|chromebook|elitebook)\b/],
    ["Desktop", /\b(desktop|imac|mac mini|workstation)\b/],
    ["Server", /\b(server|vps|homeserver|fileserver)\b/],
    ["Computer", /\bpc\b/]
  ];
  const names = [...item.names].join(" ").replaceAll("_"," ").toLowerCase();
  const guesses = patterns.filter(([,pattern]) => pattern.test(names));
  return guesses.length === 1 ? {type:guesses[0][0],origin:"Estimated"} : {type:"Unknown",origin:"Unclassified"};
}
function typeEditor(item) {
  const mode = typeMode();
  const choice = mode === "local" ? overrides.get(item.id) : reports[0]?.sharedTypes?.[item.id];
  const scope = mode === "shared" ? "Applies to swarm" : "This browser only";
  const note = mode === "unavailable" ? "Share unavailable" :
    savingType === item.id ? "Saving…" : typeError?.id === item.id ? typeError.message :
    (choice ? "" : item.type + " · " + item.origin + " · ") + scope;
  return '<label class="type-picker">Device type<select data-type-id="' + esc(item.id) +
    '" data-mode="' + mode + '"' + (savingType || mode === "unavailable" ? " disabled" : "") + '>' +
    '<option value="">Automatic</option>' + types.map(type => '<option' +
      (choice === type ? " selected" : "") + '>' + type + '</option>').join("") +
    '</select></label><small>' + note + '</small>';
}
const versionKey = "syncthing-observatory.versions";
const versionHistory = new Map();
try {
  for (const [id,entry] of Object.entries(JSON.parse(localStorage.getItem(versionKey) || "{}"))) {
    if (typeof entry?.value === "string" && Number.isFinite(entry.at)) versionHistory.set(id,entry);
  }
} catch { /* Continue with observations from this page. */ }
function rememberVersions() {
  let changed = false;
  for (const r of reports) {
    if (!r.data || r.error) continue;
    for (const [id,value] of Object.entries(r.data.versions || {})) {
      if (!value || (id !== r.data.id && !r.data.links[id])) continue;
      const previous = versionHistory.get(id);
      if (previous && previous.at >= r.updated) continue;
      versionHistory.set(id, {value, at:r.updated});
      changed = true;
    }
  }
  if (changed) {
    try { localStorage.setItem(versionKey,JSON.stringify(Object.fromEntries(versionHistory))); }
    catch { /* History remains available until reload. */ }
  }
}
function versionFor(id) {
  const sources = reports.filter(r => r.data?.versions?.[id] && !stale(r) &&
    (r.data.id === id || r.data.links[id]));
  const source = sources.find(r => r.data.id === id) || sources.sort((a,b) => b.updated-a.updated)[0];
  if (source) return {value:source.data.versions[id], last:false};
  const previous = versionHistory.get(id);
  return {value:previous?.value || "", last:!!previous};
}
function versionText(item) {
  const {value,last} = item.version;
  return !value ? "Version unknown" : (last ? "Last seen · " : "") + value;
}
function swarmGraph(known, {selected, showInactive, showMatches, filter, compact} = {}) {
  const links = new Map(), adjacent = new Set();
  for (const r of reports) {
    if (!r.data || stale(r)) continue;
    const from = r.data.id;
    for (const to of Object.keys(r.data.names)) {
      if (from === to || !known.has(to)) continue;
      const live = r.data.links[to];
      const incident = from === selected?.id || to === selected?.id;
      if (!live && !(incident && (showInactive || (!selected.report && !selected.links.length)))) continue;
      const key = JSON.stringify([from,to].sort());
      if (!links.has(key) || live) links.set(key,{from,to,live,incident});
      if (incident) adjacent.add(from === selected.id ? to : from);
    }
  }
  const all = [...known.values()].sort((a,b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
  const sources = all.filter(x => x.report);
  const peers = all.filter(x => !x.report && x.links.length);
  const quiet = all.filter(x => !x.report && !x.links.length &&
    (showInactive || x === selected || (showMatches && filter.has(x.id))));
  const positions = new Map();
  const width = Math.max(1000,Math.ceil(peers.length/2)*148,sources.length*110);
  const height = Math.max(444,Math.ceil(peers.length/2)*77,sources.length*70);
  const centerY = compact ? height/2 : height/2-9;
  function orbit(group,rx,ry,angle) {
    group.forEach((item,i) => {
      const theta = angle + 2*Math.PI*i/group.length;
      positions.set(item.id,[width/2+rx*Math.cos(theta),centerY+ry*Math.sin(theta)]);
    });
  }
  if (sources.length === 1) positions.set(sources[0].id,[width/2,centerY]);
  else orbit(sources,width*(compact ? .18 : .155),height*.195,sources.length === 2 ? Math.PI : -Math.PI/2);
  // Stagger the outer ring so the larger preview icons clear the inner ring.
  if (compact) {
    const angle = peers.length < 2 ? 0 : -Math.PI/2 + Math.PI/peers.length;
    const rx = width * (peers.length === 4 ? .52 : .4);
    orbit(peers,rx,height/2-52,angle);
  } else orbit(peers,width/2-99,height/2-47,-Math.PI/2);
  const columns = Math.floor(width/166);
  quiet.forEach((item,i) => positions.set(item.id,
    [(i%columns+.5)*width/columns,height+44+Math.floor(i/columns)*78]));
  const fullHeight = height+Math.ceil(quiet.length/columns)*78+(quiet.length ? 18 : 0);
  const edges = [...links.values()].sort((a,b) => Number(a.incident)-Number(b.incident));
  const live = edges.filter(link => link.live && (!selected || link.incident)).length;
  const paths = edges.map(({from,to,live,incident}) => {
    if (!positions.has(from) || !positions.has(to)) return "";
    const [x,y] = positions.get(from), [u,v] = positions.get(to);
    const bend = (known.get(from).report && known.get(to).report) ? 0 : Math.abs(u-x) > width*.42 ? .26 : .115;
    const path = 'M' + x + ' ' + y + ' Q' + ((x+u)/2+(y-v)*bend) + ' ' +
      ((y+v)/2+(u-x)*bend) + ' ' + u + ' ' + v;
    const dim = selected ? !incident : filter && !filter.has(from) && !filter.has(to);
    return '<path class="wire' + (dim ? ' faint' : incident ? ' linked' : '') +
      (live ? '' : ' configured') + '" d="' + path + '"/>';
  }).join("");
  return {all, positions, paths, width, fullHeight, live, edges, adjacent};
}
function swarmPreview() {
  const known = swarmDevices();
  if (!known.size) return {html:"",devices:0};
  const {positions, paths, width, fullHeight, live} = swarmGraph(known, {compact:true});
  const dense = positions.size > 12 || width > 1000;
  const nodes = [...positions].map(([id,[x,y]]) => {
    const item = known.get(id);
    const direct = !!item.report;
    const r = dense ? (direct ? 26 : 20) : (direct ? 37 : 31);
    const icon = !dense && item.type !== "Unknown" ?
      '<g transform="scale(2) translate(-10.5 -10.5)">' + deviceIcon(item.type) + '</g>' : '';
    return '<g transform="translate(' + x + ' ' + y + ')" class="vertex' +
      (direct ? ' direct health-' + health.get(item.report).tone : '') + (direct && stale(item.report) ? ' quiet' : '') +
      '"><circle class="halo" r="' + (r+8) + '"/><circle class="core" r="' + r + '"/>' + icon + '</g>';
  }).join("");
  const state = swarmHealth();
  const summary = quantity(positions.size,"device") + " · " + quantity(live,"live connection");
  const html = '<a class="swarm-preview" href="#devices" aria-label="Open swarm in Devices, ' + state.label + ', ' + summary + '">' +
    '<svg class="mini-map" viewBox="0 0 ' + width + ' ' + fullHeight + '" aria-hidden="true">' +
    paths + nodes + '</svg></a>';
  return {html, devices:positions.size};
}
function swarm(known, visible) {
  const selected = known.get(chosenDevice);
  const filter = new Set(visible.map(item => item.id));
  const showMatches = deviceGroup === 2 || $("input").value.trim();
  const {all, positions, paths, width, fullHeight, live, edges, adjacent} =
    swarmGraph(known, {selected, showInactive:includeKnown, showMatches, filter});
  function priority(item) {
    if (!selected) return Number(filter.has(item.id));
    return item === selected ? 2 : Number(adjacent.has(item.id));
  }
  const nodes = all.filter(item => positions.has(item.id)).sort((a,b) => priority(a)-priority(b)).map(item => {
    const [x,y] = positions.get(item.id);
    const direct = !!item.report;
    const r = direct ? 21 : 15;
    const state = health.get(item.report);
    const description = esc(versionText(item)) + (state ? ' · ' + state.label : '');
    const inactive = direct ? stale(item.report) : !item.links.length;
    const label = item.name.length > 21 ? item.name.slice(0,19) + '…' : item.name;
    const span = Math.min(163, Math.max(56, label.length*7.7+16));
    const name = esc(item.name);
    return '<g transform="translate(' + x + ' ' + y + ')" class="vertex' +
      (direct ? ' direct health-' + state.tone : '') + (inactive ? ' quiet' : '') + (!priority(item) ? ' faint' : '') +
      '" role="button" tabindex="0" data-device="' + esc(item.id) + '" aria-pressed="' +
      (selected === item) + '" aria-label="' + name + ', ' + item.type + ', ' + item.origin + ', ' +
      description + '"><title>' + name + ' · ' + item.type + ' · ' + item.origin +
      ' · ' + description + ' · ' + esc(item.id.slice(0,7)) +
      '</title><circle class="halo" r="' + (r+5) + '"/><circle class="core" r="' + r + '"/>' +
      '<svg x="-10.5" y="-10.5" width="21" height="21">' + deviceIcon(item.type) + '</svg>' +
      '<rect x="' + (-span/2) + '" y="' + (r+4) + '" width="' + span + '" height="21" rx="6"/>' +
      '<text y="' + (r+19) + '" text-anchor="middle">' + esc(label) + '</text></g>';
  }).join("");
  return '<section class="swarm" aria-label="Swarm connections"><div class="swarm-top"><div>' +
    (selected ? '<h2>' + esc(selected.name) + '</h2><span>' + esc(versionText(selected)) + '</span>' : '') +
    '<span>' + quantity(live,"live connection") + '</span></div><div>' +
    (selected ? typeEditor(selected) + '<button data-reset>' + fa("arrow-rotate-left") + 'Show all</button>' : '') +
    '<button data-known aria-pressed="' + includeKnown + '">' + fa(includeKnown ? "eye" : "eye-slash") + 'Include inactive peers</button></div></div>' +
    '<div class="network"><svg width="' + width + '" viewBox="0 0 ' + width + ' ' + fullHeight + '" aria-label="Select a device to highlight its connections">' +
    paths + nodes + '</svg></div><div class="map-key"><span>Direct report</span><span>Peer</span>' +
    '<span>Live connection</span>' + (edges.some(edge => !edge.live) ? '<span>Configured only</span>' : '') +
    healthLabel(swarmHealth()) + '</div></section>';
}
const deviceIcon = type => '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  typeIcons[type] + '</svg>';
function deviceId(id) {
  return '<span class="id-prefix" title="' + esc(id) + '">' + esc(id.slice(0,7)) +
    '<button type="button" class="copy-id" data-copy-id="' + esc(id) +
    '" title="Copy full device ID" aria-label="Copy full Syncthing device ID">' +
    '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">' +
    '<rect x="5.5" y="5.5" width="9" height="9" rx="1.5"/><path d="M10.5 3.5V3A1.5 1.5 0 0 0 9 1.5H3A1.5 1.5 0 0 0 1.5 3v6A1.5 1.5 0 0 0 3 10.5h.5"/></svg>' +
    checkmark + '</button><span class="sr-only" role="status"></span></span>';
}
// Plain HTTP on a private network may have no Clipboard API.
function copySelection(id) {
  const field = document.createElement("textarea");
  field.className = "sr-only";
  field.readOnly = true;
  field.value = id;
  const previous = document.activeElement;
  document.body.append(field);
  try {
    field.focus({preventScroll:true});
    field.select();
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
    previous?.focus({preventScroll:true});
  }
}
async function copyDeviceId(id) {
  let copied = false;
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(id);
      copied = true;
    } catch { /* Try selection-based copying below. */ }
  }
  if (!copied && !copySelection(id)) {
    window.prompt("Copy the full Syncthing device ID",id);
    return;
  }
  const button = $(".copy-id");
  if (button?.dataset.copyId !== id) return;
  button.classList.add("copied");
  button.nextElementSibling.textContent = "Device ID copied";
  setTimeout(() => {
    button.classList.remove("copied");
    button.nextElementSibling.textContent = "";
  },1500);
}
function observatoryVersion(item) {
  const report = item.report;
  if (!report) return "No report";
  const version = report.data.observatoryVersion;
  if (!version) return "Version not reported";
  return (stale(report) ? "Last seen · " : "") + "v" + version;
}
function devicePanel(item) {
  const {id,report,folders} = item;
  const direct = !!report;
  const state = health.get(report);
  const icon = '<span class="device-icon' + (state ? ' health-' + state.tone : '') + '">' +
    deviceIcon(item.type) + (state ? '<span class="sr-only">' + esc(state.label) + '</span>' : '') + '</span>';
  const identity = '<div class="identity">' + icon + '<div><h2>' + esc(item.name) + '</h2><p>' +
    item.type + ' · ' + (direct ? (stale(report) ? "Last report " : "Direct report · ") + relativeTime(report.updated) :
    item.links.length ? "Connected peer" : "No connection observed") +
    '</p><div class="device-versions"><p class="device-version">Syncthing ' + esc(versionText(item)) + '</p>' +
    '<p class="device-version">Observatory ' + esc(observatoryVersion(item)) + '</p></div></div></div>';
  const links = direct ? Object.entries(report.data.links).filter(([,on]) => on).map(([peer]) =>
    reports.find(r => r.data?.id === peer)?.label || report.data.names[peer] || peer.slice(0,7)) : item.links;
  const summary = direct ? (stale(report) ? "Last observed connections" : "Connected peers") :
    links.length ? "Connected to" : "Known to";
  const partners = direct || links.length ? links : item.seen;
  const connections = '<div class="routes"><h3>' + fa("circle-nodes") + summary + '</h3><div>' +
    (partners.map(name => '<span>' + esc(name) + '</span>').join("") || "None reported") + '</div></div>';
  const scope = direct ? "device-shares" : "peer-shares";
  const shared = rows.filter(row => folders.has(row.id)).map(row => {
    const f = report?.data.folders[row.id];
    const notes = [];
    let estimate = null;
    if (!direct) for (const r of reports) {
      const peer = r.data?.folders[row.id]?.peers[id];
      if (!peer || stale(r) || !r.data.links[id] || peer.remoteState !== "valid" || peer.completion == null) continue;
      estimate = Math.min(estimate ?? Infinity, peer.completion);
      notes.push(esc(r.label) + ' ' + Math.floor(peer.completion*100)/100 + '%');
    }
    return {row,f,notes,estimate};
  });
  const shares = sorted(scope, shared, {
    name:x => x.row.name, size:x => x.f?.localBytes, estimate:x => x.estimate,
    status:x => x.f && !stale(report) ? statusParts(x.f)[0] : null
  }).map(({row,f,notes}) => {
    return '<div class="device-share"><div>' + pinButton(row) + folder(row) + '</div>' +
      (f ? '<span>' + bytes(f.localBytes) + '</span>' + (stale(report) ? statusMark("Stale") : status(f)) :
        '<small>' + (notes.join(" · ") || "No estimate") + '</small>') + '</div>';
  }).join("");
  return '<section class="device-profile" tabindex="-1"><div class="device-heading">' + identity +
    deviceId(id) + '</div>' +
    connections + '<div class="device-folders"><div class="line">' +
    sortButton(scope,"name","Shared folders (" + count(folders.size) + ")") +
    (direct ? sortButton(scope,"size","Local index","desc") + sortButton(scope,"status","Status") :
      sortButton(scope,"estimate","Lowest estimate")) + '</div>' +
    (shares || empty("No shared folders reported.")) + '</div></section>';
}
function swarmDevices() {
  const known = new Map();
  function device(id, name) {
    if (!known.has(id)) known.set(id, {id, names:new Set(), links:[], seen:[], folders:new Set()});
    const item = known.get(id);
    if (name) item.names.add(name);
    return item;
  }
  for (const r of reports) {
    if (!r.data) continue;
    const d = r.data;
    device(d.id, r.label).report = r;
    for (const [id,name] of Object.entries(d.names)) {
      const peer = device(id, name);
      if (id === d.id || stale(r)) continue;
      peer.seen.push(r.label);
      if (d.links[id]) peer.links.push(r.label);
    }
    for (const [id,f] of entries(r)) {
      for (const member of [d.id, ...Object.keys(f.peers)]) device(member).folders.add(id);
    }
  }
  for (const item of known.values()) {
    item.name = item.report?.label || [...item.names][0] || item.id.slice(0,7);
    Object.assign(item, classify(item));
  }
  return known;
}
function devices() {
  const known = swarmDevices();
  const groups = [[],[],[]];
  for (const item of known.values()) {
    const labels = [...item.folders].map(id => rows.find(row => row.id === id)?.name);
    item.version = versionFor(item.id);
    if (!matches(...item.names, item.id, item.type, versionText(item), observatoryVersion(item), ...labels)) continue;
    groups[item.report ? 0 : item.links.length ? 1 : 2].push(item);
  }
  const headings = ["Direct reports", "Connected peers", "Other known peers"];
  groups.forEach(group => group.sort((a,b) => a.name.localeCompare(b.name)));
  const visible = deviceGroup < 0 ? groups.flat() : groups[deviceGroup];
  const current = visible.find(item => item.id === chosenDevice) || visible[0];
  if (chosenDevice && !known.has(chosenDevice) && location.hash.startsWith("#devices/"))
    return reports.length ? '<p class="empty">Device unavailable. <button data-reset>Show all devices</button></p>' :
      empty("Waiting for device reports…");
  const filters = ["All", "Direct", "Connected peers", "Other peers"].map((label,i) =>
    '<button data-group="' + (i-1) + '" aria-pressed="' + (deviceGroup === i-1) + '">' +
    label + ' <b>' + (i ? groups[i-1].length : groups.flat().length) + '</b></button>').join("");
  const roster = groups.map((group,i) => {
    if (!group.length || (deviceGroup >= 0 && deviceGroup !== i)) return "";
    return '<section><h3>' + headings[i] + '</h3>' + group.map(item => {
      const state = item.report && stale(item.report) ? "old" : i === 2 ? "away" : "on";
      return '<button data-device="' + esc(item.id) + '" aria-pressed="' + (current === item) + '">' +
        '<span class="roster-icon">' + deviceIcon(item.type) + '<i class="presence ' + state + '"></i></span><span>' + esc(item.name) +
        '<small>' + item.type + (item.origin === "Estimated" ? "?" : "") + ' · ' + esc(item.id.slice(0,7)) +
        '</small></span><span class="roster-details"><span class="device-version' +
        (item.version.last || !item.version.value ? ' muted' : '') + '">' + esc(versionText(item)) +
        '</span><b title="Shared folders">' + fa("folder") +
        item.folders.size + '</b></span></button>';
    }).join("") + '</section>';
  }).join("");
  return (known.size ? swarm(known,visible) : '') + '<div class="device-filter">' + filters + '</div>' + (current ?
    '<div class="directory"><div class="roster">' + roster + '</div>' + devicePanel(current) + '</div>' :
    empty("No devices match this filter."));
}
// A device contributes at most one copy per folder. Its own report takes precedence.
const copyTarget = 3;
let copyFilter = "all", lostDevice = "", expandedCopy = null;
function copyReason(r, f) {
  if (!Number.isFinite(r.updated) || stale(r)) return "Stale report";
  if (f.issue) return f.issue;
  if (f.state === "paused") return "Paused";
  if (f.state === "scanning") return "Scanning";
  if (f.state === "sync-preparing") return "Preparing";
  if (f.state?.startsWith("sync")) return "Syncing";
  if (f.state !== "idle") return "Status unavailable";
  if (f.pullErrors) return "Transfer errors";
  if (f.needDeletes) return "Pending deletions";
  if (f.needBytes || f.needFiles || f.needTotalItems) return "Incomplete";
  if (![f.localFiles, f.globalFiles, f.localBytes, f.globalBytes, f.needBytes, f.needFiles,
    f.needTotalItems, f.needDeletes, f.pullErrors].every(n => Number.isSafeInteger(n) && n >= 0))
    return "Incomplete report";
  if (!f.volume || !r.data.volumes[f.volume]) return "Disk unavailable";
  if (f.mode === "receiveencrypted") return "Encrypted replica";
  if (f.globalFiles !== f.localFiles || f.globalBytes !== f.localBytes) return "Index mismatch";
  if (!f.localFiles) return "No files indexed";
  return "";
}
function peerState(r,f,id,p) {
  if (!r.data.links[id]) return "Not connected";
  if (f.state === "paused") return "Source folder paused";
  if (p.remoteState === "paused") return "Folder paused";
  if (p.remoteState === "notSharing") return "Not sharing back";
  if (p.remoteState !== "valid") return "Connected · folder status unavailable";
  if (!Number.isFinite(p.completion)) return "Sharing · estimate unavailable";
  const details = [Math.floor(p.completion*100)/100 + "% (est.)"];
  if (p.needBytes > 0) details.push(bytes(p.needBytes) + " left");
  if (p.needItems > 0) details.push(quantity(p.needItems,"item") + " pending");
  if (p.needDeletes > 0) details.push(quantity(p.needDeletes,"deletion"));
  return details.join(" · ");
}
function peerObservations(id,observations) {
  const groups = new Map();
  for (const {r,f,p} of observations) {
    const state = peerState(r,f,id,p);
    if (!groups.has(state)) groups.set(state,[]);
    groups.get(state).push(r.label);
  }
  const lines = [...groups].map(([state,labels]) => {
    const via = state === "Not connected" ? " to " : state === "Not sharing back" ? " with " : " · via ";
    return esc(state) + via + labels.map(esc).join(", ");
  });
  const local = reports.find(r => r.local && r.data && !stale(r));
  const seen = Date.parse(local?.data.lastSeen?.[id]);
  if (groups.has("Not connected") && seen > 0 && seen <= Date.now()) {
    lines.push("Last seen by " + esc(local.label) + " · " + relativeTime(seen / 1000));
  }
  return lines;
}
function completeEstimate({r,f,p}) {
  return Number.isFinite(r.updated) && f.state !== "paused" &&
    Number.isSafeInteger(f.globalFiles) && f.globalFiles > 0 && Number.isSafeInteger(f.globalBytes) &&
    p.remoteState === "valid" && p.completion === 100 &&
    p.needBytes === 0 && p.needItems === 0 && p.needDeletes === 0;
}
function coverage(row) {
  const sources = new Map(), peers = new Map(), totals = new Set();
  for (const r of reports) {
    const id = r.data?.id, f = r.data?.folders[row.id];
    if (!id || !f) continue;
    const previous = sources.get(id);
    if (previous && previous.r.updated >= r.updated) continue;
    sources.set(id, {id,name:r.label,r,f,reason:copyReason(r,f)});
  }
  for (const {r,f} of sources.values()) {
    if (stale(r)) continue;
    if (f.globalFiles != null && f.globalBytes != null) totals.add(f.globalFiles + "/" + f.globalBytes);
    for (const [id,p] of Object.entries(f.peers)) {
      if (sources.has(id)) continue;
      const name = r.data.names[id] || id.slice(0,7);
      if (!peers.has(id)) peers.set(id,{id,name,observations:[]});
      peers.get(id).observations.push({r,f,p});
    }
  }
  const direct = [...sources.values()];
  const differs = totals.size > 1;
  const estimated = [], unconfirmed = [];
  for (const peer of peers.values()) {
    const connected = peer.observations.filter(({r}) => r.data.links[peer.id]);
    // Offline observers cannot corroborate or contradict a live observation.
    if (connected.length) peer.observations = connected;
    if (!differs && connected.length && connected.every(completeEstimate)) estimated.push(peer);
    else unconfirmed.push(peer);
  }
  const copies = [...direct.filter(d => !d.reason), ...estimated];
  const counted = copies.filter(d => d.id !== lostDevice);
  const lost = counted.length !== copies.length;
  const n = counted.length;
  const estimates = estimated.filter(d => d.id !== lostDevice).length;
  const problems = [...new Set(direct.map(d => d.reason).filter(Boolean))];
  const check = differs || problems.length > 0;
  return {row,direct,estimated,unconfirmed,counted,n,estimates,lost,differs,problems,check};
}
function copyDetails(c) {
  const sources = c.direct.map(({id,r,f,reason}) => {
    const excluded = id === lostDevice;
    const disk = r.data.volumes[f.volume];
    const info = [disk ? volumeName(disk) : "", f.localFiles != null ? count(f.localFiles) + " files" : "",
      f.localBytes != null ? bytes(f.localBytes) : "", f.needBytes ? bytes(f.needBytes) + " pending" : "",
      r.updated ? relativeTime(r.updated) : ""].filter(Boolean).join(" · ");
    const totals = (c.differs || reason === "Index mismatch") && f.globalFiles != null && f.globalBytes != null ?
      '<small>Global index · ' + quantity(f.globalFiles,"file") + ' · ' + quantity(f.globalBytes,"byte") + '</small>' : "";
    return '<div class="copy-source"><div><b>' + esc(r.label) + '</b><small>' + info + '</small>' + totals + '</div>' +
      (excluded && !reason ? statusMark("Excluded in preview") : status(f,reason)) + '</div>';
  }).join("");
  const estimates = c.estimated.map(({id,name,observations}) => {
    const via = observations.map(({r}) => esc(r.label)).join(", ");
    return '<div class="copy-source"><div><b>' + esc(name) + '</b><small>Via ' + via + '</small></div>' +
      (id === lostDevice ? statusMark("Excluded in preview") : statusMark("100% (est.)","good")) + '</div>';
  }).join("");
  const peers = c.unconfirmed.map(({id,name,observations}) =>
    '<div class="copy-source"><div><b>' + esc(name) + '</b><small>' +
    peerObservations(id,observations).join("<br>") + '</small></div></div>').join("");
  return '<div class="copy-detail">' +
    '<div class="copy-evidence"><section><h3>Device reports</h3>' + sources + estimates + '</section>' +
    (peers ? '<section><h3>Unconfirmed peers</h3>' + peers + '</section>' : "") + '</div>' +
    '<button class="copy-compare" data-index="' + c.row.index + '" data-copy-key="compare-' + esc(c.row.id) +
    '">Compare folder details</button></div>';
}
function copyNotes(c) {
  const notes = [];
  if (c.lost) notes.push(c.n ? "One fewer copy" : "Would lose last known copy");
  if (c.differs) notes.push("Totals differ");
  notes.push(...c.problems);
  if (c.estimates) notes.push(count(c.estimates) + " estimated");
  if (c.unconfirmed.length) notes.push(quantity(c.unconfirmed.length,"peer") + " unconfirmed");
  if (!notes.length) notes.push(c.n === 1 ? "Single copy" : c.n < copyTarget ? "Two copies" : "Target reached");
  return notes;
}
function copyLabel({n,estimates}) {
  if (!n) return "No confirmed current copy";
  return count(n) + (n === 1 ? " copy" : " copies") +
    (estimates ? " · " + count(n-estimates) + " direct, " + count(estimates) + " estimated" : " · direct");
}
function copyDrive(kind) {
  const icon = kind === "estimated" ?
    '<svg class="fa" width="1em" height="1em" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7">' +
      '<rect x="2" y="2" width="16" height="16" rx="2.5"/><path d="M2 11h16M10 14.5h1.7m1.6 0H15"/></svg>' :
    fa("hard-drive");
  return '<i class="' + kind + '">' + icon + '</i>';
}
function copyRow(c) {
  const {row,n,counted} = c;
  const open = expandedCopy === row.id;
  const notes = copyNotes(c);
  const primary = notes.shift();
  const names = counted.map(d => esc(d.name)).join(", ");
  const tone = copyBand(c);
  const drives = Array.from({length:copyTarget},(_,i) =>
    copyDrive(i >= n ? "vacant" : i < n-c.estimates ? "filled" : "estimated")).join("");
  return '<div class="copy-entry ' + tone + '"><button class="copy-row" aria-expanded="' + open +
    '" data-copy-key="row-' + esc(row.id) + '" data-copy-row="' + esc(row.id) + '">' +
    '<span class="copy-folder">' + fa(open ? "folder-open" : "folder") + '<b>' + esc(row.name) + '</b></span>' +
    '<span class="copy-size">' + (row.size == null ? "Size unknown" : bytes(row.size)) + '</span>' +
    '<span class="copy-score" role="img" aria-label="' + copyLabel(c) + '" title="' + copyLabel(c) + '"><b>' + count(n) +
    '</b>' + drives + '</span>' +
    '<span class="copy-names">' + (names || "Unconfirmed") + '</span>' +
    '<span class="copy-note">' + (c.check || (c.lost && !n) ? fa("triangle-exclamation") : "") +
    esc(primary) + (notes.length ? ' <small>+' + count(notes.length) + ' more</small>' : '') + '</span>' +
    fa("chevron-right") + '</button>' + (open ? copyDetails(c) : "") + '</div>';
}
const copyBands = [
  ["zero","Unconfirmed"], ["one","1 copy"], ["two","2 copies"], ["three",copyTarget + "+ copies"]
];
const copyBand = c => copyBands[Math.min(c.n,copyTarget)][0];
function copySummary(all) {
  function filter(key,content) {
    return '<button data-copy-filter="' + key + '" data-copy-key="filter-' + key +
      '" aria-pressed="' + (copyFilter === key) + '">' + content + '</button>';
  }
  const groups = new Map(copyBands.map(([key]) => [key,[]]));
  for (const c of all) groups.get(copyBand(c)).push(c);
  const bands = copyBands.map(([key,label]) => {
    const group = groups.get(key);
    const heading = filter(key,'<b>' + label + '</b><span>' + quantity(group.length,"folder") + '</span>');
    const folders = group.map(c => {
      const {row} = c;
      const description = esc(row.name) + " · " + copyLabel(c);
      return '<button data-copy-jump="' + esc(row.id) + '" data-band="' + key + '" data-copy-key="jump-' + esc(row.id) +
        '" title="' + description + '" aria-label="' + description + '">' +
        fa(expandedCopy === row.id ? "folder-open" : "folder") + '</button>';
    }).join("");
    return '<div class="copy-band ' + key + '">' + heading + '<div class="folder-map">' + folders + '</div></div>';
  }).join("");
  const summary = all.length ? '<section class="copy-summary" aria-label="Folders by current copy count">' +
    bands + '</section>' : "";
  const checks = all.filter(c => c.check);
  const lost = all.filter(c => c.lost && !c.n);
  const tools = '<div class="copy-filters">' +
    filter("all",fa("folder") + 'All folders <b>' + count(all.length) + '</b>') +
    filter("check",fa("triangle-exclamation") + 'Needs review <b>' + count(checks.length) + '</b>') +
    (lostDevice ? filter("lost",fa("eye-slash") + 'Newly at zero <b>' + count(lost.length) + '</b>') : "") +
    (all.some(c => c.estimates) ? '<span class="copy-key">' + copyDrive("filled") + 'Direct ' +
      copyDrive("estimated") + 'Estimated</span>' : "") + '</div>';
  const visible = groups.get(copyFilter) || (copyFilter === "check" ? checks : copyFilter === "lost" ? lost : all);
  return {summary,tools,visible,lost:lost.length};
}
function redundancy(filtered) {
  const select = $("#loss-device");
  const devices = new Map(reports.filter(r => r.data).map(r => [r.data.id,r.label]));
  const coverageByRow = new Map();
  for (const row of rows) {
    const c = coverage(row);
    coverageByRow.set(row,c);
    for (const peer of c.estimated) if (!devices.has(peer.id)) devices.set(peer.id,peer.name);
  }
  const deviceOptions = [...devices].map(([id,name]) =>
    '<option value="' + esc(id) + '">' + esc(name) + '</option>').join("");
  const options = '<option value="">Off</option>' + deviceOptions;
  if (select.innerHTML !== options) {
    select.innerHTML = options;
    if (lostDevice && !devices.has(lostDevice)) {
      lostDevice = "";
      copyFilter = "all";
    }
    select.value = lostDevice;
  }
  if (!rows.length) return empty(disconnected ? "Observatory disconnected." : "Waiting for folder reports…");
  const all = filtered.map(row => coverageByRow.get(row)).sort((a,b) => a.n-b.n || Number(b.lost)-Number(a.lost) ||
    Number(b.check)-Number(a.check) || (b.row.size || 0)-(a.row.size || 0));
  const {summary,tools,visible,lost} = copySummary(all);
  const ordered = sorted("copies",visible,{
    folder:c => c.row.name, size:c => c.row.size, copies:c => c.n,
    device:c => c.counted.map(d => d.name).join(", ") || null,
    note:c => copyNotes(c)[0]
  });
  const header = '<div class="copy-head">' + sortButton("copies","folder","Folder") +
    sortButton("copies","size","Size","desc") + sortButton("copies","copies","Copies") +
    sortButton("copies","device","Current on") + sortButton("copies","note","Status") + '</div>';
  const preview = lostDevice ? '<div class="loss-result">' + fa("eye-slash") + '<b>Without ' + esc(select.selectedOptions[0].textContent) +
    '</b>, ' + quantity(lost,"folder") + ($("input").value.trim() ? " in this search" : "") +
    ' would lose ' + (lost === 1 ? "its" : "their") +
    ' last known copy. <button data-copy-reset data-copy-key="reset">End preview</button></div>' : "";
  return preview + summary + tools + (ordered.length ?
    '<div class="copy-list">' + header + ordered.map(copyRow).join("") + '</div>' :
    '<div class="issue-empty">No folders match these filters. <button data-copy-clear>Clear filters</button></div>');
}
function detail() {
  const row = rows.find(x => x.id === selected);
  if (!row) return;
  const peers = new Map(), direct = [];
  for (const r of reports) {
    const f = r.data?.folders[row.id];
    if (!f) continue;
    const reason = view === 5 && copyReason(r,f);
    direct.push('<div class="row"><div class="line"><b>' + esc(r.label) + '</b>' +
      (stale(r) ? statusMark("Stale") : status(f,reason)) + '</div><p>' +
      (r.data.volumes[f.volume] ? volumeName(r.data.volumes[f.volume]) + ' · ' : '') + esc(f.mode) +
      (f.state === "paused" ? "" : ' · ' +
       count(f.localFiles) + ' local files · ' + bytes(f.localBytes) + ' indexed · ' +
       bytes(f.needBytes) + ' needed · ' + count(f.needDeletes) + ' pending deletions') + '</p>' +
       (stale(r) ? "Last report " + relativeTime(r.updated) : progress(f)) + '</div>');
    if (stale(r)) continue;
    for (const [id,p] of Object.entries(f.peers)) {
      if (reports.some(other => other.data?.id === id && other.data.folders[row.id] && !stale(other))) continue;
      const item = peers.get(id) || {name:r.data.names[id] || id.slice(0,7), observations:[]};
      item.observations.push({r,f,p});
      peers.set(id,item);
    }
  }
  $("#detail").innerHTML = '<div class="folder-name">' + pinButton(row) +
    '<h2 id="name">' + esc(row.name) + '</h2></div><p>' + esc(row.id) +
    '</p><h3>' + fa("server") + 'Direct reports</h3>' + direct.join("") +
    '<h3>' + fa("circle-nodes") + 'Peer estimates</h3>' +
    ([...peers.entries()].map(([id,p]) => '<div class="row"><b>' + esc(p.name) + '</b> · ' +
      esc(id.slice(0,7)) + '<p>' + peerObservations(id,p.observations).join("<br>") + '</p></div>').join("") || empty("No additional peers."));
}
function focusDrive(key) {
  $('#sources [data-drive="' + CSS.escape(key) + '"]')?.focus({preventScroll:true});
}
function renderIndicators() {
  const local = reports.find(r => r.local);
  const rates = local && !stale(local) ? local.data?.rates : null;
  const speed = n => n == null ? "—" : bytes(n) + "/s";
  const down = speed(rates?.received), up = speed(rates?.sent);
  $("#offline").hidden = !disconnected;
  $("#rates").hidden = disconnected;
  $("#down").textContent = down;
  $("#up").textContent = up;
  const label = "Local sync activity" + (local ? " on " + local.label : "");
  const detail = rates ? "Download " + down + ", upload " + up : "Waiting for current readings";
  $("#rates").title = label + " · " + detail;
  $("#rates").setAttribute("aria-label", $("#rates").title);

  const total = [...health.values()].reduce((sum,state) => sum + state.count, 0);
  const waiting = !reports.length || disconnected;
  const bell = $("#bell"), counter = $("#bell b");
  counter.hidden = waiting || !total;
  counter.textContent = total > 99 ? "99+" : count(total);
  bell.title = waiting ? "Issues" : "View " + quantity(total,"issue");
  bell.setAttribute("aria-label", bell.title);
}
function overviewTitle(shown,devices) {
  if (!devices) return "Folders";
  const folders = quantity(rows.length,"folder");
  if (shown !== rows.length) return "Showing " + count(shown) + " of " + folders;
  const live = rows.length && reports.some(r => r.data && !stale(r));
  return (live ? "Syncing " : "") + folders + " across " + quantity(devices,"device");
}
function render() {
  const focused = document.activeElement;
  const focusedId = rows[focused.dataset.pin]?.id;
  health = new Map(reports.map(r => [r,reportHealth(r)]));
  renderIndicators();
  $("#sources").hidden = view !== 0;
  $("#copy-guide").hidden = view !== 5;
  const preview = view === 0 ? swarmPreview() : null;
  $("#sources").innerHTML = preview ? preview.html + reports.map(source).join("") : "";
  if (focused.matches(".swarm-preview")) $(".swarm-preview")?.focus({preventScroll:true});
  if (focused.dataset.drive) focusDrive(focused.dataset.drive);
  if (focused.matches(".source-heading a"))
    [...document.querySelectorAll(".source-heading a")].find(a => a.href === focused.href)?.focus({preventScroll:true});
  const unique = new Map();
  for (const r of reports) for (const [id,f] of entries(r)) {
    const row = unique.get(id) || {id, name:f.label, words:[], active:false, size:null};
    row.words.push(r.label, f.label, id, ...Object.keys(f.peers).map(i => r.data.names[i]));
    if (!stale(r) && isTransfer(f)) row.active = true;
    if (f.globalBytes != null && !stale(r)) row.size = Math.max(row.size || 0, f.globalBytes);
    unique.set(id,row);
  }
  const order = new Map([...pins].map((id,i) => [id, i]));
  const rank = row => order.get(row.id) ?? pins.size;
  rows = [...unique.values()].sort((a,b) =>
    rank(a)-rank(b) || b.active-a.active || a.name.localeCompare(b.name));
  rows.forEach((row,index) => row.index = index);
  const filtered = rows.filter(row => matches(...row.words));
  $("#title").textContent = preview ? overviewTitle(filtered.length,preview.devices) :
    pages[view][0].toUpperCase() + pages[view].slice(1);
  $("#all-issues").hidden = !issueDevice;
  if (issueDevice) {
    const report = reports.find(r => r.data?.id === issueDevice);
    $("#title").textContent += " · " + (report?.label || "Device unavailable");
  }
  const scroll = $(".panel")?.scrollLeft || 0;
  $("#storage-mode").hidden = view !== 1;
  const mapVisible = view === 1 && diskMap.enabled;
  $(".search").hidden = mapVisible;
  const mapScrolls = [...document.querySelectorAll(".folder-map")].map(el => el.scrollTop);
  const rosterTop = $(".roster")?.scrollTop || 0;
  const mapLeft = $(".network")?.scrollLeft;
  const mapFocus = focused.closest(".network");
  const profileTop = $(".device-profile")?.scrollTop || 0;
  if (mapVisible) diskMap.render();
  else $("#content").innerHTML = [overview, storage, activity, issues, devices, redundancy][view](filtered);
  if (view === 2 && focused.dataset.activity)
    $('[data-activity="' + CSS.escape(focused.dataset.activity) + '"]')?.focus({preventScroll:true});
  if (focused.dataset.sortScope) {
    const {sortScope,sortKey} = focused.dataset;
    $('[data-sort-scope="' + CSS.escape(sortScope) + '"][data-sort-key="' + CSS.escape(sortKey) + '"]')?.focus({preventScroll:true});
  }
  if (view === 5) document.querySelectorAll(".folder-map").forEach((el,i) => { el.scrollTop = mapScrolls[i] || 0; });
  if (view === 5 && focused.dataset.copyKey)
    $('[data-copy-key="' + CSS.escape(focused.dataset.copyKey) + '"]')?.focus({preventScroll:true});
  if (view === 3 && focused.dataset.issueFocus) {
    const key = CSS.escape(focused.dataset.issueFocus);
    $('[data-issue-focus="' + key + '"]')?.focus({preventScroll:true});
  }
  if ($(".network")) {
    const network = $(".network");
    network.scrollLeft = mapLeft ?? (network.scrollWidth-network.clientWidth)/2;
  }
  if ($(".roster")) {
    $(".roster").scrollTop = rosterTop;
    $(".device-profile").scrollTop = profileTop;
    if (revealDevice) {
      revealDevice = false;
      revealRosterRow();
      centerDeviceNode();
      const profile = $(".device-profile");
      profile.scrollTop = 0;
      profile.focus({preventScroll:true});
      (matchMedia("(max-width:680px)").matches ? profile : $(".device-filter")).scrollIntoView({block:"start"});
    }
    if (focused.dataset.copyId)
      $('[data-copy-id="' + CSS.escape(focused.dataset.copyId) + '"]')?.focus({preventScroll:true});
    if (focused.dataset.device || focused.dataset.group) {
      const attr = focused.dataset.device ? "device" : "group";
      const scope = mapFocus ? ".network " : attr === "device" ? ".roster " : "";
      $(scope + '[data-' + attr + '="' + CSS.escape(focused.dataset[attr]) + '"]')?.focus({preventScroll:true});
    }
  }
  if ($(".panel")) $(".panel").scrollLeft = scroll;
  if ($("dialog").open) detail();
  if (focusedId) {
    const index = rows.find(row => row.id === focusedId)?.index;
    const scope = $("dialog").open ? "#detail" : "#content";
    $(scope + ' [data-pin="' + index + '"]')?.focus({preventScroll:true});
  }
}
const pages = ["overview","storage","activity","issues","devices","redundancy"];
const narrowSearch = matchMedia("(max-width: 760px)");
function updateSearchPrompt() {
  const input = $("input");
  input.placeholder = (view === 5 || view === 2) && narrowSearch.matches ? "Search" : input.getAttribute("aria-label");
}
narrowSearch.addEventListener("change",updateSearchPrompt);
function selectDevice(id) {
  chosenDevice = id;
  revealDevice = false;
  if (location.hash.startsWith("#devices/"))
    history.replaceState(null, "", id ? "#devices/" + encodeURIComponent(id) : "#devices");
}
function revealRosterRow() {
  const row = $('.roster [aria-pressed=true]');
  if (row) $(".roster").scrollTop += row.getBoundingClientRect().top - $(".roster").getBoundingClientRect().top - 45;
}
function centerDeviceNode() {
  const node = $('.network [aria-pressed=true]');
  const map = $(".network");
  if (node) map.scrollLeft += node.getBoundingClientRect().left - map.getBoundingClientRect().left - map.clientWidth/2 + node.getBoundingClientRect().width/2;
}
function showPage() {
  const [page, device] = location.hash.slice(1).split("/");
  view = Math.max(0, pages.indexOf(page === "transfers" ? "activity" : page));
  issueDevice = page === "issues" && device ? device : null;
  chosenIssue = null;
  expandedCopy = null;
  copyFilter = "all";
  lostDevice = "";
  $("#loss-device").value = "";
  $("main").classList.toggle("copies-view", view === 5);
  $("main").classList.toggle("activity-view", view === 2);
  $("main").classList.toggle("issues-view", view === 3);
  const prompt = view === 4 ? "Find device, version or folder" : view === 3 ? "Find a problem, folder or device" : "Find folder or device";
  $("input").setAttribute("aria-label",prompt);
  updateSearchPrompt();
  nav.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.page === pages[view])));
  $("input").value = "";
  const {drive, returnDrive, returnY, openSwarm, returnSwarm, returnDevice} = history.state || {};
  revealDevice = page === "devices" && !!device;
  if (view === 4 && (openSwarm || revealDevice)) {
    chosenDevice = device || null;
    deviceGroup = -1;
    includeKnown = false;
  }
  if (view === 1 && drive) diskMap.open(drive);
  render();
  if (issueDevice || (view === 1 && drive) || (view === 4 && openSwarm) ||
      document.activeElement.matches(".indicators a")) {
    ($('.volume-bar [aria-pressed=true]') || $("#title")).focus({preventScroll:true});
    window.scrollTo(0, 0);
  } else if (view === 0 && returnDevice) {
    [...document.querySelectorAll(".device-link")].find(a => a.hash === returnDevice)?.focus({preventScroll:true});
    window.scrollTo(0, returnY);
  } else if (view === 0 && returnSwarm) {
    $(".swarm-preview")?.focus({preventScroll:true});
    window.scrollTo(0, returnY);
  } else if (returnDrive && !$("#sources").hidden) {
    focusDrive(returnDrive);
    window.scrollTo(0, returnY);
  }
}
$("#sources").onclick = e => {
  const device = e.target.closest(".device-link");
  if (device || e.target.closest(".swarm-preview")) {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    history.replaceState({returnDevice:device?.hash, returnSwarm:!device, returnY:window.scrollY}, "");
    history.pushState({openSwarm:!device}, "", device?.hash || "#devices");
    showPage();
    return;
  }
  const drive = e.target.closest("[data-drive]")?.dataset.drive;
  if (!drive) return;
  history.replaceState({returnDrive:drive, returnY:window.scrollY}, "");
  history.pushState({drive}, "", "#storage");
  showPage();
};
nav.forEach(button => button.onclick = () => {
  location.hash = button.dataset.page;
});
$(".indicators").onclick = e => {
  const link = e.target.closest("a");
  if (link && link.hash === location.hash && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
    e.preventDefault();
    showPage();
  }
};
window.onhashchange = showPage;
$("#loss-device").onchange = e => {
  lostDevice = e.target.value;
  copyFilter = "all";
  expandedCopy = null;
  $("input").value = "";
  render();
  ($("[data-copy-reset]") || $("#title")).focus({preventScroll:true});
  window.scrollTo(0, 0);
};
$("input").oninput = () => {
  if (view === 3) chosenIssue = null;
  if (view === 4) selectDevice(null);
  render();
};
$("#content").onkeydown = e => {
  if (view !== 4 || e.target.matches("select")) return;
  if (e.key === "Escape") { selectDevice(null); render(); }
  if (e.target.matches(".vertex") && ["Enter"," "].includes(e.key)) {
    e.preventDefault();
    e.target.dispatchEvent(new MouseEvent("click",{bubbles:true}));
  }
};
$("#content").onchange = async e => {
  const {typeId:id, mode} = e.target.dataset;
  if (!id || savingType) return;
  if (mode !== typeMode()) return render();
  const type = e.target.value;
  typeError = null;
  if (mode === "shared") {
    savingType = id;
    render();
    try {
      const result = await fetch("/api/device-type", {
        method:"POST", headers:{"X-Observatory":"1","Content-Type":"application/json"},
        body:JSON.stringify({id,type}), signal:AbortSignal.timeout(5000)
      });
      if (!result.ok) throw Error();
      if (reports[0]?.sharedTypes) reports[0].sharedTypes[id] = type;
    } catch {
      typeError = {id,message:"Couldn’t save to share. Try again."};
    } finally {
      savingType = null;
    }
  } else if (mode === "local") {
    if (type) overrides.set(id,type);
    else overrides.delete(id);
    try {
      localStorage.setItem(typeKey,JSON.stringify(Object.fromEntries(overrides)));
    } catch {
      typeError = {id,message:"Temporary · storage unavailable"};
    }
  }
  render();
  $(".swarm [aria-pressed=true].vertex")?.focus({preventScroll:true});
};
window.addEventListener("storage", event => {
  if (event.key === typeKey || event.key === null) {
    overrides = loadTypes();
    render();
  }
});
$("#content").onclick = e => {
  const copy = e.target.closest("[data-copy-id]");
  if (copy) return copyDeviceId(copy.dataset.copyId);
  const sort = e.target.closest("[data-sort-key]");
  if (sort) {
    const {sortScope:scope, sortKey:key, sortNext:dir} = sort.dataset;
    if (dir) sortState.set(scope,{key,dir});
    else sortState.delete(scope);
    if ($(".slice-list")) $(".slice-list").scrollTop = 0;
    render();
    return;
  }
  if (view === 1 && diskMap.enabled) return diskMap.click(e);
  if (view === 5) {
    const jump = e.target.closest("[data-copy-jump]");
    if (jump) {
      expandedCopy = jump.dataset.copyJump;
      copyFilter = jump.dataset.band;
      render();
      const target = $('[data-copy-row="' + CSS.escape(expandedCopy) + '"]');
      target?.focus({preventScroll:true});
      target?.scrollIntoView({block:"start"});
      return;
    }
    const filter = e.target.closest("[data-copy-filter]") ||
      e.target.closest(".copy-band")?.querySelector("[data-copy-filter]");
    const row = e.target.closest("[data-copy-row]");
    if (filter || row) {
      if (filter) copyFilter = copyFilter === filter.dataset.copyFilter ? "all" : filter.dataset.copyFilter;
      expandedCopy = row && expandedCopy !== row.dataset.copyRow ? row.dataset.copyRow : null;
      render();
      const current = $('[data-copy-key="' + CSS.escape((row || filter).dataset.copyKey) + '"]');
      current?.focus({preventScroll:true});
      current?.scrollIntoView({block:expandedCopy && current.getBoundingClientRect().bottom > innerHeight - 180 ? "start" : "nearest"});
      return;
    }
    if (e.target.closest("[data-copy-reset]")) {
      $("#loss-device").value = "";
      $("#loss-device").dispatchEvent(new Event("change"));
      return;
    }
    if (e.target.closest("[data-copy-clear]")) {
      copyFilter = "all";
      $("input").value = "";
      $("input").focus();
      render();
      return;
    }
  }
  if (e.target.closest("[data-clear-issues]")) {
    chosenIssue = null;
    $("input").value = "";
    $("input").focus();
    render();
    return;
  }
  const pick = e.target.closest("[data-issue]");
  if (pick) {
    chosenIssue = pick.getAttribute("aria-expanded") === "true" ? "" : pick.dataset.issue;
    render();
    const current = $('[data-issue="' + CSS.escape(pick.dataset.issue) + '"]');
    current?.focus({preventScroll:true});
    if (current?.getAttribute("aria-expanded") === "true" &&
        current.getBoundingClientRect().bottom > window.innerHeight - 170)
      current.scrollIntoView({block:"start"});
    else current?.scrollIntoView({block:"nearest"});
    return;
  }
  if (e.target.closest("[data-known]")) { includeKnown = !includeKnown; render(); return; }
  if (e.target.closest("[data-reset]")) {
    selectDevice(null);
    deviceGroup = -1;
    $("input").value = "";
    render();
    return;
  }
  const peer = e.target.closest("[data-device]");
  const group = e.target.closest("[data-group]");
  const onMap = peer?.closest(".network");
  if (peer || group) {
    if (peer) selectDevice(onMap && chosenDevice === peer.dataset.device ? null : peer.dataset.device);
    if (onMap) { deviceGroup = -1; $("input").value = ""; }
    if (group) {
      selectDevice(null);
      deviceGroup = Number(group.dataset.group);
      if ($(".roster")) $(".roster").scrollTop = 0;
    }
    if ($(".device-profile")) $(".device-profile").scrollTop = 0;
    render();
    if (onMap) {
      revealRosterRow();
    } else if (peer) {
      centerDeviceNode();
      if ($(".network").getBoundingClientRect().top < 0) $(".swarm").scrollIntoView({block:"start"});
    }
    return;
  }
  const pin = e.target.closest("[data-pin]");
  if (pin) return togglePin(rows[pin.dataset.pin]);
  const button = e.target.closest("[data-index]");
  if (!button) return;
  selected = rows[button.dataset.index].id;
  detail();
  $("dialog").showModal();
  $("dialog").scrollTop = 0;
};
$("#detail").onclick = e => {
  const pin = e.target.closest("[data-pin]");
  if (pin) togglePin(rows[pin.dataset.pin]);
};
async function poll() {
  try {
    const result = await fetch("/api/snapshot", {headers:{"X-Observatory":"1"}, signal:AbortSignal.timeout(5000)});
    if (!result.ok) throw Error();
    reports = await result.json();
    rememberVersions();
    disconnected = false;
    observeTransfers();
  } catch {
    disconnected = true;
    transferHistory.clear();
  }
  if (!document.activeElement?.matches("[data-type-id]")) render();
  setTimeout(poll, 5000);
}
window.onhashchange();
poll();
