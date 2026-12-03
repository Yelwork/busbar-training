import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  BookOpen,
  ClipboardCheck,
  Award,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Flag,
  Clock,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Download,
  Printer,
  Lock,
  ShieldCheck,
  Search,
  Layers,
  Ruler,
  Zap,
  Compass,
  Wrench,
  FileCheck2,
  Info,
  ArrowRight,
  Calculator,
  Sparkles,
  Check,
  Copy,
  Eye
} from 'lucide-react';
import crowleySignUrl from './assets/crowley-yiu.png';
import christopherSignUrl from './assets/christopher-wong.png';
import companyLogoUrl from './assets/manly-tech-logo.png';

// Each attempt draws 20 questions from the 40-question bank. 18 correct is a pass.
const EXAM_DRAW_COUNT = 20;
const PASS_CORRECT_COUNT = 18;

// ============================================================================
// COMPLETE 40-QUESTION EXAM BANK (EAE E-Line KX Catalog 12 - EN / Rev 35)
// ============================================================================
const EXAM_MODULES = [
  {
    id: 1,
    en: 'Module 1: Order Code System & General Specs',
    zh: '模組一：編碼系統與基本規格'
  },
  {
    id: 2,
    en: 'Module 2: Critical BIM Modelling Rules & Connections',
    zh: '模組二：BIM 建模鐵律與接頭規範'
  },
  {
    id: 3,
    en: 'Module 3: Standard, Special & Minimum Component Lengths',
    zh: '模組三：標準與特殊最小尺寸'
  },
  {
    id: 4,
    en: 'Module 4: Expansions, Clearances, Wall Penetrations & Shafts',
    zh: '模組四：伸縮節、淨空與穿牆井道'
  },
  {
    id: 5,
    en: 'Module 5: Tap-Off Boxes, Feeder Boxes, Supports & Testing',
    zh: '模組五：分接箱、進線箱、支架與測試'
  }
];

const QUESTION_BANK = [
  // Module 1 (Q1 - Q8)
  {
    id: 1,
    moduleId: 1,
    qEn: "In the EAE E-Line KX order code `KXA 17504-B-TR41`, what does the letter `A` represent?",
    qZh: "在訂購代碼 `KXA 17504-B-TR41` 中，字母 `A` 代表什麼？",
    options: [
      { id: 'a', en: "Aluminium Conductor", zh: "鋁導體", isCorrect: true },
      { id: 'b', en: "Copper Conductor", zh: "銅導體", isCorrect: false },
      { id: 'c', en: "Air-Insulated System", zh: "空氣絕緣系統", isCorrect: false },
      { id: 'd', en: "Accessory Component", zh: "配件組件", isCorrect: false }
    ],
    expEn: "`A` denotes Aluminium conductor (400A–6000A), while `C` denotes Copper conductor (550A–6300A).",
    expZh: "`A` 代表鋁導體（400A–6000A），`C` 代表銅導體（550A–6300A）。",
    ref: "Page 10"
  },
  {
    id: 2,
    moduleId: 1,
    qEn: "What does the protection degree digit `5` indicate in E-Line KX codes, and can it be used outdoors?",
    qZh: "代碼中的防護等級數字 `5` 代表什麼？能否用於戶外？",
    options: [
      { id: 'a', en: "IP55/IP65; NOT recommended for outdoor use (use CCR series instead)", zh: "IP55/IP65；不建議用於戶外（戶外應選用 CCR 樹脂系列）", isCorrect: true },
      { id: 'b', en: "IP54; fully suitable for outdoor exposed rooftops", zh: "IP54；完全適用於戶外露天屋頂", isCorrect: false },
      { id: 'c', en: "IP68; submersible waterproof busbar", zh: "IP68；可浸水防水母線", isCorrect: false },
      { id: 'd', en: "IP20; indoor dry panel internal use only", zh: "IP20；僅限乾燥盤櫃內部使用", isCorrect: false }
    ],
    expEn: "Code `5` stands for IP55 (or IP65 upon request), and EAE explicitly notes IP65 KX is not recommended for outdoor applications—check the CR/CCR catalog instead.",
    expZh: "代碼 `5` 代表 IP55（特訂可達 IP65），但原廠明確標註不建議用於戶外，戶外應用需改用 CR/CCR 系列。",
    ref: "Page 10, 56"
  },
  {
    id: 3,
    moduleId: 1,
    qEn: "In the conductor configuration code, what is the difference between `04`, `07`, and `05`?",
    qZh: "在導體配置代碼中，`04`、`07` 與 `05` 的區別是什麼？",
    options: [
      { id: 'a', en: "04 = 4 conductors (PE via housing); 07 = 4½ conductors (50% PE); 05 = 5 full conductors (100% PE)", zh: "04 為 4 導體（外殼接地）；07 為 4½ 導體（50% PE）；05 為 5 全尺寸導體（100% PE）", isCorrect: true },
      { id: 'b', en: "04 = 400A; 07 = 700A; 05 = 500A", zh: "04 = 400A；07 = 700A；05 = 500A", isCorrect: false },
      { id: 'c', en: "04 = 3P+PE; 07 = 7-wire control; 05 = 3P+2N", zh: "04 = 3P+PE；07 = 7 芯控制線；05 = 3P+2N", isCorrect: false },
      { id: 'd', en: "They indicate the thickness of copper bars in mm", zh: "代表銅排厚度毫米數", isCorrect: false }
    ],
    expEn: "`04` provides L1, L2, L3, N + Aluminium Housing as PE; `07` adds a 50% PE bar; `05` includes a 100% full-size PE bar alongside housing.",
    expZh: "`04` 為 L1, L2, L3, N 加鋁外殼接地；`07` 增加 50% 截面 PE 排；`05` 包含 100% 全尺寸獨立 PE 排。",
    ref: "Page 10, 56"
  },
  {
    id: 4,
    moduleId: 1,
    qEn: "Which conductor configuration codes should be selected when a \"Clean Earth (CPE)\" conductor is required?",
    qZh: "當項目（如數據中心）需要「潔淨接地 (Clean Earth, CPE)」導體時，應選用哪些配置代碼？",
    options: [
      { id: 'a', en: "08 (4½ Conductors with CPE) or 09 (5 Conductors with CPE)", zh: "08（4½ 導體含 CPE）或 09（5 導體含 CPE）", isCorrect: true },
      { id: 'b', en: "03 or 04", zh: "03 或 04", isCorrect: false },
      { id: 'c', en: "01 or 02", zh: "01 或 02", isCorrect: false },
      { id: 'd', en: "10 or 11", zh: "10 或 11", isCorrect: false }
    ],
    expEn: "Codes `08` and `09` include an isolated Clean Earth (CPE) conductor configuration.",
    expZh: "代碼 `08`（4½ 導體含 CPE）與 `09`（5 導體含 CPE）專用於潔淨接地系統。",
    ref: "Page 10, 41"
  },
  {
    id: 5,
    moduleId: 1,
    qEn: "What are the maximum tap-off current ratings and installation conditions for `B` (Bolt-on) vs `P` (Plug-in) utilization types?",
    qZh: "`B` (Bolt-on) 與 `P` (Plug-in) 取電方式的最大分接電流及安裝條件為何？",
    options: [
      { id: 'a', en: "Bolt-on: up to 1000A at joints (power OFF); Plug-in: up to 630A at plug-in windows (live/ON) & up to 1000A at joints", zh: "Bolt-on：接頭處最高 1000A（須斷電）；Plug-in：插接孔最高 630A（可帶電）且接頭處最高 1000A", isCorrect: true },
      { id: 'b', en: "Both up to 1600A while energized", zh: "兩者皆可帶電取電最高 1600A", isCorrect: false },
      { id: 'c', en: "Bolt-on up to 630A; Plug-in up to 1250A", zh: "Bolt-on 最高 630A；Plug-in 最高 1250A", isCorrect: false },
      { id: 'd', en: "Plug-in busbars cannot use Bolt-on tap-off boxes at joints", zh: "Plug-in 母線的接頭處不能安裝 Bolt-on 分接箱", isCorrect: false }
    ],
    expEn: "Bolt-on tap-off boxes supply up to 1000A from joints (busbar must be de-energized). Plug-in busbars supply up to 630A from plug-in outlets without de-energizing, and up to 1000A from joints.",
    expZh: "Bolt-on 分接箱可於接頭處取電達 1000A（安裝前須斷電）；Plug-in 母線可於插接孔不斷電取電達 630A，其接頭同樣支援最高 1000A Bolt-on 取電。",
    ref: "Page 11, 56"
  },
  {
    id: 6,
    moduleId: 1,
    qEn: "What are the external mechanical impact resistance ratings (IK Code) for Bolt-on and Plug-in E-Line KX busbars?",
    qZh: "E-Line KX 的 Bolt-on 與 Plug-in 母線防機械衝擊等級（IK 代碼）分別是多少？",
    options: [
      { id: 'a', en: "Bolt-on: IK10+; Plug-in: IK08", zh: "Bolt-on 為 IK10+；Plug-in 為 IK08", isCorrect: true },
      { id: 'b', en: "Both IK05", zh: "兩者皆為 IK05", isCorrect: false },
      { id: 'c', en: "Bolt-on: IK07; Plug-in: IK10", zh: "Bolt-on 為 IK07；Plug-in 為 IK10", isCorrect: false },
      { id: 'd', en: "Both IK12", zh: "兩者皆為 IK12", isCorrect: false }
    ],
    expEn: "Per Technical Characteristics tables, Bolt-on busbar achieves IK10+ (20J+) while Plug-in busbar is rated IK08 due to plug-in window covers.",
    expZh: "根據技術規格表，Bolt-on 母線為 IK10+，而帶有插接窗蓋的 Plug-in 母線為 IK08。",
    ref: "Page 6, 8"
  },
  {
    id: 7,
    moduleId: 1,
    qEn: "Regardless of current rating, what is the standard cross-sectional flange height (side profile height) of the E-Line KX housing?",
    qZh: "無論額定電流大小（單通道、雙通道或三通道），E-Line KX 外殼側邊的標準高度是多少？",
    options: [
      { id: 'a', en: "150 mm", zh: "150 mm", isCorrect: true },
      { id: 'b', en: "100 mm", zh: "100 mm", isCorrect: false },
      { id: 'c', en: "200 mm", zh: "200 mm", isCorrect: false },
      { id: 'd', en: "250 mm", zh: "250 mm", isCorrect: false }
    ],
    expEn: "All E-Line KX busbar profiles maintain a constant housing side height of 150 mm, while width `A` varies from 77.5 mm to 732 mm by ampere rating.",
    expZh: "所有 E-Line KX 母線外殼高度固定為 150 mm，僅寬度 `A`（77.5 mm 至 732 mm）隨電流等級變化。",
    ref: "Page 11, 19, 44"
  },
  {
    id: 8,
    moduleId: 1,
    qEn: "Which international standard governs the design and type testing of E-Line KX busbar trunking systems?",
    qZh: "E-Line KX 匯流排系統依據哪一項國際標準進行設計與型式試驗認證？",
    options: [
      { id: 'a', en: "IEC 61439-6", zh: "IEC 61439-6", isCorrect: true },
      { id: 'b', en: "IEC 60364-1", zh: "IEC 60364-1", isCorrect: false },
      { id: 'c', en: "IEEE 802.3", zh: "IEEE 802.3", isCorrect: false },
      { id: 'd', en: "ISO 27001", zh: "ISO 27001", isCorrect: false }
    ],
    expEn: "Low-voltage switchgear and controlgear assemblies – Part 6: Busbar trunking systems (powerbars) is governed by IEC 61439-6.",
    expZh: "低壓成套開關設備和控制設備第 6 部分：母線槽系統（匯流排）的國際標準為 IEC 61439-6。",
    ref: "Page 2, 6, 54, 56"
  },

  // Module 2 (Q9 - Q16)
  {
    id: 9,
    moduleId: 2,
    qEn: "Why is it a CRITICAL MISTAKE to use the `Mirror` command on any EAE Busbar family in BIM/Revit?",
    qZh: "為什麼在 BIM/Revit 建模時，對匯流排元件使用「鏡像 (Mirror)」指令屬於致命錯誤？",
    options: [
      { id: 'a', en: "Conductors (N, L1, L2, L3, PE) and joint alignment pins are asymmetric; mirroring flips phase sequence and prevents physical installation", zh: "內部導體排列與防呆銷為非對稱設計，鏡像會顛倒相序並導致現場無法對接安裝", isCorrect: true },
      { id: 'b', en: "It increases the Revit file size by 50%", zh: "會令 Revit 檔案體積暴增 50%", isCorrect: false },
      { id: 'c', en: "Mirrored elements cannot be exported to IFC", zh: "鏡像元件無法匯出為 IFC 格式", isCorrect: false },
      { id: 'd', en: "It changes the housing color from RAL 7038 to black", zh: "會改變外殼塗裝顏色", isCorrect: false }
    ],
    expEn: "Busbar conductors have a strict physical sequence and single-side alignment pin; BIM modellers must NEVER mirror busbar families and must use dedicated L/R or U/D components instead.",
    expZh: "匯流排相序與接頭定位銷具方向性，鏡像會產生現實中無法組裝或相序反轉的錯誤構件，必須改用對應的左右/上下專用組件。",
    ref: "Page 5, 19, 52"
  },
  {
    id: 10,
    moduleId: 2,
    qEn: "To maintain consistent phase sequence in E-Line KX runs, where must the Neutral (`N`) bar be positioned in horizontal and vertical runs?",
    qZh: "為確保相序一致，E-Line KX 在水平走向與垂直井道走向中，中性線 (`N`) 必須分別位於哪一側？",
    options: [
      { id: 'a', en: "Bottom for horizontal lines; Left for vertical lines", zh: "水平走向位於最下方 (Bottom)；垂直走向位於最左側 (Left)", isCorrect: true },
      { id: 'b', en: "Top for horizontal lines; Right for vertical lines", zh: "水平位於最上方；垂直位於最右側", isCorrect: false },
      { id: 'c', en: "Left for horizontal lines; Bottom for vertical lines", zh: "水平位於左側；垂直位於下方", isCorrect: false },
      { id: 'd', en: "Center of the housing in all orientations", zh: "任何方向皆位於正中央", isCorrect: false }
    ],
    expEn: "Per Page 19 Vertical Shaft Application rules, the neutral bar of KX busbar shall be at the bottom for horizontal lines and on the left for vertical lines.",
    expZh: "根據手冊第 19 頁規範，KX 母線的中性排在水平母線中應位於底部，在垂直母線中應位於左側。",
    ref: "Page 19"
  },
  {
    id: 11,
    moduleId: 2,
    qEn: "Which module must be inserted when transitioning runs if the Neutral (`N`) bar cannot naturally remain at the bottom (horizontal) or left (vertical), and what is its length?",
    qZh: "當母線轉向導致中性線 (`N`) 無法維持「水平在下、垂直在左」的標準相序時，必須插入哪個組件？其標準長度是多少？",
    options: [
      { id: 'a', en: "FDM (Phase Transposition Module), length 1500 mm", zh: "FDM 相序轉換組件，長度 1500 mm", isCorrect: true },
      { id: 'b', en: "RD (Reduction Module), length 700 mm", zh: "RD 變徑組件，長度 700 mm", isCorrect: false },
      { id: 'c', en: "YDT (Horizontal Expansion), length 1500 mm", zh: "YDT 水平伸縮節，長度 1500 mm", isCorrect: false },
      { id: 'd', en: "BO (Central Feeder Box), length 500 mm", zh: "BO 中央進線箱，長度 500 mm", isCorrect: false }
    ],
    expEn: "The `FDM` Phase Transposition Module (1500 mm) transposes conductor positions to maintain standard phase orientation.",
    expZh: "必須加裝長度為 1500 mm 的 `FDM` 相序轉換組件來修正導體相序。",
    ref: "Page 19"
  },
  {
    id: 12,
    moduleId: 2,
    qEn: "What special precaution applies if Tap-Off Boxes need to be installed downstream after a Phase Transposition Module (`FDM`)?",
    qZh: "若需要在相序轉換組件 (`FDM`) 之後安裝分接箱 (Tap-Off Boxes)，必須遵守什麼規定？",
    options: [
      { id: 'a', en: "Advance approval must be obtained from the EAE customer representative", zh: "必須事先向原廠客戶代表取得批准", isCorrect: true },
      { id: 'b', en: "Only Bolt-on boxes rated 1000A are allowed", zh: "僅允許安裝 1000A Bolt-on 分接箱", isCorrect: false },
      { id: 'c', en: "A second FDM must be installed every 3 meters", zh: "每 3 米必須再裝一個 FDM", isCorrect: false },
      { id: 'd', en: "No precaution is needed", zh: "無任何特別限制", isCorrect: false }
    ],
    expEn: "Page 19 carries a warning triangle stating that when installation of Tap-Off Boxes is needed after the phase changer box, approval must be taken from the customer representative in advance.",
    expZh: "手冊第 19 頁特別警示：若需在相序轉換箱後方安裝分接箱，必須事先取得客戶代表批准。",
    ref: "Page 19"
  },
  {
    id: 13,
    moduleId: 2,
    qEn: "What is the difference between straight Panel Connection `P10` and `P11`?",
    qZh: "直入式盤櫃連接頭 `P10` 與 `P11` 的核心分別是什麼？",
    options: [
      { id: 'a', en: "P10 is Panel Feeder (busbar feeds panel); P11 is Busbar Feeder (panel feeds busbar)", zh: "P10 為供電給盤櫃 (Panel Feeder)；P11 為由盤櫃供電給母線 (Busbar Feeder)", isCorrect: true },
      { id: 'b', en: "P10 is for 1000A; P11 is for 1100A", zh: "P10 用於 1000A；P11 用於 1100A", isCorrect: false },
      { id: 'c', en: "P10 is Aluminium; P11 is Copper", zh: "P10 為鋁排；P11 為銅排", isCorrect: false },
      { id: 'd', en: "P10 has a flange; P11 has no flange", zh: "P10 附帶法蘭；P11 無附帶法蘭", isCorrect: false }
    ],
    expEn: "Considering current direction and front side of panel, `P10` feeds into a panel (`C` joint end) while `P11` feeds the busbar from a panel (`O` block joint end), with reversed N–L3 orientation.",
    expZh: "配合電流方向與盤櫃正面，`P10` 為母線進盤櫃（Panel Feeder），`P11` 為盤櫃出母線（Busbar Feeder），兩者接頭端（C/O）與相序排列相反。",
    ref: "Page 21"
  },
  {
    id: 14,
    moduleId: 2,
    qEn: "In elbow-type Panel Connections (`PU20`, `PD20`, `PR30`, `PL30`, `P40` vs `PU21`, `PD21`, `PR31`, `PL31`, `P41`), what do the last digits `0` and `1` consistently indicate?",
    qZh: "在帶彎頭的盤櫃連接頭代碼中，尾數 `0`（如 `PU20`、`PR30`）與尾數 `1`（如 `PU21`、`PR31`）分別代表什麼？",
    options: [
      { id: 'a', en: "Ending in 0 = Panel Feeder; Ending in 1 = Busbar Feeder", zh: "尾數 0 代表供電給盤櫃 (Panel Feeder)；尾數 1 代表供電給母線 (Busbar Feeder)", isCorrect: true },
      { id: 'b', en: "Ending in 0 = Indoor; Ending in 1 = Outdoor", zh: "尾數 0 為戶內；尾數 1 為戶外", isCorrect: false },
      { id: 'c', en: "Ending in 0 = 4 Conductors; Ending in 1 = 5 Conductors", zh: "尾數 0 為四線；尾數 1 為五線", isCorrect: false },
      { id: 'd', en: "Ending in 0 = Top entry; Ending in 1 = Bottom entry", zh: "尾數 0 為頂進線；尾數 1 為底進線", isCorrect: false }
    ],
    expEn: "Across pages 21–23, all panel connection codes ending in `0` are Panel Feeders (`C` end) and all codes ending in `1` are Busbar Feeders (`O` block joint end).",
    expZh: "縱觀手冊第 21–23 頁，尾數 `0` 均為 Panel Feeder（帶 C 端），尾數 `1` 均為 Busbar Feeder（帶 O 接頭端）。",
    ref: "Page 21–23"
  },
  {
    id: 15,
    moduleId: 2,
    qEn: "Before selecting any Panel Connection module (`P10`/`P11`/`PU21`, etc.) in BIM, what panel information MUST be verified?",
    qZh: "在 BIM 選用任何盤櫃連接頭之前，必須先向配電櫃廠家核實什麼關鍵資訊？",
    options: [
      { id: 'a', en: "Front Side of Panel, internal copper bar phase sequence (N-L1-L2-L3 vs L3-L2-L1-N), and current direction", zh: "盤櫃正面方向 (Front Side of Panel)、櫃內銅排相序排列及電流方向", isCorrect: true },
      { id: 'b', en: "Only the paint color of the switchgear room walls", zh: "只需確認配電室牆面油漆顏色", isCorrect: false },
      { id: 'c', en: "Only the brand of the door lock", zh: "只需確認盤櫃門鎖品牌", isCorrect: false },
      { id: 'd', en: "Whether the floor is tiled or painted", zh: "只需確認地面材質", isCorrect: false }
    ],
    expEn: "Matching the Front Side of Panel, phase sequence, and current direction ensures the busbar neutral side and joint orientation align without phase cross-over.",
    expZh: "必須確認盤櫃正面、櫃內相序與電流方向，才能選出正確型號，避免現場相序顛倒無法接駁。",
    ref: "Page 21–25"
  },
  {
    id: 16,
    moduleId: 2,
    qEn: "Regarding mounting flanges, how do Panel Connection units (`P10`–`P41`) differ from Transformer Connection units (`TR11`–`TR71`)?",
    qZh: "關於安裝法蘭盤 (Flange)，盤櫃連接頭與變壓器連接頭有何重要區別？",
    options: [
      { id: 'a', en: "Panel Connections include a suitable flange as standard; Transformer Connections are supplied WITHOUT a flange", zh: "盤櫃連接頭標配附帶法蘭盤；變壓器連接頭不附帶法蘭盤", isCorrect: true },
      { id: 'b', en: "Both include fire-rated flanges", zh: "兩者均標配防火法蘭", isCorrect: false },
      { id: 'c', en: "Transformer Connections include a rubber flange while Panel Connections have none", zh: "變壓器連接頭附帶橡膠法蘭而盤櫃沒有", isCorrect: false },
      { id: 'd', en: "Flanges are used to hang the weight of the busbar run", zh: "法蘭盤專用於承受整條母線的吊掛重量", isCorrect: false }
    ],
    expEn: "Page 25 states Panel Connection Units are supplied with a suitable flange as standard, whereas Pages 29–30 explicitly note: \"No flange supplied with transformer connection units.\"",
    expZh: "第 25 頁指明盤櫃連接頭標配法蘭盤，而第 29–30 頁明確標註變壓器連接頭不附帶法蘭盤。",
    ref: "Page 25, 29, 30"
  },

  // Module 3 (Q17 - Q26)
  {
    id: 17,
    moduleId: 3,
    qEn: "What is the exact length of a Standard Straight Length (`STD`) busbar, and how many plug-in windows does a Plug-in `STD` unit have at minimum?",
    qZh: "標準直身母線 (`STD`) 的長度是多少？若是 Plug-in 型，每條標準長度最少有幾個插接窗？",
    options: [
      { id: 'a', en: "3000 mm (3 m); at least 2 plug-in windows per side configured", zh: "3000 mm (3米)；單側至少有 2 個插接窗", isCorrect: true },
      { id: 'b', en: "2000 mm (2 m); 1 plug-in window", zh: "2000 mm；1 個插接窗", isCorrect: false },
      { id: 'c', en: "4000 mm (4 m); 6 plug-in windows", zh: "4000 mm；6 個插接窗", isCorrect: false },
      { id: 'd', en: "1500 mm (1.5 m); 4 plug-in windows", zh: "1500 mm；4 個插接窗", isCorrect: false }
    ],
    expEn: "Standard straight lengths are 3000 mm; Plug-in `STD` units feature plug-in windows at 950 mm – 1100 mm – 950 mm spacing (at least 2 windows on a 3m length).",
    expZh: "標準直身段長 3000 mm，Plug-in 標準段每側至少配備 2 個插接取電口（間距 950-1100-950 mm）。",
    ref: "Page 11, 56"
  },
  {
    id: 18,
    moduleId: 3,
    qEn: "What is the minimum manufacturable length for a **Bolt-on** Special Straight Length (`B-X`) busbar?",
    qZh: "**Bolt-on** 特殊長度直身母線 (`B-X`) 的最小可生產長度是多少？",
    options: [
      { id: 'a', en: "35 cm (350 mm)", zh: "35 cm (350 mm)", isCorrect: true },
      { id: 'b', en: "15 cm (150 mm)", zh: "15 cm (150 mm)", isCorrect: false },
      { id: 'c', en: "50 cm (500 mm)", zh: "50 cm (500 mm)", isCorrect: false },
      { id: 'd', en: "100 cm (1000 mm)", zh: "100 cm (1000 mm)", isCorrect: false }
    ],
    expEn: "Per Pages 11 and 53, Bolt-on Minimum Length = 35 cm (350 mm).",
    expZh: "根據手冊第 11 及 53 頁，Bolt-on 特殊直身段最小長度為 35 cm（350 mm）。",
    ref: "Page 11, 53"
  },
  {
    id: 19,
    moduleId: 3,
    qEn: "What is the minimum manufacturable length for a **Plug-in** Special Straight Length (`P-X`) busbar?",
    qZh: "**Plug-in** 特殊長度直身母線 (`P-X`) 的最小可生產長度是多少？",
    options: [
      { id: 'a', en: "100 cm (1000 mm)", zh: "100 cm (1000 mm)", isCorrect: true },
      { id: 'b', en: "35 cm (350 mm)", zh: "35 cm (350 mm)", isCorrect: false },
      { id: 'c', en: "60 cm (600 mm)", zh: "60 cm (600 mm)", isCorrect: false },
      { id: 'd', en: "150 cm (1500 mm)", zh: "150 cm (1500 mm)", isCorrect: false }
    ],
    expEn: "Per Page 11, Plug-in Minimum Length = 100 cm (1000 mm) to accommodate the plug-in outlet window structure safely.",
    expZh: "根據手冊第 11 頁，Plug-in 特殊直身段最小長度為 100 cm（1000 mm）。",
    ref: "Page 11"
  },
  {
    id: 20,
    moduleId: 3,
    qEn: "On site or in a BIM model, if the measured distance `A` between the housings of two installed busbars is `1720 mm`, what is the special length `X` and order suffix?",
    qZh: "若量度兩段已定位母線外殼端面之間的淨距離 `A = 1720 mm`，則特殊長度 `X` 及訂購代碼後綴應為多少？",
    options: [
      { id: 'a', en: "X = 1470 mm, order code suffix -X-147", zh: "X = 1470 mm，訂購後綴 -X-147", isCorrect: true },
      { id: 'b', en: "X = 1720 mm, order code suffix -X-172", zh: "X = 1720 mm，訂購後綴 -X-172", isCorrect: false },
      { id: 'c', en: "X = 1595 mm, order code suffix -X-159.5", zh: "X = 1595 mm，訂購後綴 -X-159.5", isCorrect: false },
      { id: 'd', en: "X = 1970 mm, order code suffix -X-197", zh: "X = 1970 mm，訂購後綴 -X-197", isCorrect: false }
    ],
    expEn: "Using the formula X = A - 250 mm (125 mm joint allowance per end), 1720 - 250 = 1470 mm = 147 cm (-X-147).",
    expZh: "套用公式 X = A - 250 mm（兩端各扣 125 mm 接頭位），得 1720 - 250 = 1470 mm，即 147 cm（代碼 -X-147）。",
    ref: "Page 11, 53"
  },
  {
    id: 21,
    moduleId: 3,
    qEn: "For standard Upwards (`U`) and Downwards (`D`) Elbows, what is the center-to-joint-axis arm length and angular tolerance?",
    qZh: "標準向上彎頭 (`U`) 與向下彎頭 (`D`) 的中心至接頭軸線長度及角度公差分別是多少？",
    options: [
      { id: 'a', en: "250 mm (325 mm outer), angular tolerance ±1.5°", zh: "中心距 250 mm（外緣 325 mm），角度公差 ±1.5°", isCorrect: true },
      { id: 'b', en: "500 mm, angular tolerance ±5°", zh: "中心距 500 mm，角度公差 ±5°", isCorrect: false },
      { id: 'c', en: "150 mm, angular tolerance ±0.1°", zh: "中心距 150 mm，角度公差 ±0.1°", isCorrect: false },
      { id: 'd', en: "400 mm, angular tolerance ±3°", zh: "中心距 400 mm，角度公差 ±3°", isCorrect: false }
    ],
    expEn: "Upwards and Downwards elbows have fixed 250 mm center-to-joint dimensions (325 mm to outer heel) and an angular tolerance of ±1.5°.",
    expZh: "上下彎頭的中心至接頭中心距固定為 250 mm（至外角 325 mm），彎頭角度公差為 ±1.5°。",
    ref: "Page 12"
  },
  {
    id: 22,
    moduleId: 3,
    qEn: "What are the minimum and maximum offset heights `H` for Upwards Vertical Offset (`UV`) and Downwards Vertical Offset (`DV`) modules?",
    qZh: "垂直偏移彎頭 (`UV` 向上偏移 / `DV` 向下偏移) 的偏移高度 `H` 最小與最大限制是多少？",
    options: [
      { id: 'a', en: "Min: 25 cm (250 mm), Max: 49 cm (490 mm)", zh: "最小 25 cm (250 mm)，最大 49 cm (490 mm)", isCorrect: true },
      { id: 'b', en: "Min: 10 cm (100 mm), Max: 100 cm (1000 mm)", zh: "最小 10 cm，最大 100 cm", isCorrect: false },
      { id: 'c', en: "Min: 35 cm (350 mm), Max: 80 cm (800 mm)", zh: "最小 35 cm，最大 80 cm", isCorrect: false },
      { id: 'd', en: "Min: 50 cm (500 mm), Max: 90 cm (900 mm)", zh: "最小 50 cm，最大 90 cm", isCorrect: false }
    ],
    expEn: "Per Page 13, `UV` and `DV` vertical offsets require `H = min: 25 cm, max: 49 cm`. For offsets >= 50 cm, two standard elbows (250mm + 250mm) are used.",
    expZh: "手冊第 13 頁規定 `UV`/`DV` 的 `H` 範圍為 25 cm 至 49 cm；若達 50 cm 或以上，則可直接組合兩個標準上下彎頭。",
    ref: "Page 13"
  },
  {
    id: 23,
    moduleId: 3,
    qEn: "When two horizontal elbows cannot fit due to tight offset distance, what is the minimum offset `H` for Left/Right Horizontal Offsets (`LH` / `RH`)?",
    qZh: "當空間不足以容納兩個水平彎頭時，選用左右水平偏移彎頭 (`LH` / `RH`) 的最小偏移量 `H` 是多少？",
    options: [
      { id: 'a', en: "Min: 28 cm (280 mm), max depends on busbar rating table", zh: "最小 28 cm (280 mm)，最大值依電流規格表而定", isCorrect: true },
      { id: 'b', en: "Min: 15 cm (150 mm)", zh: "最小 15 cm (150 mm)", isCorrect: false },
      { id: 'c', en: "Min: 50 cm (500 mm)", zh: "最小 50 cm (500 mm)", isCorrect: false },
      { id: 'd', en: "Min: 100 cm (1000 mm)", zh: "最小 100 cm (1000 mm)", isCorrect: false }
    ],
    expEn: "`LH` and `RH` modules have a minimum `H` of 28 cm (280 mm) and a rating-dependent `Hmax` (427 mm to 1082 mm).",
    expZh: "`LH` 與 `RH` 水平偏移組件的最小 `H` 值為 28 cm（280 mm），最大值依電流等級介乎 427 mm 至 1082 mm。",
    ref: "Page 13"
  },
  {
    id: 24,
    moduleId: 3,
    qEn: "For Combined 3D Offsets (`KUL`, `KUR`, `KDL`, `KDR`, `KLU`, `KRU`, `KLD`, `KRD`), what is the minimum dimension `H`?",
    qZh: "對於三維組合偏移彎頭（如 `KUL`、`KDR`、`KLU` 等），其最小尺寸 `H` 為多少？",
    options: [
      { id: 'a', en: "Min: 30 cm (300 mm)", zh: "最小 30 cm (300 mm)", isCorrect: true },
      { id: 'b', en: "Min: 15 cm (150 mm)", zh: "最小 15 cm (150 mm)", isCorrect: false },
      { id: 'c', en: "Min: 20 cm (200 mm)", zh: "最小 20 cm (200 mm)", isCorrect: false },
      { id: 'd', en: "Min: 60 cm (600 mm)", zh: "最小 60 cm (600 mm)", isCorrect: false }
    ],
    expEn: "All eight Combined Offset configurations on Pages 14–15 specify `Note: H = min. 30 cm`.",
    expZh: "手冊第 14–15 頁的所有八種三維組合偏移彎頭均規定 `H = min. 30 cm`（300 mm）。",
    ref: "Page 14–15"
  },
  {
    id: 25,
    moduleId: 3,
    qEn: "What is the length of a Reduction Module (`RD`), and who is responsible for overcurrent protection on the reduced current side?",
    qZh: "變徑組件 (`RD`) 的標準長度是多少？降容後下游較小電流側的保護由誰負責？",
    options: [
      { id: 'a', en: "700 mm; decision and protection on the lower side is under the customer's responsibility", zh: "長度 700 mm；變徑選型與下游側保護由客戶（設計方）負責", isCorrect: true },
      { id: 'b', en: "350 mm; built-in fuses are included automatically by EAE", zh: "長度 350 mm；原廠已自動內置保險絲", isCorrect: false },
      { id: 'c', en: "1500 mm; no protection needed regardless of drop", zh: "長度 1500 mm；無需任何保護", isCorrect: false },
      { id: 'd', en: "1000 mm; EAE provides a free MCCB inside the RD module", zh: "長度 1000 mm；內附免費斷路器", isCorrect: false }
    ],
    expEn: "The `RD` module is 700 mm long (475 mm + 225 mm) and does not contain a breaker; decisions and selection of protection on the lower side are the customer's responsibility.",
    expZh: "`RD` 變徑模組總長 700 mm，內部不含斷路器，下游側的過載保護設計由客戶負責。",
    ref: "Page 17"
  },
  {
    id: 26,
    moduleId: 3,
    qEn: "What are the standard lengths of End Closers `S` versus `S10` / `S11`?",
    qZh: "封端蓋 `S` 與大電流封端蓋 `S10` / `S11` 的長度分別是多少？",
    options: [
      { id: 'a', en: "S = 157 mm; S10 / S11 = 225 mm", zh: "S = 157 mm；S10 / S11 = 225 mm", isCorrect: true },
      { id: 'b', en: "S = 50 mm; S10 / S11 = 100 mm", zh: "S = 50 mm；S10 / S11 = 100 mm", isCorrect: false },
      { id: 'c', en: "S = 300 mm; S10 / S11 = 500 mm", zh: "S = 300 mm；S10 / S11 = 500 mm", isCorrect: false },
      { id: 'd', en: "Both are 350 mm", zh: "兩者皆為 350 mm", isCorrect: false }
    ],
    expEn: "Standard End Closer `S` requires 157 mm clearance at the end of a run, while high-rating 3-conductor/multi-path `S10` and `S11` end closers measure 225 mm.",
    expZh: "標準封端蓋 `S` 長度為 157 mm，而 `S10` 與 `S11` 長度為 225 mm。",
    ref: "Page 20"
  },

  // Module 4 (Q27 - Q34)
  {
    id: 27,
    moduleId: 4,
    qEn: "When must a Horizontal Expansion module (`YDT`) be installed, and what are its module length and movement span?",
    qZh: "什麼情況下必須安裝水平伸縮節 (`YDT`)？其組件長度與伸縮行程分別是多少？",
    options: [
      { id: 'a', en: "Every 40 m on straight runs and at building expansion joints; length 1500 mm, movement span 54 mm", zh: "直線段每 40 米及跨越建築伸縮縫處必裝；長度 1500 mm，伸縮行程 54 mm", isCorrect: true },
      { id: 'b', en: "Every 10 m; length 350 mm, movement span 10 mm", zh: "每 10 米安裝；長 350 mm，行程 10 mm", isCorrect: false },
      { id: 'c', en: "Only at outdoor runs over 200 m; length 500 mm", zh: "僅在超過 200 米戶外段安裝；長 500 mm", isCorrect: false },
      { id: 'd', en: "Only next to transformers; length 700 mm", zh: "僅在變壓器旁安裝；長 700 mm", isCorrect: false }
    ],
    expEn: "`YDT` (1500 mm length, 54 mm movement span) is used every 40 m in long horizontal runs and wherever crossing building structural expansion joints.",
    expZh: "`YDT` 總長 1500 mm，具 54 mm 補償行程，必須每 40 米及在穿越建築結構伸縮縫處安裝。",
    ref: "Page 18, 56"
  },
  {
    id: 28,
    moduleId: 4,
    qEn: "Where should a Vertical Expansion module (`DDT`) be installed in multi-storey buildings, and what is its length?",
    qZh: "在多層高樓垂直井道中，垂直伸縮節 (`DDT`) 應如何配置？其標準長度是多少？",
    options: [
      { id: 'a', en: "One unit at every floor between fixed support points; length 700 mm", zh: "建議在每層樓固定支架之間安裝一個；長度 700 mm", isCorrect: true },
      { id: 'b', en: "One unit every 10 floors; length 1500 mm", zh: "每 10 層樓安裝一個；長度 1500 mm", isCorrect: false },
      { id: 'c', en: "Only in the basement; length 350 mm", zh: "僅在地下室安裝；長度 350 mm", isCorrect: false },
      { id: 'd', en: "Embedded inside the concrete floor slab; length 200 mm", zh: "埋設在混凝土樓板內；長度 200 mm", isCorrect: false }
    ],
    expEn: "One `DDT` vertical expansion unit (700 mm) is advised at every floor between fixed support points to absorb thermal and structural floor movements.",
    expZh: "垂直井道建議每層樓安裝一個長度為 700 mm 的 `DDT` 垂直伸縮節以吸收樓層與熱脹冷縮位移。",
    ref: "Page 7, 18, 40, 56"
  },
  {
    id: 29,
    moduleId: 4,
    qEn: "When a busbar passes horizontally through a wall, what is the minimum required distance between the wall face and the Busbar Joint Point?",
    qZh: "當母線水平穿過牆體時，母線接頭中心點 (Joint Point) 距離牆面的最小淨距是多少？",
    options: [
      { id: 'a', en: "200 mm (min.)", zh: "200 mm（最小值）", isCorrect: true },
      { id: 'b', en: "50 mm (min.)", zh: "50 mm（最小值）", isCorrect: false },
      { id: 'c', en: "0 mm (joints can be inside the wall)", zh: "0 mm（接頭可埋於牆內）", isCorrect: false },
      { id: 'd', en: "500 mm (min.)", zh: "500 mm（最小值）", isCorrect: false }
    ],
    expEn: "Per Figure 6 (Standard Wall Crossing) on Page 39, the joint point must be at least 200 mm away from the wall face so bolts can be torqued and inspected.",
    expZh: "根據第 39 頁圖 6，接頭中心點距離牆面最少須留 200 mm，嚴禁將接頭置於牆體內。",
    ref: "Page 39"
  },
  {
    id: 30,
    moduleId: 4,
    qEn: "Why does EAE issue a critical warning against using excessively fluid fire-stopping mortars at wall/slab penetrations?",
    qZh: "為什麼 EAE 手冊特別警告穿牆/穿樓板封堵時「嚴禁使用過稀（流動性過高）的防火泥」？",
    options: [
      { id: 'a', en: "Fluid mortar can leak into the busbar enclosure, damaging joint interfaces and tap-off contacts and causing short circuits or arcing faults", zh: "過稀防火泥會滲入母線外殼內部，損壞接頭與插接接觸面，引發短路或電弧故障", isCorrect: true },
      { id: 'b', en: "Fluid mortar takes more than 30 days to dry", zh: "乾燥時間超過 30 天", isCorrect: false },
      { id: 'c', en: "It discolors the external RAL 7035 paint only", zh: "僅會影響外觀油漆顏色", isCorrect: false },
      { id: 'd', en: "It reduces the Wi-Fi signal in the electrical shaft", zh: "會阻擋電井內的無線訊號", isCorrect: false }
    ],
    expEn: "Page 40 warns that excessively fluid fire-stopping mortars may leak into the busbar housing and contaminate joints/contacts, causing critical short circuits and arcing faults.",
    expZh: "第 40 頁明確警告：過稀的防火泥可能滲入外殼污染接頭與取電觸點，導致嚴重短路與電弧事故。",
    ref: "Page 40"
  },
  {
    id: 31,
    moduleId: 4,
    qEn: "In standard horizontal installations (Flatwise or Edgewise), what is the minimum clearance required from a wall and from the ceiling slab?",
    qZh: "在標準水平安裝（平裝 Flatwise 或側裝 Edgewise）中，母線距離牆面與樓板底面的最小淨空要求是多少？",
    options: [
      { id: 'a', en: "100 mm from wall and 100 mm from slab", zh: "離牆最少 100 mm，離樓板底最少 100 mm", isCorrect: true },
      { id: 'b', en: "20 mm from wall and 20 mm from slab", zh: "離牆及離樓板皆為 20 mm", isCorrect: false },
      { id: 'c', en: "300 mm from wall and 300 mm from slab", zh: "離牆及離樓板皆為 300 mm", isCorrect: false },
      { id: 'd', en: "No clearance needed—can be flush against concrete", zh: "無需預留淨空，可貼牆安裝", isCorrect: false }
    ],
    expEn: "Figures 1, 2, and 3 on Page 39 specify 100 mm minimum clearance from walls, 100 mm from slabs, and 100 mm between un-jointed parallel busbar bodies.",
    expZh: "第 39 頁圖 1–3 標明距離牆面、距離樓板底以及一般平行母線本體之間的最小淨距均為 100 mm。",
    ref: "Page 39"
  },
  {
    id: 32,
    moduleId: 4,
    qEn: "When crossing horizontally under a structural concrete beam, what are the minimum clearances between the beam bottom and the busbar in Flatwise vs Edgewise positions?",
    qZh: "當水平母線穿過結構橫樑下方時，平裝 (Flatwise) 與側裝 (Edgewise) 距離樑底的最小淨空分別是多少？",
    options: [
      { id: 'a', en: "Flatwise: 100 mm; Edgewise: 20 mm", zh: "平裝最少 100 mm；側裝最少 20 mm", isCorrect: true },
      { id: 'b', en: "Flatwise: 20 mm; Edgewise: 100 mm", zh: "平裝最少 20 mm；側裝最少 100 mm", isCorrect: false },
      { id: 'c', en: "Both 150 mm", zh: "兩者皆為 150 mm", isCorrect: false },
      { id: 'd', en: "Both 50 mm", zh: "兩者皆為 50 mm", isCorrect: false }
    ],
    expEn: "Figure 4 (Page 39) shows 100 mm under a beam for Flatwise position (since joint bolt access is vertical), while Figure 7 (Page 40) allows 20 mm under a beam for Edgewise position.",
    expZh: "第 39 頁圖 4 顯示平裝過樑底需留 100 mm（因單螺栓朝上下方向鎖固），第 40 頁圖 7 顯示側裝過樑底最少僅需 20 mm。",
    ref: "Page 39–40"
  },
  {
    id: 33,
    moduleId: 4,
    qEn: "In multi-run parallel horizontal applications where block joints are adjacent, what is the minimum clear distance between busbar runs (given busbar width `A`)?",
    qZh: "在多排並行的水平母線佈局中，為確保接頭組裝與檢修空間，相鄰母線之間的最小間距公式為何（設母線寬度為 `A`）？",
    options: [
      { id: 'a', en: "min. (A / 2) + 50 mm", zh: "最少 (A / 2) + 50 mm", isCorrect: true },
      { id: 'b', en: "min. A + 200 mm", zh: "最少 A + 200 mm", isCorrect: false },
      { id: 'c', en: "min. 50 mm fixed", zh: "固定最少 50 mm", isCorrect: false },
      { id: 'd', en: "min. 2 × A", zh: "最少 2 × A", isCorrect: false }
    ],
    expEn: "Page 39 specifies `min. (A/2) + 50` mm between parallel horizontal busbars so joint blocks and torque spanners have adequate working clearance.",
    expZh: "第 39 頁右下圖規定平行水平母線間距最少為 `(A/2) + 50 mm`，以容納接頭塊安裝與扭力扳手操作。",
    ref: "Page 39"
  },
  {
    id: 34,
    moduleId: 4,
    qEn: "In a vertical electrical riser shaft, what is the formula for minimum Shaft Depth, and what are the minimum spacings between two parallel risers?",
    qZh: "垂直電氣井道深度的計算公式為何？若井道內有兩條並列垂直立管，彼此之間及離側牆最少需預留多少距離？",
    options: [
      { id: 'a', en: "Shaft Depth = MDM + A + C + B + 100 mm; 200 mm between risers and 150 mm from side wall", zh: "井道深度 = MDM + A + C + B + 100 mm；雙立管間距 200 mm、離側牆 150 mm", isCorrect: true },
      { id: 'b', en: "Shaft Depth = A + C; 50 mm between risers", zh: "井道深度 = A + C；立管間距 50 mm", isCorrect: false },
      { id: 'c', en: "Shaft Depth = 2 × (A + B); 100 mm between risers", zh: "井道深度 = 2 × (A + B)；立管間距 100 mm", isCorrect: false },
      { id: 'd', en: "Shaft Depth = A + 500 mm fixed", zh: "固定為 A + 500 mm", isCorrect: false }
    ],
    expEn: "Per Page 40 Figures 8 & 9, shaft depth must include `MDM` (wall distance), `A` (busbar width), `C` (TOB depth), `B` (side-opening TOB lid swing width), plus `100 mm`, with 200 mm between parallel risers and 150 mm to side walls.",
    expZh: "根據第 40 頁圖 8–9，井道深度須計入離後牆距離 MDM、母線寬度 A、分接箱深度 C、側開箱門迴轉寬度 B 及 100 mm 裕度；兩立管間距最少 200 mm，離側牆最少 150 mm。",
    ref: "Page 40"
  },

  // Module 5 (Q35 - Q40)
  {
    id: 35,
    moduleId: 5,
    qEn: "Which specific E-Line KX ratings CANNOT have Bolt-on Tap-Off Boxes installed at joints and may ONLY have plug-in windows on ONE side?",
    qZh: "哪些特定電流等級的 E-Line KX 母線「嚴禁在接頭處安裝 Bolt-on 分接箱」，且 Plug-in 插接孔「只能開在單側」？",
    options: [
      { id: 'a', en: "KXA 400A, 500A, 630A and KXC 550A, 650A, 800A", zh: "KXA 400A, 500A, 630A 及 KXC 550A, 650A, 800A", isCorrect: true },
      { id: 'b', en: "KXA 2500A, 3200A and KXC 3300A, 4000A", zh: "KXA 2500A, 3200A 及 KXC 3300A, 4000A", isCorrect: false },
      { id: 'c', en: "All Aluminium busbars from 400A to 6000A", zh: "所有 400A 至 6000A 鋁導體母線", isCorrect: false },
      { id: 'd', en: "Only 6000A and 6300A ratings", zh: "僅限 6000A 與 6300A 規格", isCorrect: false }
    ],
    expEn: "Highlighted by `(*)` across Pages 10, 11, 35, and 37, `KXA 04/05/06` (400A/500A/630A) and `KXC 05/06/08` (550A/650A/800A) cannot accept Bolt-on tap-off boxes at joints and only allow single-side plug-in outlets.",
    expZh: "手冊第 10、11、35 及 37 頁特別標註：`KXA 400A/500A/630A` 與 `KXC 550A/650A/800A` 因殼體較窄，不可在接頭處裝 Bolt-on 分接箱，且插接窗僅限單側。",
    ref: "Page 10, 11, 35, 37"
  },
  {
    id: 36,
    moduleId: 5,
    qEn: "Which statement accurately describes the safety rules for EAE Tap-Off Boxes (`KXP` / `KXB`)?",
    qZh: "下列哪一項正確描述了 EAE 分接箱 (`KXP` / `KXB`) 的安全連鎖規範？",
    options: [
      { id: 'a', en: "Boxes cannot be installed/removed in \"ON\" position, empty boxes shall NOT be used on runs, and PE earth contact makes first & breaks last", zh: "嚴禁在 ON 狀態下裝卸、嚴禁將空箱直接掛上母線使用，且接地觸點「先接通、後斷開」", isCorrect: true },
      { id: 'b', en: "Empty tap-off boxes can be used as junction boxes without switches", zh: "空分接箱可不裝開關直接當作接線箱使用", isCorrect: false },
      { id: 'c', en: "Box covers can be freely opened while the switch is in the ON position", zh: "開關處於 ON 狀態時可隨意打開箱門", isCorrect: false },
      { id: 'd', en: "Phase L1 contacts before PE earth when plugging in", zh: "插入時 L1 相會比 PE 接地先接觸", isCorrect: false }
    ],
    expEn: "Tap-off boxes have mechanical interlocks preventing attachment/removal or cover opening while ON; empty boxes (`-B`) must have fused switches or MCCBs installed before mounting; earth contact makes first and breaks last.",
    expZh: "分接箱具備機械連鎖防止帶載拔插或開蓋；空箱必須先裝妥熔斷器開關或 MCCB 方可安裝至母線上；接地觸點確保最先接通、最後斷開。",
    ref: "Page 35, 36, 56"
  },
  {
    id: 37,
    moduleId: 5,
    qEn: "When a busbar line is fed via power cables instead of direct panel/transformer busbar connections, which components are used?",
    qZh: "當母線系統採用電力電纜進線（而非直接連接盤櫃或變壓器銅排）時，應選用哪些組件？",
    options: [
      { id: 'a', en: "End Feeder Boxes B10 / B11 or Central Feeder Box BO", zh: "末端電纜進線箱 B10 / B11 或中央電纜進線箱 BO", isCorrect: true },
      { id: 'b', en: "End Closers S10 / S11", zh: "封端蓋 S10 / S11", isCorrect: false },
      { id: 'c', en: "Phase Transposition Module FDM", zh: "相序轉換組件 FDM", isCorrect: false },
      { id: 'd', en: "Vertical Expansion DDT", zh: "垂直伸縮節 DDT", isCorrect: false }
    ],
    expEn: "Feeder Boxes `B10`, `B11` (end cable feeder) and `BO` (central cable feeder) are equipped with cable gland plates to terminate incoming feeder cables.",
    expZh: "電纜進線需選用配備格蘭頭底板的末端進線箱 `B10`、`B11` 或中央進線箱 `BO`。",
    ref: "Page 10, 41–42"
  },
  {
    id: 38,
    moduleId: 5,
    qEn: "What is the standard maximum span between horizontal busbar supports, and can Panel/Transformer connection flanges be used to hang modules?",
    qZh: "水平母線支架的標準最大跨距是多少？盤櫃或變壓器連接頭的法蘭盤能否用來吊掛母線？",
    options: [
      { id: 'a', en: "Support span should be 1.5 m; NEVER hang modules from the flanges", zh: "支架間距應為 1.5 米；嚴禁利用法蘭盤吊掛相關模組", isCorrect: true },
      { id: 'b', en: "Support span is 6.0 m; flanges are the primary hanging points", zh: "支架間距 6 米；法蘭盤為主要承重吊點", isCorrect: false },
      { id: 'c', en: "Support span is 3.0 m; hang every flange with M6 rods", zh: "支架間距 3 米；每個法蘭用 M6 絲桿吊掛", isCorrect: false },
      { id: 'd', en: "Supports are only needed at elbows", zh: "只需在彎頭處加裝支架", isCorrect: false }
    ],
    expEn: "Pages 43–51 state \"The span between supports should be 1.5m\", and Pages 21–31 repeatedly warn: \"Do not hanger the relevant modules from the flanges.\"",
    expZh: "第 43–51 頁規定水平支架跨距應為 1.5 米，且第 21–31 頁反覆強調嚴禁從連接法蘭處吊掛模組。",
    ref: "Page 21, 43–51"
  },
  {
    id: 39,
    moduleId: 5,
    qEn: "How must the KX Vertical Shaft Suspension Kit (Vertical Riser Fixing Unit) be mounted at each floor?",
    qZh: "垂直井道立管固定支架（KX Vertical Riser Fixing Unit）在每層樓應如何安裝？",
    options: [
      { id: 'a', en: "Mounted individually on BOTH the Front and Rear sides of each floor for the busbar", zh: "必須在每層樓母線的「正面與背面 (Front and Rear sides)」成對獨立安裝", isCorrect: true },
      { id: 'b', en: "Mounted on one side only on alternating floors", zh: "隔層單側交替安裝即可", isCorrect: false },
      { id: 'c', en: "Welded directly to the copper conductors", zh: "直接焊接在內部導體上", isCorrect: false },
      { id: 'd', en: "Hung from the top end closer S", zh: "由頂部封端蓋單點懸吊", isCorrect: false }
    ],
    expEn: "Page 43 Installation Illustration specifies that the KX Vertical Shaft Suspension Kit should be mounted individually on the Front and Rear sides of each floor for the busbar.",
    expZh: "第 43 頁安裝圖示規定，垂直立管支架組必須在每層樓母線的前後兩側（Front & Rear）分別安裝。",
    ref: "Page 43"
  },
  {
    id: 40,
    moduleId: 5,
    qEn: "During site installation and commissioning, what is the required tightening torque for the one-bolt Block Joint, and what is the minimum acceptable insulation resistance?",
    qZh: "在現場安裝與調試階段，單螺栓接頭 (Block Joint) 的規定鎖緊扭力是多少？完工絕緣測試的最低合格電阻值為多少？",
    options: [
      { id: 'a', en: "Torque: 83 Nm (60 lbft); Insulation resistance: > 1 Megaohm (1 MΩ)", zh: "鎖緊扭力 83 Nm (60 lbft)；絕緣電阻大於 1 MΩ", isCorrect: true },
      { id: 'b', en: "Torque: 25 Nm; Insulation resistance: > 100 Ohm", zh: "扭力 25 Nm；絕緣電阻大於 100 Ω", isCorrect: false },
      { id: 'c', en: "Torque: 150 Nm; Insulation resistance: > 0.1 MΩ", zh: "扭力 150 Nm；絕緣電阻大於 0.1 MΩ", isCorrect: false },
      { id: 'd', en: "Hand-tighten only; no insulation test required", zh: "徒手擰緊即可，無需絕緣測試", isCorrect: false }
    ],
    expEn: "Per Pages 3, 52, and 56, the central joint bolt with Belleville washers must be tightened to 83 Nm (60 lbft) with a torque wrench, and insulation values between all conductors and housing must exceed 1 megaohm (> 1 MΩ).",
    expZh: "根據第 3、52 及 56 頁，接頭中心螺栓須以扭力扳手鎖緊至 83 Nm (60 lbft)，且所有導體之間及對外殼的絕緣電阻值必須大於 1 MΩ。",
    ref: "Page 3, 52, 56"
  }
];

// ============================================================================
// UTILITY FUNCTIONS: SHUFFLE, FORMAT TIME & ZERO-DEPENDENCY CANVAS->PDF ENGINE
// ============================================================================
function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatDuration(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function generateCertId() {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `MT-EAE-KX-${year}-${rand}`;
}

function formatEnglishDate(isoDateStr) {
  if (!isoDateStr) return 'December 3, 2026';
  const parts = isoDateStr.split('-');
  if (parts.length !== 3) return isoDateStr;
  const dateObj = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(dateObj.getTime())) return isoDateStr;
  return dateObj.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

function drawContainedImage(ctx, source, centerX, centerY, maxW, maxH) {
  if (!source) return false;
  const scale = Math.min(maxW / source.width, maxH / source.height);
  const w = source.width * scale;
  const h = source.height * scale;
  ctx.drawImage(source, centerX - w / 2, centerY - h / 2, w, h);
  return true;
}

/**
 * Packages a JPEG DataURL directly into a valid single-page A4 Landscape PDF Blob!
 * Zero external CDN dependencies required — preserves crisp CJK Traditional Chinese
 * and vector geometry rendered onto high-DPI HTML5 Canvas.
 */
function createA4LandscapePdfFromJpegDataUrl(jpegDataUrl, pixelWidth, pixelHeight) {
  const base64 = jpegDataUrl.split(',')[1];
  const binaryStr = atob(base64);
  const imgBytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) {
    imgBytes[i] = binaryStr.charCodeAt(i);
  }

  // A4 Landscape in PDF points (72 pt = 1 inch): 841.89 x 595.28 pt
  const pageW = 841.89;
  const pageH = 595.28;
  const encoder = new TextEncoder();
  const chunks = [];
  const offsets = [0];
  let byteLength = 0;

  const pushStr = (str) => {
    const bytes = encoder.encode(str);
    chunks.push(bytes);
    byteLength += bytes.length;
  };
  const pushBytes = (bytes) => {
    chunks.push(bytes);
    byteLength += bytes.length;
  };

  pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

  // Object 1: Catalog
  offsets[1] = byteLength;
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // Object 2: Pages
  offsets[2] = byteLength;
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  // Object 3: Page (A4 Landscape)
  offsets[3] = byteLength;
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  // Object 4: High-DPI JPEG XObject
  offsets[4] = byteLength;
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${pixelWidth} /Height ${pixelHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgBytes.length} >>\nstream\n`
  );
  pushBytes(imgBytes);
  pushStr('\nendstream\nendobj\n');

  // Object 5: Content Stream
  const contentStream = `q\n${pageW} 0 0 ${pageH} 0 0 cm\n/Im0 Do\nQ\n`;
  offsets[5] = byteLength;
  pushStr(
    `5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`
  );

  // Cross-reference table
  const xrefOffset = byteLength;
  pushStr('xref\n0 6\n0000000000 65535 f \n');
  for (let i = 1; i <= 5; i++) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(
    `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
  );

  return new Blob(chunks, { type: 'application/pdf' });
}

const COURSE_TITLE = 'EAE E-Line KX Busbar Trunking System - BIM Modelling & Engineering';

function loadHtmlImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Unable to load ${src}`));
    img.src = src;
  });
}

function trimSignatureCanvas(source) {
  const ctx = source.getContext('2d');
  const { width, height } = source;
  const data = ctx.getImageData(0, 0, width, height).data;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] > 24) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX) return source;
  const pad = 4;
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(width - 1, maxX + pad);
  maxY = Math.min(height - 1, maxY + pad);
  const w = maxX - minX + 1;
  const h = maxY - minY + 1;
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  out.getContext('2d').drawImage(source, minX, minY, w, h, 0, 0, w, h);
  return out;
}

function prepareCrowleySignature(img) {
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth || img.width;
  canvas.height = img.naturalHeight || img.height;
  canvas.getContext('2d').drawImage(img, 0, 0);
  return trimSignatureCanvas(canvas);
}

function prepareChristopherSignature(img) {
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth || img.width;
  canvas.height = img.naturalHeight || img.height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = imageData.data;
  for (let i = 0; i < pixels.length; i += 4) {
    const lum = 0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2];
    if (lum > 236) {
      pixels[i + 3] = 0;
    } else {
      const alpha = Math.min(255, Math.round(((236 - lum) / 180) * 255));
      pixels[i] = 25;
      pixels[i + 1] = 25;
      pixels[i + 2] = 25;
      pixels[i + 3] = alpha;
    }
  }
  ctx.putImageData(imageData, 0, 0);
  return trimSignatureCanvas(canvas);
}

function drawSignatureImage(ctx, source, centerX, lineY, maxW, maxH) {
  if (!source) return false;
  const scale = Math.min(maxW / source.width, maxH / source.height);
  const w = source.width * scale;
  const h = source.height * scale;
  ctx.drawImage(source, centerX - w / 2, lineY - h - 14, w, h);
  return true;
}

/**
 * Draws the official 100% Pure English A4 Landscape Certificate (2480 x 1754 px)
 * for MANLY-TECH ENGINEERING LTD with Assistant BIM Manager Crowley Yiu
 * and Managing Director Christopher Wong.
 */
function renderCertificateToCanvas(canvas, certData) {
  const W = 2480; // A4 Landscape @ ~212 DPI
  const H = 1754;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // 1. Clean Executive Off-White / Ivory Paper Ground
  ctx.fillStyle = '#FCFBF8';
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural engineering grid watermark
  ctx.strokeStyle = 'rgba(0, 76, 151, 0.028)';
  ctx.lineWidth = 2;
  for (let x = 140; x < W - 140; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 140);
    ctx.lineTo(x, H - 140);
    ctx.stroke();
  }
  for (let y = 140; y < H - 140; y += 80) {
    ctx.beginPath();
    ctx.moveTo(140, y);
    ctx.lineTo(W - 140, y);
    ctx.stroke();
  }

  // 2. Formal Multi-Layer Certificate Borders (Navy + Manly-Tech Blue & Orange Accents)
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 16;
  ctx.strokeRect(64, 64, W - 128, H - 128);

  ctx.strokeStyle = '#004C97';
  ctx.lineWidth = 5;
  ctx.strokeRect(92, 92, W - 184, H - 184);

  ctx.strokeStyle = '#EA8A24';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(108, 108, W - 216, H - 216);

  // Corner L-brackets in Manly-Tech Brand Colors
  const corners = [
    [64, 64, 1, 1, '#EA8A24'],
    [W - 64, 64, -1, 1, '#00A0E9'],
    [64, H - 64, 1, -1, '#004C97'],
    [W - 64, H - 64, -1, -1, '#EA8A24']
  ];
  corners.forEach(([cx, cy, dx, dy, color]) => {
    ctx.fillStyle = color;
    ctx.fillRect(cx, cy, dx * 96, dy * 16);
    ctx.fillRect(cx, cy, dx * 16, dy * 96);
  });

  // 3. Official company lockup (English name + Chinese legal name)
  const logoCenterY = 198;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const drewLogo = drawContainedImage(ctx, certData.companyLogo, W / 2, logoCenterY, 1240, 196);
  if (!drewLogo) {
    ctx.fillStyle = '#231815';
    ctx.font = '700 46px "Plus Jakarta Sans", "Inter", "Arial", sans-serif';
    ctx.fillText('MANLY-TECH ENGINEERING LTD', W / 2, logoCenterY);
  }

  // 4. Main Certificate Heading (100% Pure English)
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0F172A';
  ctx.font = '800 66px "Georgia", "Times New Roman", serif';
  ctx.fillText('CERTIFICATE OF ACHIEVEMENT', W / 2, 358);

  ctx.fillStyle = '#004C97';
  ctx.font = '700 22px "Inter", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    'PROFESSIONAL COMPETENCY IN BUSBAR SYSTEM BIM MODELLING & COORDINATION',
    W / 2,
    416
  );

  // Decorative Center Divider
  ctx.strokeStyle = '#EA8A24';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 240, 452);
  ctx.lineTo(W / 2 + 240, 452);
  ctx.stroke();

  // 5. Presentation Line
  ctx.fillStyle = '#475569';
  ctx.font = 'italic 400 30px "Georgia", "Times New Roman", serif';
  ctx.fillText('This is to officially certify that', W / 2, 512);

  // 6. Recipient Name
  const displayName = (certData.name || '').trim() || 'CANDIDATE FULL NAME';
  ctx.fillStyle = '#0F172A';
  ctx.font = '800 78px "Plus Jakarta Sans", "Inter", sans-serif';
  ctx.fillText(displayName, W / 2, 610);

  // Name Underline
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 480, 660);
  ctx.lineTo(W / 2 + 480, 660);
  ctx.stroke();

  // Optional Department / Title
  const hasDept = Boolean(certData.department && certData.department.trim());
  if (hasDept) {
    ctx.fillStyle = '#475569';
    ctx.font = '600 26px "Inter", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(certData.department.trim(), W / 2, 702);
  }

  // 7. Pure English Citation Statement
  const bodyY = hasDept ? 762 : 742;
  ctx.fillStyle = '#334155';
  ctx.font = '500 26px "Inter", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    'has successfully completed the technical training programme and passed the qualifying certification',
    W / 2,
    bodyY
  );
  ctx.fillText(
    'examination (achieving a minimum passing grade of 90%) in accordance with engineering standards for:',
    W / 2,
    bodyY + 40
  );

  // 8. Highlighted Course & Technical Scope Box
  const boxY = bodyY + 80;
  const boxW = 1840;
  const boxH = 162;
  ctx.fillStyle = '#F8FAFC';
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 3;
  ctx.fillRect(W / 2 - boxW / 2, boxY, boxW, boxH);
  ctx.strokeRect(W / 2 - boxW / 2, boxY, boxW, boxH);

  // Left accent bar on course box
  ctx.fillStyle = '#004C97';
  ctx.fillRect(W / 2 - boxW / 2, boxY, 12, boxH);

  ctx.fillStyle = '#0F172A';
  ctx.textAlign = 'center';
  let titleSize = 40;
  ctx.font = `800 ${titleSize}px "Plus Jakarta Sans", "Inter", sans-serif`;
  while (ctx.measureText(COURSE_TITLE).width > boxW - 90 && titleSize > 26) {
    titleSize -= 1;
    ctx.font = `800 ${titleSize}px "Plus Jakarta Sans", "Inter", sans-serif`;
  }
  ctx.fillText(COURSE_TITLE, W / 2, boxY + 54);

  ctx.fillStyle = '#475569';
  ctx.font = '600 23px "Inter", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    'Verified Scope: IEC 61439-6 Compliance  •  Order Code System  •  Phase & Neutral Consistency',
    W / 2,
    boxY + 102
  );
  ctx.fillText(
    'Component Minimum Lengths & Formulas  •  Fire-Stopping & Riser Shaft Clearances (EAE Catalog 12 Rev 35)',
    W / 2,
    boxY + 136
  );

  // 9. Date of Issue
  const metricsY = boxY + 216;
  const formattedDate = formatEnglishDate(certData.date);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#64748B';
  ctx.font = '700 19px "Inter", sans-serif';
  ctx.fillText('DATE OF ISSUE', W / 2, metricsY);
  ctx.fillStyle = '#0F172A';
  ctx.font = '800 28px "JetBrains Mono", "Inter", monospace';
  ctx.fillText(formattedDate, W / 2, metricsY + 38);

  // 10. Official Signatories & Center Verification Seal
  const lineY = H - 270;
  const trainerName = (certData.trainerName || 'Crowley Yiu').trim();
  const directorName = (certData.directorName || 'Christopher Wong').trim();

  // Left Signatory: Assistant BIM Manager — Crowley Yiu
  const leftX = 560;
  ctx.textAlign = 'center';
  const drewCrowley = drawSignatureImage(ctx, certData.crowleySign, leftX, lineY, 520, 220);
  if (!drewCrowley) {
    ctx.fillStyle = '#1E293B';
    ctx.font = 'italic 600 44px "Georgia", "Times New Roman", serif';
    ctx.fillText(trainerName, leftX, lineY - 36);
  }

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(leftX - 270, lineY);
  ctx.lineTo(leftX + 270, lineY);
  ctx.stroke();

  ctx.fillStyle = '#0F172A';
  ctx.font = '800 26px "Plus Jakarta Sans", "Inter", sans-serif';
  ctx.fillText(trainerName, leftX, lineY + 36);

  ctx.fillStyle = '#004C97';
  ctx.font = '700 21px "Inter", sans-serif';
  ctx.fillText('Assistant BIM Manager', leftX, lineY + 68);

  ctx.fillStyle = '#64748B';
  ctx.font = '600 19px "Inter", sans-serif';
  ctx.fillText('Manly-Tech Engineering Ltd', leftX, lineY + 98);

  // Center Official Gold & Navy Seal
  const sealX = W / 2;
  const sealY = lineY + 12;
  const outerR = 102;
  ctx.save();
  ctx.translate(sealX, sealY);
  ctx.fillStyle = '#B45309';
  ctx.beginPath();
  const teeth = 32;
  for (let i = 0; i < teeth * 2; i++) {
    const r = i % 2 === 0 ? outerR : outerR - 9;
    const angle = (i * Math.PI) / teeth;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#004C97';
  ctx.beginPath();
  ctx.arc(0, 0, outerR - 15, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#FDE68A';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 0, outerR - 25, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#FDE68A';
  ctx.font = '800 17px "Inter", sans-serif';
  ctx.fillText('MANLY-TECH', 0, -32);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 26px "Inter", sans-serif';
  ctx.fillText('CERTIFIED', 0, -2);
  ctx.fillStyle = '#FDBA74';
  ctx.font = '800 19px "Inter", sans-serif';
  ctx.fillText('90%+ PASS', 0, 26);
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '700 14px "Inter", sans-serif';
  ctx.fillText('OFFICIAL SEAL', 0, 48);
  ctx.restore();

  // Right Signatory: Managing Director — Christopher Wong
  const rightX = W - 560;
  ctx.textAlign = 'center';
  const drewChristopher = drawSignatureImage(ctx, certData.christopherSign, rightX, lineY, 460, 170);
  if (!drewChristopher) {
    ctx.fillStyle = '#1E293B';
    ctx.font = 'italic 600 44px "Georgia", "Times New Roman", serif';
    ctx.fillText(directorName, rightX, lineY - 36);
  }

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(rightX - 270, lineY);
  ctx.lineTo(rightX + 270, lineY);
  ctx.stroke();

  ctx.fillStyle = '#0F172A';
  ctx.font = '800 26px "Plus Jakarta Sans", "Inter", sans-serif';
  ctx.fillText(directorName, rightX, lineY + 36);

  ctx.fillStyle = '#004C97';
  ctx.font = '700 21px "Inter", sans-serif';
  ctx.fillText('Managing Director', rightX, lineY + 68);

  ctx.fillStyle = '#64748B';
  ctx.font = '600 19px "Inter", sans-serif';
  ctx.fillText('Manly-Tech Engineering Ltd', rightX, lineY + 98);
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Language mode: 'bi' (Bilingual TC+EN default), 'zh' (Traditional Chinese), 'en' (English)
  const lang = 'bi';
  const [activeTab, setActiveTab] = useState('cert'); // Open directly on Certificate Template & PDF Generator

  // Study Hub interactive states
  const [studySection, setStudySection] = useState('decoder'); // 'decoder' | 'rules' | 'lengths' | 'clearances' | 'glossary'
  const [glossarySearch, setGlossarySearch] = useState('');
  const [decoderState, setDecoderState] = useState({
    mat: 'A',
    code: '25',
    ip: '5',
    cond: '04',
    type: 'B',
    comp: 'STD'
  });
  // Interactive Calculators in Study Hub
  const [calcHousingGapA, setCalcHousingGapA] = useState(1720);
  const [calcShaft, setCalcShaft] = useState({ mdm: 150, a: 251, c: 260, b: 420 });

  // Persistent Candidate & Best Pass Record
  const [candidateName, setCandidateName] = useState(() => {
    try {
      return localStorage.getItem('eae_kx_candidate_name') || '';
    } catch {
      return '';
    }
  });
  const [candidateDept, setCandidateDept] = useState(() => {
    try {
      return localStorage.getItem('eae_kx_candidate_dept') || '';
    } catch {
      return '';
    }
  });
  const [bestRecord, setBestRecord] = useState(() => {
    try {
      const saved = localStorage.getItem('eae_kx_best_record');
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      if (parsed?.totalCount !== EXAM_DRAW_COUNT) {
        localStorage.removeItem('eae_kx_best_record');
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  });

  // Exam State
  const [examStage, setExamStage] = useState('intro'); // 'intro' | 'active' | 'result'
  const [examQuestions, setExamQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // { [questionId]: selectedOptionId }
  const [flagged, setFlagged] = useState({}); // { [questionId]: boolean }
  const [elapsedSec, setElapsedSec] = useState(0);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [reviewFilter, setReviewFilter] = useState('all'); // 'all' | 'wrong' | 'flagged'
  const [lastResult, setLastResult] = useState(null);

  // Certificate customization state
  const todayIso = new Date().toISOString().slice(0, 10);
  const [certDate, setCertDate] = useState(todayIso);
  const [trainerName, setTrainerName] = useState('Crowley Yiu');
  const [directorName, setDirectorName] = useState('Christopher Wong');
  const [templatePreviewMode, setTemplatePreviewMode] = useState(true);
  const [copiedWording, setCopiedWording] = useState(false);
  const [sampleCertId] = useState(() => generateCertId());
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [signatureArt, setSignatureArt] = useState({ crowley: null, christopher: null });
  const [companyLogo, setCompanyLogo] = useState(null);
  const certCanvasRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      loadHtmlImage(crowleySignUrl),
      loadHtmlImage(christopherSignUrl),
      loadHtmlImage(companyLogoUrl)
    ])
      .then(([crowleyImg, christopherImg, logoImg]) => {
        if (cancelled) return;
        setSignatureArt({
          crowley: prepareCrowleySignature(crowleyImg),
          christopher: prepareChristopherSignature(christopherImg)
        });
        setCompanyLogo(logoImg);
      })
      .catch(() => {
        // Preview falls back to the printed name if a signature file cannot load.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Save candidate info to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('eae_kx_candidate_name', candidateName);
      localStorage.setItem('eae_kx_candidate_dept', candidateDept);
    } catch {
      // ignore storage errors
    }
  }, [candidateName, candidateDept]);

  // Timer during active exam
  useEffect(() => {
    if (examStage !== 'active') return;
    const timer = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [examStage]);

  // Bilingual text helper
  const t = (zh, en) => {
    if (lang === 'zh') return zh;
    if (lang === 'en') return en;
    return `${zh} / ${en}`;
  };

  // Draw 20 questions at random from the 40-question bank, then shuffle each option list.
  const startNewExam = () => {
    const shuffledQuestions = shuffleArray(QUESTION_BANK)
      .slice(0, EXAM_DRAW_COUNT)
      .map((q) => ({
        ...q,
        shuffledOptions: shuffleArray(q.options)
      }));
    setExamQuestions(shuffledQuestions);
    setAnswers({});
    setFlagged({});
    setCurrentIdx(0);
    setElapsedSec(0);
    setShowSubmitConfirm(false);
    setReviewFilter('all');
    setExamStage('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Evaluate exam submission
  const finalizeExam = () => {
    let correctCount = 0;
    const moduleStats = {};
    EXAM_MODULES.forEach((m) => {
      moduleStats[m.id] = { total: 0, correct: 0 };
    });

    examQuestions.forEach((q) => {
      moduleStats[q.moduleId].total += 1;
      const chosenId = answers[q.id];
      const correctOpt = q.options.find((o) => o.isCorrect);
      if (chosenId && correctOpt && chosenId === correctOpt.id) {
        correctCount += 1;
        moduleStats[q.moduleId].correct += 1;
      }
    });

    const totalCount = examQuestions.length;
    const scorePercent = (correctCount / totalCount) * 100;
    const passed = correctCount >= PASS_CORRECT_COUNT;
    const certId =
      bestRecord?.passed && bestRecord?.certId
        ? bestRecord.certId
        : generateCertId();

    const resultPayload = {
      correctCount,
      totalCount,
      scorePercent,
      passed,
      durationSec: elapsedSec,
      moduleStats,
      date: todayIso,
      certId
    };

    setLastResult(resultPayload);
    setShowSubmitConfirm(false);
    setExamStage('result');

    // Persist highest score / pass state
    if (
      !bestRecord ||
      scorePercent > bestRecord.scorePercent ||
      (passed && !bestRecord.passed)
    ) {
      const updatedBest = {
        scorePercent,
        correctCount,
        totalCount,
        passed: passed || Boolean(bestRecord?.passed),
        date: todayIso,
        certId
      };
      setBestRecord(updatedBest);
      try {
        localStorage.setItem('eae_kx_best_record', JSON.stringify(updatedBest));
      } catch {
        // ignore
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetSavedProgress = () => {
    setBestRecord(null);
    setLastResult(null);
    setExamStage('intro');
    try {
      localStorage.removeItem('eae_kx_best_record');
    } catch {
      // ignore
    }
  };

  const isCertUnlocked = Boolean(bestRecord?.passed);
  const canViewCert = isCertUnlocked || templatePreviewMode;

  const activeCertMetrics = useMemo(() => {
    if (isCertUnlocked && bestRecord) {
      return {
        scorePercent: bestRecord.scorePercent,
        correctCount: bestRecord.correctCount,
        totalCount: bestRecord.totalCount,
        certId: bestRecord.certId || sampleCertId
      };
    }
    return {
      scorePercent: 95.0,
      correctCount: 19,
      totalCount: EXAM_DRAW_COUNT,
      certId: sampleCertId
    };
  }, [isCertUnlocked, bestRecord, sampleCertId]);

  const pureEnglishTemplateCopy = useMemo(() => {
    const recipient = (candidateName || '[Candidate Full Name]').trim();
    const deptLine = candidateDept && candidateDept.trim() ? `\nDepartment / Role: ${candidateDept.trim()}` : '';
    return `MANLY-TECH ENGINEERING LTD

CERTIFICATE OF ACHIEVEMENT
Professional Competency in Busbar System BIM Modelling & Coordination

This is to officially certify that
${recipient}${deptLine}

has successfully completed the technical training programme and passed the qualifying certification examination (achieving a minimum passing grade of 90%) in accordance with engineering standards for:

${COURSE_TITLE}
Verified Scope: IEC 61439-6 Compliance • Order Code System • Phase & Neutral Consistency • Component Minimum Lengths & Formulas • Fire-Stopping & Riser Shaft Clearances (EAE Catalog 12 Rev 35)

Date of Issue     : ${formatEnglishDate(certDate)}

Signed by:
----------------------------------------          ----------------------------------------
${trainerName}                                       ${directorName}
Assistant BIM Manager                             Managing Director
Manly-Tech Engineering Ltd                        Manly-Tech Engineering Ltd`;
  }, [candidateName, candidateDept, certDate, trainerName, directorName]);

  const handleCopyEnglishTemplate = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(pureEnglishTemplateCopy);
      setCopiedWording(true);
      setTimeout(() => setCopiedWording(false), 2500);
    }
  };

  // Re-render high-DPI Certificate Canvas whenever unlocked/template mode or inputs change
  useEffect(() => {
    if (activeTab === 'cert' && canViewCert && certCanvasRef.current) {
      renderCertificateToCanvas(certCanvasRef.current, {
        name: candidateName || 'CHAN TAI MAN',
        department: candidateDept,
        scorePercent: activeCertMetrics.scorePercent,
        correctCount: activeCertMetrics.correctCount,
        totalCount: activeCertMetrics.totalCount,
        date: certDate || todayIso,
        certId: activeCertMetrics.certId,
        trainerName,
        directorName,
        companyLogo,
        crowleySign: signatureArt.crowley,
        christopherSign: signatureArt.christopher
      });
    }
  }, [
    activeTab,
    canViewCert,
    candidateName,
    candidateDept,
    certDate,
    activeCertMetrics,
    trainerName,
    directorName,
    todayIso,
    signatureArt,
    companyLogo
  ]);

  // One-click PDF Download Handler (A4 Landscape Pure English)
  const handleDownloadPdf = () => {
    if (!canViewCert) return;
    setIsDownloadingPdf(true);
    try {
      const offscreen = document.createElement('canvas');
      renderCertificateToCanvas(offscreen, {
        name: candidateName || 'CHAN TAI MAN',
        department: candidateDept,
        scorePercent: activeCertMetrics.scorePercent,
        correctCount: activeCertMetrics.correctCount,
        totalCount: activeCertMetrics.totalCount,
        date: certDate || todayIso,
        certId: activeCertMetrics.certId,
        trainerName,
        directorName,
        companyLogo,
        crowleySign: signatureArt.crowley,
        christopherSign: signatureArt.christopher
      });
      const jpegUrl = offscreen.toDataURL('image/jpeg', 0.96);
      const pdfBlob = createA4LandscapePdfFromJpegDataUrl(
        jpegUrl,
        offscreen.width,
        offscreen.height
      );
      const safeName = (candidateName || 'Template')
        .trim()
        .replace(/[^a-zA-Z0-9\u4e00-\u9fa5_-]/g, '_');
      const url = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `ManlyTech_EAE_KX_BIM_Certificate_${safeName}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 3000);
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  // Common phrases glossary data
  const GLOSSARY_ITEMS = useMemo(
    () => [
      { code: 'STD', en: 'Standard Straight Length (3000 mm)', zh: '標準直身母線（固定長度 3000 mm）', ref: 'Page 11' },
      { code: 'X', en: 'Special Straight Length (X = A - 250 mm; Bolt-on min 35cm, Plug-in min 100cm)', zh: '特殊長度直身母線（X = A - 250 mm；Bolt-on 最短 35cm，Plug-in 最短 100cm）', ref: 'Page 11, 53' },
      { code: 'YDT', en: 'Horizontal Expansion Module (1500 mm, 54 mm span; every 40m & building expansion joints)', zh: '水平伸縮節（長 1500 mm，行程 54 mm；每 40 米及建築伸縮縫必裝）', ref: 'Page 18' },
      { code: 'DDT', en: 'Vertical Expansion Module (700 mm; 1 unit advised per floor in risers)', zh: '垂直伸縮節（長 700 mm；高層垂直電井建議每層樓安裝一個）', ref: 'Page 7, 18' },
      { code: 'FDM', en: 'Phase Transposition Module (1500 mm; corrects phase/neutral sequence)', zh: '相序轉換組件（長 1500 mm；用於轉向時維持水平 N 在下、垂直 N 在左）', ref: 'Page 19' },
      { code: 'Bolt-On (B)', en: 'Energy supplied from Block Joints up to 1000A (de-energize before installing TOB)', zh: '接頭螺栓式取電（最高 1000A，安裝分接箱前必須斷電）', ref: 'Page 10, 11' },
      { code: 'Plug-In (P)', en: 'Energy supplied live up to 630A at plug-in windows & up to 1000A at joints', zh: '插接式母線（插接窗可帶電熱插拔最高 630A，接頭處亦可取電最高 1000A）', ref: 'Page 10, 11, 56' },
      { code: 'P10 / P11', en: 'P10 = Panel Feeder (busbar feeds panel); P11 = Busbar Feeder (panel feeds busbar)', zh: 'P10 = 供電給盤櫃；P11 = 由盤櫃供電給母線（尾數 0 與 1 方向及相序相反）', ref: 'Page 21–23' },
      { code: 'Phase Sequence', en: 'Strict conductor order (PE, L3, L2, L1, N); NEVER use Mirror in BIM!', zh: '相序排列（嚴禁對 Busbar Family 使用 Mirror 鏡像指令，否則相序顛倒無法安裝）', ref: 'Page 5, 19' },
      { code: 'Neutral Side', en: 'Bottom for Horizontal runs; Left for Vertical riser runs', zh: '中性線位置鐵律：水平走向位於最下方 (Bottom)，垂直走向位於最左側 (Left)', ref: 'Page 19' },
      { code: 'Current Direction', en: 'Red arrow direction from supply (O) to load (C); keep consistent along entire run', zh: '電流方向（組件紅色箭頭方向，全線建模須與單線圖供電方向完全一致）', ref: 'Page 12–25' },
      { code: 'Block Joint', en: 'One-bolt modular joint with Belleville washers & alignment pin (Torque: 83 Nm)', zh: '單螺栓模組化接頭塊（含碟形彈簧墊圈與防呆銷，鎖緊扭力 83 Nm / 60 lbft）', ref: 'Page 3, 52' },
      { code: 'UV / DV & LH / RH', en: 'Vertical Offset (H: 25–49 cm) & Horizontal Offset (H: min 28 cm)', zh: '垂直偏移彎頭（H: 250–490 mm）與水平偏移彎頭（H: 最少 280 mm）', ref: 'Page 13' },
      { code: 'Combined Offset', en: '3D Offsets (KUL, KUR, KDL, KDR, KLU, KRU, KLD, KRD) — H min 30 cm', zh: '三維空間組合偏移彎頭（共 8 種方向組合，最小尺寸 H = 300 mm）', ref: 'Page 14–15' },
      { code: 'Front Side of Panel', en: 'Reference orientation of switchgear to verify N–L1–L2–L3 bar alignment', zh: '配電盤櫃正面方向（選用 P10/P11/PU/PD/PR/PL 前必須核對盤櫃正面與銅排順序）', ref: 'Page 21–25' },
      { code: 'TOB / TOU', en: 'Tap-Off Box / Tap-Off Unit (KXP Plug-in / KXB Bolt-on; never mount empty)', zh: '分接箱 / 插接開關箱（嚴禁空箱直接掛上母線，開關 ON 時機械鎖死防誤拔）', ref: 'Page 32–38' },
      { code: 'AC / AO', en: 'Aluminium/Copper & Alignment Check / Access Opening clearance for TOB lids', zh: '導體材質 / 軸線相位核對 (Alignment Check) 及分接箱側開門檢修空間 (Access Opening)', ref: 'Page 10, 34, 40' }
    ],
    []
  );

  const filteredGlossary = useMemo(() => {
    const q = glossarySearch.trim().toLowerCase();
    if (!q) return GLOSSARY_ITEMS;
    return GLOSSARY_ITEMS.filter(
      (item) =>
        item.code.toLowerCase().includes(q) ||
        item.en.toLowerCase().includes(q) ||
        item.zh.toLowerCase().includes(q)
    );
  }, [GLOSSARY_ITEMS, glossarySearch]);

  const answeredCount = Object.keys(answers).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Dedicated Print CSS so window.print() outputs clean 1-page A4 Landscape Certificate */}
      <style>{`
        @media print {
          @page {
            size: A4 landscape;
            margin: 0;
          }
          body {
            background: #FFFFFF !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .no-print {
            display: none !important;
          }
          .print-certificate-only {
            display: flex !important;
            position: fixed !important;
            inset: 0 !important;
            width: 100vw !important;
            height: 100vh !important;
            align-items: center !important;
            justify-content: center !important;
            background: #FFFFFF !important;
            padding: 0 !important;
            margin: 0 !important;
            z-index: 9999 !important;
          }
          .print-certificate-only canvas {
            width: 100% !important;
            height: 100% !important;
            max-width: 297mm !important;
            max-height: 210mm !important;
            object-fit: contain !important;
            box-shadow: none !important;
            border: none !important;
          }
        }
      `}</style>

      {/* =====================================================================
          TOP INDUSTRIAL HEADER BAR
      ===================================================================== */}
      <header className="no-print sticky top-0 z-40 bg-slate-900 text-white border-b-4 border-red-600 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="bg-white rounded-md px-2 py-1 shrink-0">
              <img
                src={companyLogoUrl}
                alt="Manly-Tech Engineering Ltd"
                className="h-10 sm:h-12 w-auto"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">
                  E-Line KX Busbar BIM Certification System
                </h1>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-slate-800 text-red-400 border border-slate-700">
                  Catalog 12 Rev 35
                </span>
              </div>
            </div>
          </div>

          {isCertUnlocked && (
            <button
              onClick={() => setActiveTab('cert')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30 transition self-start md:self-auto"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>
                {t(
                  `已合格認證 (${bestRecord.scorePercent.toFixed(1)}%)`,
                  `Certified (${bestRecord.scorePercent.toFixed(1)}%)`
                )}
              </span>
            </button>
          )}
        </div>

        <div className="bg-slate-800/90 border-t border-slate-700/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex overflow-x-auto no-scrollbar">
            <button
              onClick={() => setActiveTab('study')}
              className={`flex items-center gap-2 px-4 sm:px-6 py-3 text-sm font-semibold border-b-2 whitespace-nowrap transition ${
                activeTab === 'study'
                  ? 'border-red-500 text-white bg-slate-900/50'
                  : 'border-transparent text-slate-300 hover:text-white hover:bg-slate-700/40'
              }`}
            >
              <BookOpen className="w-4 h-4 text-red-400" />
              <span>{t('1. 考前重點速讀', '1. Study Hub')}</span>
            </button>

            <button
              onClick={() => setActiveTab('exam')}
              className={`flex items-center gap-2 px-4 sm:px-6 py-3 text-sm font-semibold border-b-2 whitespace-nowrap transition ${
                activeTab === 'exam'
                  ? 'border-red-500 text-white bg-slate-900/50'
                  : 'border-transparent text-slate-300 hover:text-white hover:bg-slate-700/40'
              }`}
            >
              <ClipboardCheck className="w-4 h-4 text-red-400" />
              <span>{t('2. 正式認證考試 (20題)', '2. Certification Exam (20 Qs)')}</span>
              {examStage === 'active' && (
                <span className="ml-1 px-2 py-0.5 text-xs rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30">
                  {answeredCount}/{examQuestions.length || EXAM_DRAW_COUNT}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('cert')}
              className={`flex items-center gap-2 px-4 sm:px-6 py-3 text-sm font-semibold border-b-2 whitespace-nowrap transition ${
                activeTab === 'cert'
                  ? 'border-red-500 text-white bg-slate-900/50'
                  : 'border-transparent text-slate-300 hover:text-white hover:bg-slate-700/40'
              }`}
            >
              {isCertUnlocked ? (
                <Award className="w-4 h-4 text-amber-400" />
              ) : (
                <Lock className="w-4 h-4 text-slate-400" />
              )}
              <span>{t('3. 合格證書生成與列印', '3. Official Certificate & PDF')}</span>
            </button>
          </div>
        </div>
      </header>

      {/* =====================================================================
          MAIN CONTENT WORKSPACE
      ===================================================================== */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* ===================================================================
            TAB 1: STUDY HUB (考前重點速讀)
        =================================================================== */}
        {activeTab === 'study' && (
          <div className="no-print space-y-6">
            {/* Hero Overview Banner */}
            <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-md border border-slate-700 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2 max-w-3xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/20 border border-red-500/40 text-red-300 text-xs font-bold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>EAE E-Line KX BIM Modeller Mandatory Training</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {t(
                    '匯流排 BIM 建模核心技術手冊精要',
                    'Busbar BIM Modelling Core Engineering Manual'
                  )}
                </h2>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  {t(
                    '所有規範與數據均嚴格引自原廠《EAE E-Line KX Catalog 12 - EN / Rev 35》（重點頁碼：Page 10, 11, 12–25, 35, 39, 40, 52, 53, 56）。請仔細研讀以下五大模組，完成後從 40 題題庫抽 20 題作答，答對 18 題即可領取證書。',
                    'All design rules, minimum dimensions, and site tolerances are strictly sourced from EAE E-Line KX Catalog 12 (Rev 35). Master all 5 modules below. Each exam draws 20 of 40 questions; 18 correct answers are required to pass.'
                  )}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
                <button
                  onClick={() => setActiveTab('exam')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm shadow-lg shadow-red-900/30 transition"
                >
                  <span>{t('前往 20 題認證考試', 'Start 20-Q Certification Exam')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Sub-navigation Pills for Study Hub */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {[
                { id: 'decoder', icon: Layers, zh: '編碼解碼器 (P.10)', en: 'Order Code (P.10)' },
                { id: 'rules', icon: AlertTriangle, zh: '致命錯誤與鐵律', en: 'Critical BIM Rules' },
                { id: 'lengths', icon: Ruler, zh: '最小長度與公式', en: 'Min. Lengths (P.11/53)' },
                { id: 'clearances', icon: Compass, zh: '穿牆淨空與井道', en: 'Clearances (P.39/40)' },
                { id: 'glossary', icon: Search, zh: '專業術語速查表', en: 'Common Phrases' }
              ].map((tab) => {
                const Icon = tab.icon;
                const active = studySection === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setStudySection(tab.id)}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs sm:text-sm font-bold transition ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-red-300 hover:bg-red-50/30'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-red-400' : 'text-red-600'}`} />
                    <span className="truncate">{tab.zh} / {tab.en}</span>
                  </button>
                );
              })}
            </div>

            {/* 1. Interactive Order Code Decoder (Page 10) */}
            {studySection === 'decoder' && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <Layers className="w-5 h-5 text-red-600" />
                      <span>{t('互動式訂購代碼解碼器', 'Interactive Order Code Decoder')}</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {t('點擊下方參數組合，即時檢視對應規格與限制', 'Select code segments below to inspect live BIM specifications')}
                    </p>
                  </div>
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-200">
                    Source: Catalog Page 10, 11, 56
                  </span>
                </div>

                {/* Live Generated Code Display */}
                <div className="bg-slate-900 text-white rounded-xl p-5 flex flex-col items-center justify-center space-y-3">
                  <div className="text-xs uppercase tracking-widest text-slate-400 font-semibold">
                    {t('E-LINE KX 標準型號結構', 'E-LINE KX ORDER CODE STRUCTURE')}
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 font-mono text-2xl sm:text-4xl font-black tracking-wider">
                    <span className="px-2.5 py-1 rounded bg-slate-800 text-slate-200 border border-slate-700">KX</span>
                    <span className="px-2.5 py-1 rounded bg-red-600 text-white">{decoderState.mat}</span>
                    <span className="px-2.5 py-1 rounded bg-amber-500 text-slate-950">{decoderState.code}</span>
                    <span className="px-2.5 py-1 rounded bg-emerald-600 text-white">{decoderState.ip}</span>
                    <span className="px-2.5 py-1 rounded bg-sky-600 text-white">{decoderState.cond}</span>
                    <span className="text-slate-500">-</span>
                    <span className="px-2.5 py-1 rounded bg-purple-600 text-white">{decoderState.type}</span>
                    <span className="text-slate-500">-</span>
                    <span className="px-3 py-1 rounded bg-slate-100 text-slate-900">{decoderState.comp}</span>
                  </div>
                </div>

                {/* Interactive Selectors */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Material */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <label className="text-xs font-bold text-red-600 uppercase">
                      1. {t('導體材質 (Material)', 'Conductor Material')}
                    </label>
                    <select
                      value={decoderState.mat}
                      onChange={(e) => setDecoderState({ ...decoderState, mat: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
                    >
                      <option value="A">A — Aluminium 鋁導體 (400A–6000A)</option>
                      <option value="C">C — Copper 銅導體 (550A–6300A)</option>
                    </select>
                    <p className="text-xs text-slate-600">
                      {t('外殼高度固定為 150 mm，寬度 A 隨電流由 77.5 mm 至 732 mm 變化 (P.11)。', 'Housing height is constant at 150 mm; width A ranges 77.5–732 mm (P.11).')}
                    </p>
                  </div>

                  {/* Rating Code */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <label className="text-xs font-bold text-amber-700 uppercase">
                      2. {t('電流等級代碼 (Busbar Code)', 'Busbar Code')}
                    </label>
                    <select
                      value={decoderState.code}
                      onChange={(e) => setDecoderState({ ...decoderState, code: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
                    >
                      <option value="04">*04 — KXA 400A (Width A: 77.5mm)</option>
                      <option value="06">*06 — KXA 630A / KXC 650A (82.5–91mm)</option>
                      <option value="08">*08 — KXA 800A / *KXC 800A (91–106mm)</option>
                      <option value="12">12 — KXA 1250A / KXC 1250A</option>
                      <option value="25">25 — KXA 2500A / KXC 2500A</option>
                      <option value="40">40 — KXA 4000A / KXC 4000A (2-path)</option>
                      <option value="63">63 — KXC 6300A (3-path, Width A: 732mm)</option>
                    </select>
                    {['04', '06', '08'].includes(decoderState.code) && (
                      <p className="text-xs font-bold text-red-600">
                        ⚠️ {t('小電流限制：KXA 400/500/630A 與 KXC 550/650/800A 嚴禁在接頭處裝 Bolt-on 分接箱，且插接窗僅限單側！(P.10, 11, 35)', 'Restriction (*): KXA 400–630A & KXC 550–800A CANNOT take Bolt-on TOB at joints; Plug-in windows on ONE side only!')}
                      </p>
                    )}
                  </div>

                  {/* Conductor Config */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <label className="text-xs font-bold text-sky-700 uppercase">
                      3. {t('導體配置 (Conductor Config)', 'Conductor Config')}
                    </label>
                    <select
                      value={decoderState.cond}
                      onChange={(e) => setDecoderState({ ...decoderState, cond: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
                    >
                      <option value="03">03 — 3 Conductors (L1,L2,L3 + Housing PE)</option>
                      <option value="04">04 — 4 Conductors (L1,L2,L3,N + Housing PE)</option>
                      <option value="07">07 — 4½ Conductors (L1,L2,L3,N + 50% PE)</option>
                      <option value="05">05 — 5 Full Conductors (L1,L2,L3,N + 100% PE)</option>
                      <option value="08">08 — 4½ Conductors + Clean Earth (CPE)</option>
                      <option value="09">09 — 5 Conductors + Clean Earth (CPE)</option>
                    </select>
                    <p className="text-xs text-slate-600">
                      {t('防護代碼 5 = IP55/IP65（注意：IP65 亦不建議用於戶外，戶外應改用 CCR 系列，P.10）。', 'Digit 5 = IP55/IP65 (Not for outdoor use; check CCR catalog for outdoor, P.10).')}
                    </p>
                  </div>

                  {/* Utilization Type */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <label className="text-xs font-bold text-purple-700 uppercase">
                      4. {t('取電類型 (Utilization Type)', 'Utilization Type')}
                    </label>
                    <select
                      value={decoderState.type}
                      onChange={(e) => setDecoderState({ ...decoderState, type: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
                    >
                      <option value="B">B — Bolt-on 螺栓接頭取電 (IK10+)</option>
                      <option value="P">P — Plug-in 插接窗及接頭取電 (IK08)</option>
                    </select>
                    <p className="text-xs text-slate-600">
                      {decoderState.type === 'B'
                        ? t('僅由接頭供應最高 1000A（安裝前必須斷電），特殊段最短 350 mm。', 'Up to 1000A from joints (power OFF); min special length 350 mm.')
                        : t('插接窗可不斷電取電最高 630A，接頭最高 1000A；特殊段最短 1000 mm。', 'Up to 630A live at windows & 1000A at joints; min special length 1000 mm.')}
                    </p>
                  </div>

                  {/* Component */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 md:col-span-2">
                    <label className="text-xs font-bold text-slate-700 uppercase">
                      5. {t('常用組件後綴 (Component Code)', 'Component Suffix')}
                    </label>
                    <select
                      value={decoderState.comp}
                      onChange={(e) => setDecoderState({ ...decoderState, comp: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
                    >
                      <option value="STD">STD — Standard Straight Length (3000 mm) 標準直身段</option>
                      <option value="X-147">X — Special Straight Length (X = A - 250 mm) 特殊直身段</option>
                      <option value="U / D / L / R">U, D, L, R — Up / Down / Left / Right Elbows 標準彎頭</option>
                      <option value="UV25 / LH60">UV, DV (25–49cm) / LH, RH (min 28cm) 垂直或水平偏移彎頭</option>
                      <option value="KUL / KDR">KUL, KUR, KDL, KDR, KLU, KRU, KLD, KRD — 3D 組合偏移 (min 30cm)</option>
                      <option value="YDT / DDT">YDT (1500mm 水平伸縮) / DDT (700mm 垂直伸縮)</option>
                      <option value="FDM">FDM — Phase Transposition Module (1500 mm) 相序轉換模組</option>
                      <option value="P10 / P11">P10 (Panel Feeder 進盤櫃) / P11 (Busbar Feeder 出母線)</option>
                      <option value="B10 / BO">B10, B11 (末端電纜進線箱) / BO (中央電纜進線箱)</option>
                    </select>
                    <p className="text-xs text-slate-600">
                      {t('所有組件均符合 IEC 61439-6 認證，接頭採用 83 Nm 單螺栓設計。', 'All modules certified to IEC 61439-6 with 83 Nm single-bolt block joints.')}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 2. Critical BIM Rules & Mistakes */}
            {studySection === 'rules' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Rule 1: NEVER MIRROR */}
                <div className="bg-red-50/80 rounded-2xl border-2 border-red-300 p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-red-700 text-white">
                      <AlertTriangle className="w-3.5 h-3.5" /> CRITICAL MISTAKE #1
                    </span>
                    <span className="text-xs font-bold text-red-700">Ref: Page 5, 19, 52</span>
                  </div>
                  <h3 className="text-lg font-extrabold text-red-950">
                    {t('絕對嚴禁對 Busbar Family 使用鏡像 (Never Mirror)!', 'NEVER Mirror Any Busbar Family in BIM / Revit!')}
                  </h3>
                  <p className="text-sm text-red-900 leading-relaxed">
                    {t(
                      '匯流排內部導體（PE, L3, L2, L1, N）與單側防呆定位銷（Alignment Pin）為非對稱結構。在 Revit 中使用 Mirror 指令會造成相序完全反轉，導致工廠生產錯誤或現場接頭無法對接！轉向時必須選用正確的專用組件（如 L 與 R、P10 與 P11、PU20 與 PU21）。',
                      'Internal conductors (PE, L3, L2, L1, N) and joint alignment pins are asymmetric. Mirroring a family flips the phase sequence and creates un-installable geometry on site. Always place dedicated Left/Right or Up/Down families.'
                    )}
                  </p>
                </div>

                {/* Rule 2: Neutral Side & FDM */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-900 text-white">
                      <Zap className="w-3.5 h-3.5 text-amber-400" /> PHASE & NEUTRAL CONSISTENCY
                    </span>
                    <span className="text-xs font-bold text-slate-500">Ref: Page 19</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {t('中性線位置鐵律與 FDM 相序轉換', 'Neutral Bar Orientation & FDM Module')}
                  </h3>
                  <ul className="text-sm text-slate-700 space-y-2 list-disc pl-5">
                    <li>
                      <strong>{t('水平母線 (Horizontal Lines)：', 'Horizontal Runs: ')}</strong>
                      {t('中性線 N 必須位於最下方 (Bottom)。', 'Neutral bar (N) SHALL be at the BOTTOM.')}
                    </li>
                    <li>
                      <strong>{t('垂直母線 (Vertical Risers)：', 'Vertical Runs: ')}</strong>
                      {t('中性線 N 必須位於最左側 (Left)。', 'Neutral bar (N) SHALL be on the LEFT.')}
                    </li>
                    <li>
                      <strong>{t('FDM 相序轉換組件 (1500 mm)：', 'FDM Transposition (1500 mm): ')}</strong>
                      {t('轉向無法維持上述 N 側時必須加裝 FDM；若 FDM 後方需裝分接箱，須事先獲原廠代表批准。', 'Required to maintain N orientation; installing TOBs after FDM requires advance EAE approval.')}
                    </li>
                  </ul>
                </div>

                {/* Rule 3: Panel Connections P10 vs P11 */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-sky-700 text-white">
                      PANEL & TRANSFORMER CONNECTIONS
                    </span>
                    <span className="text-xs font-bold text-slate-500">Ref: Page 21–30</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {t('盤櫃正面 (Front Side) 與尾數 0 / 1 規則', 'Front Side of Panel & P10 vs P11')}
                  </h3>
                  <ul className="text-sm text-slate-700 space-y-2 list-disc pl-5">
                    <li>
                      <strong>P10 / PU20 / PD20 / PR30 / PL30 / P40 ({t('尾數 0', 'Ends in 0')})：</strong>
                      {t('Panel Feeder（母線供電給盤櫃，帶 C 端）。', 'Panel Feeder — busbar feeds into panel.')}
                    </li>
                    <li>
                      <strong>P11 / PU21 / PD21 / PR31 / PL31 / P41 ({t('尾數 1', 'Ends in 1')})：</strong>
                      {t('Busbar Feeder（由盤櫃供電給母線，帶 O 接頭端）。', 'Busbar Feeder — panel supplies energy to busbar.')}
                    </li>
                    <li>
                      <strong>{t('法蘭盤差異：', 'Flange Supply: ')}</strong>
                      {t('盤櫃連接頭標配附帶法蘭盤 (P.25)；變壓器連接頭 (TR11–TR71) 不附帶法蘭盤 (P.29–30)，且嚴禁以法蘭盤作吊點！', 'Panel units include a flange; Transformer units have NO flange. NEVER hang busbars from flanges!')}
                    </li>
                  </ul>
                </div>

                {/* Rule 4: Low Rating TOB Restrictions */}
                <div className="bg-amber-50/70 rounded-2xl border border-amber-300 p-6 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-600 text-white">
                      SMALL RATING RESTRICTION (*)
                    </span>
                    <span className="text-xs font-bold text-amber-800">Ref: Page 10, 11, 35, 37</span>
                  </div>
                  <h3 className="text-lg font-bold text-amber-950">
                    {t('小電流規格分接箱與單側開窗限制', '400A–800A Joint & Plug-in Restrictions')}
                  </h3>
                  <p className="text-sm text-amber-900 leading-relaxed">
                    {t(
                      '針對鋁排 KXA 400A (04)、500A (05)、630A (06) 及銅排 KXC 550A (05)、650A (06)、800A (08)：(1) 嚴禁在接頭處安裝 Bolt-on 分接箱；(2) Plug-in 母線僅能在「單側」開設插接窗，BIM 排佈分接箱方向時務必特別注意！',
                      'For KXA 400A, 500A, 630A and KXC 550A, 650A, 800A: (1) Bolt-on Tap-Off Boxes CANNOT be installed at joints; (2) Plug-in windows can be on ONE side only.'
                    )}
                  </p>
                </div>
              </div>
            )}

            {/* 3. Minimum & Standard Lengths Table + Special Length Calculator */}
            {studySection === 'lengths' && (
              <div className="space-y-6">
                {/* Interactive Special Length X Calculator (Page 53) */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <Calculator className="w-5 h-5 text-red-600" />
                      <span>{t('特殊直身長度計算器 (Measuring Special Length X)', 'Special Length X Calculator (X = A - 250 mm)')}</span>
                    </h3>
                    <span className="text-xs font-bold px-2.5 py-1 rounded bg-slate-100 text-slate-700">
                      Source: Page 11 & Page 53
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">
                        {t('兩端母線外殼淨距 A (mm)：', 'Measured Housing-to-Housing Gap A (mm):')}
                      </label>
                      <input
                        type="number"
                        value={calcHousingGapA}
                        onChange={(e) => setCalcHousingGapA(Number(e.target.value) || 0)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-base font-bold bg-white"
                      />
                    </div>
                    <div className="p-3 rounded-lg bg-white border border-slate-200">
                      <div className="text-xs text-slate-500">
                        {t('製造長度 X = A - 250 mm (兩端各扣 125mm)', 'Manufactured Length X = A - 250 mm')}
                      </div>
                      <div className="text-2xl font-mono font-black text-red-600 mt-0.5">
                        {calcHousingGapA - 250} mm{' '}
                        <span className="text-sm text-slate-700">
                          (Code: -X-{((calcHousingGapA - 250) / 10).toFixed(1).replace(/\.0$/, '')})
                        </span>
                      </div>
                    </div>
                    <div className="text-xs space-y-1">
                      <div
                        className={`font-bold flex items-center gap-1.5 ${
                          calcHousingGapA - 250 >= 350 && calcHousingGapA - 250 < 3000
                            ? 'text-emerald-700'
                            : 'text-red-600'
                        }`}
                      >
                        {calcHousingGapA - 250 >= 350 && calcHousingGapA - 250 < 3000 ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 shrink-0" />
                        )}
                        <span>Bolt-on (min 350 mm, &lt;3000 mm)</span>
                      </div>
                      <div
                        className={`font-bold flex items-center gap-1.5 ${
                          calcHousingGapA - 250 >= 1000 && calcHousingGapA - 250 < 3000
                            ? 'text-emerald-700'
                            : 'text-amber-700'
                        }`}
                      >
                        {calcHousingGapA - 250 >= 1000 && calcHousingGapA - 250 < 3000 ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                        )}
                        <span>Plug-in (min 1000 mm, &lt;3000 mm)</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Master Component Lengths Table */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                    <h3 className="font-bold text-slate-900">
                      {t('各類母線組件標準與最小長度總表', 'Complete Busbar Component Minimum & Standard Lengths')}
                    </h3>
                    <span className="text-xs font-semibold text-slate-500">Pages 11–20, 53</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-100 text-slate-700 font-bold text-xs uppercase">
                        <tr>
                          <th className="px-5 py-3">{t('組件代碼', 'Code')}</th>
                          <th className="px-5 py-3">{t('組件名稱', 'Component Name')}</th>
                          <th className="px-5 py-3">{t('標準 / 最小尺寸要求', 'Standard / Min. Length')}</th>
                          <th className="px-5 py-3">{t('出處頁碼', 'Catalog Ref')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {[
                          ['STD', t('標準直身母線', 'Standard Straight Length'), '3000 mm (Plug-in: min 2 windows / 950-1100-950mm)', 'Page 11, 56'],
                          ['B - X', t('Bolt-on 特殊長度直身段', 'Bolt-on Special Straight Length'), 'Min. 35 cm (350 mm) | X = A - 250 mm', 'Page 11, 53'],
                          ['P - X', t('Plug-in 特殊長度直身段', 'Plug-in Special Straight Length'), 'Min. 100 cm (1000 mm) | Specify 1 or 2 sides', 'Page 11'],
                          ['U / D', t('向上 / 向下彎頭', 'Upwards / Downwards Elbow'), '250 mm center-to-joint (325 mm outer), ±1.5° tol.', 'Page 12'],
                          ['L / R', t('向左 / 向右水平彎頭', 'Left / Right Horizontal Elbow'), 'Min B = 214 mm to 541 mm (by rating table), ±1.5°', 'Page 12'],
                          ['UV / DV', t('垂直偏移彎頭', 'Upwards / Downwards Vertical Offset'), 'H = Min 25 cm (250 mm), Max 49 cm (490 mm)', 'Page 13'],
                          ['LH / RH', t('水平偏移彎頭', 'Left / Right Horizontal Offset'), 'H = Min 28 cm (280 mm), Max 427–1082 mm by rating', 'Page 13'],
                          ['KUL..KRD', t('三維組合偏移彎頭 (8種)', 'Combined 3D Offsets (8 types)'), 'H = Min 30 cm (300 mm)', 'Page 14–15'],
                          ['RD', t('變徑降容組件', 'Reduction Module'), '700 mm (Lower side protection by customer)', 'Page 17'],
                          ['DDT', t('垂直伸縮節', 'Vertical Expansion Module'), '700 mm (1 unit per floor between fixed supports)', 'Page 18, 40'],
                          ['YDT', t('水平伸縮節', 'Horizontal Expansion Module'), '1500 mm (54 mm span; every 40 m & building joints)', 'Page 18, 56'],
                          ['FDM', t('相序轉換組件', 'Phase Transposition Module'), '1500 mm (Advance approval if TOB installed after)', 'Page 19'],
                          ['S / S10,S11', t('末端封端蓋', 'End Closers'), 'S = 157 mm | S10 / S11 = 225 mm', 'Page 20']
                        ].map(([code, name, dim, ref], i) => (
                          <tr key={i} className="hover:bg-slate-50">
                            <td className="px-5 py-3 font-mono font-bold text-red-600 whitespace-nowrap">{code}</td>
                            <td className="px-5 py-3 font-medium text-slate-900">{name}</td>
                            <td className="px-5 py-3 font-semibold text-slate-800">{dim}</td>
                            <td className="px-5 py-3 text-xs font-bold text-slate-500 whitespace-nowrap">{ref}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 4. Clearances, Penetrations, Shaft Calculator & Torque */}
            {studySection === 'clearances' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
                    <div className="flex justify-between items-center">
                      <h3 className="font-bold text-slate-900 flex items-center gap-2">
                        <Compass className="w-5 h-5 text-red-600" />
                        <span>{t('水平安裝與過樑最小淨空', 'Horizontal & Beam Clearances')}</span>
                      </h3>
                      <span className="text-xs font-bold text-slate-500">Page 39–40</span>
                    </div>
                    <ul className="text-sm text-slate-700 space-y-2 list-disc pl-5">
                      <li>{t('距離牆面與樓板底面 (Wall & Slab)：最少 100 mm。', 'From Wall & Ceiling Slab: min. 100 mm.')}</li>
                      <li>{t('過結構橫樑下方 (Under Beam)：平裝 (Flatwise) 最少 100 mm；側裝 (Edgewise) 最少 20 mm。', 'Crossing under a beam: Flatwise min. 100 mm; Edgewise min. 20 mm.')}</li>
                      <li>{t('平行水平母線接頭檢修淨距：min. (A / 2) + 50 mm。', 'Parallel horizontal runs with joints: min. (A / 2) + 50 mm.')}</li>
                    </ul>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
                    <div className="flex justify-between items-center">
                      <h3 className="font-bold text-slate-900 flex items-center gap-2">
                        <Wrench className="w-5 h-5 text-red-600" />
                        <span>{t('穿牆防火、支架與鎖緊扭力', 'Penetrations, Supports & Torque')}</span>
                      </h3>
                      <span className="text-xs font-bold text-slate-500">Page 3, 39–52, 56</span>
                    </div>
                    <ul className="text-sm text-slate-700 space-y-2 list-disc pl-5">
                      <li>{t('穿牆/穿樓板：接頭中心點距牆面最少 200 mm；嚴禁使用過稀防火泥（防滲漏短路）！', 'Wall crossing: Joint >= 200 mm from wall; NEVER use excessively fluid fire mortar!')}</li>
                      <li>{t('支架規範：水平支架最大跨距 1.5 m；垂直立管每層樓前後兩側 (Front & Rear) 成對固定；嚴禁吊掛法蘭盤！', 'Supports: Max 1.5 m span; mount vertical kit on BOTH Front & Rear sides; never hang from flanges!')}</li>
                      <li>{t('安裝調試：單螺栓扭力 83 Nm (60 lbft)；完工絕緣測試 > 1 MΩ。', 'Commissioning: Torque 83 Nm (60 lbft); Insulation resistance > 1 MΩ.')}</li>
                    </ul>
                  </div>
                </div>

                {/* Interactive Riser Shaft Depth Calculator (Page 40 Fig. 8) */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h3 className="font-bold text-slate-900 flex items-center gap-2">
                      <Calculator className="w-5 h-5 text-red-600" />
                      <span>{t('垂直電井深度計算器 (Page 40 Figure 8)', 'Vertical Riser Shaft Depth Calculator (Page 40)')}</span>
                    </h3>
                    <span className="text-xs font-mono font-bold bg-red-50 text-red-700 px-3 py-1 rounded-full">
                      Shaft Depth = MDM + A + C + B + 100 mm
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 items-end bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">MDM {t('離背牆', 'Wall Gap')}</label>
                      <input
                        type="number"
                        value={calcShaft.mdm}
                        onChange={(e) => setCalcShaft({ ...calcShaft, mdm: Number(e.target.value) || 0 })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-sm font-bold bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">A {t('母線寬度', 'Busbar W')}</label>
                      <input
                        type="number"
                        value={calcShaft.a}
                        onChange={(e) => setCalcShaft({ ...calcShaft, a: Number(e.target.value) || 0 })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-sm font-bold bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">C {t('分接箱深', 'TOB Depth')}</label>
                      <input
                        type="number"
                        value={calcShaft.c}
                        onChange={(e) => setCalcShaft({ ...calcShaft, c: Number(e.target.value) || 0 })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-sm font-bold bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">B {t('箱門迴轉寬', 'Lid Swing')}</label>
                      <input
                        type="number"
                        value={calcShaft.b}
                        onChange={(e) => setCalcShaft({ ...calcShaft, b: Number(e.target.value) || 0 })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-sm font-bold bg-white"
                      />
                    </div>
                    <div className="col-span-2 sm:col-span-1 p-2.5 rounded-lg bg-slate-900 text-white text-center">
                      <div className="text-[11px] text-slate-300">{t('最小井道深度 (+100mm)', 'Min Shaft Depth')}</div>
                      <div className="text-xl font-mono font-black text-amber-400">
                        {calcShaft.mdm + calcShaft.a + calcShaft.c + calcShaft.b + 100} mm
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500">
                    {t(
                      '註：雙垂直立管並列時，兩立管間距最少 200 mm，離側牆最少 150 mm（Page 40 Figure 8 & 9）。',
                      'Note: Minimum spacing between two parallel risers is 200 mm, and minimum distance from side wall is 150 mm (Page 40 Figures 8 & 9).'
                    )}
                  </p>
                </div>
              </div>
            )}

            {/* 5. Searchable Common Phrases Glossary */}
            {studySection === 'glossary' && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <Search className="w-5 h-5 text-red-600" />
                      <span>{t('EAE Busbar 常用縮寫與專業術語速查表', 'EAE Busbar Common Phrases & BIM Glossary')}</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {t('支援輸入關鍵字或代碼（如 STD, FDM, YDT, P10, TOB）即時篩選', 'Filter by code or engineering keyword')}
                    </p>
                  </div>
                  <div className="relative w-full sm:w-72">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={glossarySearch}
                      onChange={(e) => setGlossarySearch(e.target.value)}
                      placeholder={t('搜尋術語或代碼...', 'Search code or term...')}
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-red-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {filteredGlossary.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-red-300 transition flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded bg-slate-900 text-white font-mono text-sm font-bold">
                          {item.code}
                        </span>
                        <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-100">
                          {item.ref}
                        </span>
                      </div>
                      <div className="space-y-1 text-sm">
                        {lang !== 'en' && <p className="font-semibold text-slate-900">{item.zh}</p>}
                        {lang !== 'zh' && <p className="text-slate-600 text-xs sm:text-sm">{item.en}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ===================================================================
            TAB 2: CERTIFICATION EXAM (正式認證考試 - 40 題)
        =================================================================== */}
        {activeTab === 'exam' && (
          <div className="no-print">
            {/* STAGE A: PRE-EXAM INTRO */}
            {examStage === 'intro' && (
              <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="bg-slate-900 text-white p-6 sm:p-8 border-b-4 border-red-600">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600/20 text-red-300 border border-red-500/40 text-xs font-bold mb-3">
                    <ClipboardCheck className="w-3.5 h-3.5" />
                    <span>OFFICIAL 20-QUESTION ASSESSMENT</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold">
                    {t('EAE E-Line KX BIM 建模師資格認證考試', 'EAE E-Line KX BIM Modeller Certification Exam')}
                  </h2>
                  <p className="text-sm text-slate-300 mt-2">
                    {t(
                      '每次考試從 40 題題庫隨機抽出 20 題，並打亂題目與選項順序。答對 18 題或以上即合格，並解鎖官方 PDF 認證證書。',
                      'Each attempt draws 20 questions at random from the 40-question bank and shuffles the options. Score 18 or more correct to pass and unlock your official PDF certificate.'
                    )}
                  </p>
                </div>

                <div className="p-6 sm:p-8 space-y-6">
                  {/* Exam Rules Summary */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center">
                      <div className="text-2xl font-black text-slate-900">20 {t('題', 'Qs')}</div>
                      <div className="text-xs font-semibold text-slate-500 mt-1">
                        {t('由 40 題題庫隨機抽取（單選題）', 'Drawn from a 40-question bank')}
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-center">
                      <div className="text-2xl font-black text-red-600">18/20 PASS</div>
                      <div className="text-xs font-semibold text-red-800 mt-1">
                        {t('最少須答對 18 / 20 題', 'Minimum 18 / 20 Correct')}
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
                      <div className="text-2xl font-black text-emerald-700">A4 PDF</div>
                      <div className="text-xs font-semibold text-emerald-800 mt-1">
                        {t('合格即時簽發證書', 'Instant Official Certificate')}
                      </div>
                    </div>
                  </div>

                  {/* Candidate Info Inputs */}
                  <div className="space-y-4 pt-2">
                    <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                      {t('考生資料登記（將顯示於合格證書上）', 'Candidate Registration (Printed on Certificate)')}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          {t('考生全名 (Full Name) *', 'Candidate Full Name *')}
                        </label>
                        <input
                          type="text"
                          value={candidateName}
                          onChange={(e) => setCandidateName(e.target.value)}
                          placeholder={t('例如：陳大文 Chan Tai Man', 'e.g. Chan Tai Man')}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:border-red-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          {t('部門 / 公司 / 員工編號（選填）', 'Department / Company / Staff ID (Optional)')}
                        </label>
                        <input
                          type="text"
                          value={candidateDept}
                          onChange={(e) => setCandidateDept(e.target.value)}
                          placeholder={t('例如：MEP BIM Team / BIM-028', 'e.g. MEP BIM Team')}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:border-red-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Previous Best Score Banner if exists */}
                  {bestRecord && (
                    <div
                      className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        bestRecord.passed
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-amber-50 border-amber-200 text-amber-900'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 text-sm font-semibold">
                        {bestRecord.passed ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        ) : (
                          <Info className="w-5 h-5 text-amber-600 shrink-0" />
                        )}
                        <span>
                          {t('目前最高紀錄：', 'Highest Recorded Score: ')}{' '}
                          <strong>
                            {bestRecord.scorePercent.toFixed(1)}% ({bestRecord.correctCount}/{bestRecord.totalCount})
                          </strong>{' '}
                          {bestRecord.passed
                            ? t('— 已解鎖合格證書！', '— Certificate Unlocked!')
                            : t('— 尚未答對 18 題', '— Below 18 Correct')}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {bestRecord.passed && (
                          <button
                            onClick={() => setActiveTab('cert')}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition"
                          >
                            {t('查看證書', 'View Certificate')}
                          </button>
                        )}
                        <button
                          onClick={resetSavedProgress}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-600 text-xs font-semibold hover:bg-slate-100 transition"
                        >
                          {t('清除紀錄', 'Reset')}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Start Action */}
                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <button
                      onClick={() => setActiveTab('study')}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>{t('先複習考前重點', 'Review Study Notes First')}</span>
                    </button>

                    <button
                      onClick={startNewExam}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-base shadow-lg shadow-red-600/20 transition"
                    >
                      <span>{t('開始 20 題認證考試', 'Begin 20-Question Exam')}</span>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* STAGE B: ACTIVE 40-QUESTION EXAM */}
            {examStage === 'active' && examQuestions.length > 0 && (() => {
              const currentQ = examQuestions[currentIdx];
              const currentModule = EXAM_MODULES.find((m) => m.id === currentQ.moduleId);
              const isFlagged = Boolean(flagged[currentQ.id]);
              const selectedOptId = answers[currentQ.id];
              const progressPct = Math.round((answeredCount / examQuestions.length) * 100);

              return (
                <div className="space-y-5">
                  {/* Sticky Exam Status Bar */}
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                        <ClipboardCheck className="w-4 h-4 text-red-600" />
                        <span>
                          {t('已作答：', 'Answered: ')}
                          <span className="text-red-600 font-mono text-base">{answeredCount}</span> / {examQuestions.length}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-sm font-mono font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-lg">
                        <Clock className="w-4 h-4 text-slate-500" />
                        <span>{formatDuration(elapsedSec)}</span>
                      </div>
                    </div>

                    <div className="flex-1 min-w-[180px] max-w-md hidden md:block">
                      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-red-600 transition-all duration-300"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>

                    <button
                      onClick={() => setShowSubmitConfirm(true)}
                      className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-red-600 text-white text-sm font-bold transition shadow-sm"
                    >
                      {t('交卷並計分', 'Submit Exam')}
                    </button>
                  </div>

                  {/* Main Exam Grid: Question Card + 1-40 Navigator */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Question Card (8 cols) */}
                    <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
                      {/* Question Header */}
                      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                        <div className="space-y-1">
                          <span className="inline-block text-xs font-bold text-red-600 uppercase tracking-wider">
                            {currentModule ? t(currentModule.zh, currentModule.en) : ''}
                          </span>
                          <div className="text-xs text-slate-400 font-semibold">
                            {t(`第 ${currentIdx + 1} 題，共 ${examQuestions.length} 題`, `Question ${currentIdx + 1} of ${examQuestions.length}`)}
                          </div>
                        </div>

                        <button
                          onClick={() =>
                            setFlagged((prev) => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }))
                          }
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                            isFlagged
                              ? 'bg-amber-100 border-amber-400 text-amber-900'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <Flag className={`w-3.5 h-3.5 ${isFlagged ? 'fill-amber-500 text-amber-600' : ''}`} />
                          <span>{isFlagged ? t('已標記待查', 'Flagged') : t('標記待查', 'Flag')}</span>
                        </button>
                      </div>

                      {/* Question Stem */}
                      <div className="space-y-2.5">
                        {lang !== 'en' && (
                          <h3 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                            <span className="text-red-600 font-mono mr-2">Q{currentIdx + 1}.</span>
                            {currentQ.qZh}
                          </h3>
                        )}
                        {lang !== 'zh' && (
                          <p
                            className={`${
                              lang === 'bi'
                                ? 'text-sm sm:text-base text-slate-600 font-medium'
                                : 'text-lg sm:text-xl font-bold text-slate-900'
                            } leading-relaxed`}
                          >
                            {lang === 'en' && (
                              <span className="text-red-600 font-mono mr-2">Q{currentIdx + 1}.</span>
                            )}
                            {currentQ.qEn}
                          </p>
                        )}
                      </div>

                      {/* Options List */}
                      <div className="space-y-3 pt-1">
                        {currentQ.shuffledOptions.map((opt, oIdx) => {
                          const letter = String.fromCharCode(65 + oIdx);
                          const isSelected = selectedOptId === opt.id;
                          return (
                            <button
                              key={opt.id}
                              onClick={() =>
                                setAnswers((prev) => ({ ...prev, [currentQ.id]: opt.id }))
                              }
                              className={`w-full text-left p-4 rounded-xl border-2 transition flex items-start gap-3.5 ${
                                isSelected
                                  ? 'border-red-600 bg-red-50/60 shadow-sm'
                                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                              }`}
                            >
                              <span
                                className={`w-7 h-7 rounded-lg font-mono text-sm font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                                  isSelected
                                    ? 'bg-red-600 text-white'
                                    : 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {letter}
                              </span>
                              <div className="space-y-1 flex-1">
                                {lang !== 'en' && (
                                  <div className="font-semibold text-slate-900 text-sm sm:text-base">
                                    {opt.zh}
                                  </div>
                                )}
                                {lang !== 'zh' && (
                                  <div
                                    className={`${
                                      lang === 'bi'
                                        ? 'text-xs sm:text-sm text-slate-600'
                                        : 'font-semibold text-slate-900 text-sm sm:text-base'
                                    }`}
                                  >
                                    {opt.en}
                                  </div>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Prev / Next Navigation */}
                      <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                        <button
                          disabled={currentIdx === 0}
                          onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-700 disabled:opacity-40 hover:bg-slate-50 transition"
                        >
                          <ChevronLeft className="w-4 h-4" />
                          <span>{t('上一題', 'Previous')}</span>
                        </button>

                        {currentIdx < examQuestions.length - 1 ? (
                          <button
                            onClick={() =>
                              setCurrentIdx((i) => Math.min(examQuestions.length - 1, i + 1))
                            }
                            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold transition"
                          >
                            <span>{t('下一題', 'Next')}</span>
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => setShowSubmitConfirm(true)}
                            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-bold shadow-md transition"
                          >
                            <Check className="w-4 h-4" />
                            <span>{t('完成並交卷', 'Finish & Submit')}</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Question 1-40 Navigator Panel (4 cols) */}
                    <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold text-slate-900">
                          {t(`題號導覽 (1–${examQuestions.length})`, `Question Navigator (1–${examQuestions.length})`)}
                        </h4>
                        <span className="text-xs text-slate-500 font-semibold">
                          {examQuestions.length - answeredCount} {t('題未答', 'left')}
                        </span>
                      </div>

                      <div className="grid grid-cols-8 sm:grid-cols-10 lg:grid-cols-5 gap-2">
                        {examQuestions.map((q, idx) => {
                          const isCurrent = idx === currentIdx;
                          const isAns = Boolean(answers[q.id]);
                          const isFlg = Boolean(flagged[q.id]);
                          let btnStyle = 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200';
                          if (isAns) {
                            btnStyle = 'bg-emerald-50 text-emerald-800 border-emerald-300 font-bold';
                          }
                          if (isFlg) {
                            btnStyle = 'bg-amber-100 text-amber-900 border-amber-400 font-bold';
                          }
                          if (isCurrent) {
                            btnStyle += ' ring-2 ring-red-600 ring-offset-1';
                          }

                          return (
                            <button
                              key={q.id}
                              onClick={() => setCurrentIdx(idx)}
                              className={`h-9 rounded-lg border text-xs font-mono transition flex items-center justify-center relative ${btnStyle}`}
                            >
                              {idx + 1}
                              {isFlg && (
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-600 absolute top-1 right-1" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* Legend */}
                      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-[11px] text-slate-600 font-medium">
                        <div className="flex items-center gap-1.5">
                          <span className="w-3 h-3 rounded bg-emerald-100 border border-emerald-400 inline-block" />
                          <span>{t('已作答', 'Answered')}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="w-3 h-3 rounded bg-amber-100 border border-amber-400 inline-block" />
                          <span>{t('已標記', 'Flagged')}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="w-3 h-3 rounded bg-slate-100 border border-slate-300 inline-block" />
                          <span>{t('未作答', 'Unanswered')}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Custom Modal Confirmation Dialog (No browser alert/confirm) */}
                  {showSubmitConfirm && (
                    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
                      <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                              answeredCount < examQuestions.length
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            {answeredCount < examQuestions.length ? (
                              <AlertTriangle className="w-5 h-5" />
                            ) : (
                              <FileCheck2 className="w-5 h-5" />
                            )}
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-slate-900">
                              {t('確認提交認證考卷？', 'Submit Certification Exam?')}
                            </h3>
                            <p className="text-xs text-slate-500">
                              {t('提交後系統將立即計算成績與檢視詳解', 'Your score and full review will be generated immediately')}
                            </p>
                          </div>
                        </div>

                        {answeredCount < examQuestions.length ? (
                          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-900 font-medium">
                            ⚠️{' '}
                            {t(
                              `您尚有 ${examQuestions.length - answeredCount} 題未作答！未作答題目將以 0 分計算（合格門檻為答對 ${PASS_CORRECT_COUNT}/${EXAM_DRAW_COUNT} 題）。`,
                              `You still have ${examQuestions.length - answeredCount} unanswered question(s)! Unanswered items count as incorrect (${PASS_CORRECT_COUNT}/${EXAM_DRAW_COUNT} correct required to pass).`
                            )}
                          </div>
                        ) : (
                          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-700">
                            {t(
                              `您已完成全部 ${examQuestions.length} 題作答。準備好提交並查看是否答對 ${PASS_CORRECT_COUNT} 題嗎？`,
                              `All ${examQuestions.length} questions have been answered. Ready to grade your exam?`
                            )}
                          </div>
                        )}

                        <div className="flex items-center justify-end gap-3 pt-2">
                          <button
                            onClick={() => setShowSubmitConfirm(false)}
                            className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            {t('返回檢查', 'Back to Exam')}
                          </button>
                          <button
                            onClick={finalizeExam}
                            className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-bold shadow-sm"
                          >
                            {t('確認交卷', 'Confirm & Grade')}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* STAGE C: EXAM RESULT & DETAILED EXPLANATION REVIEW */}
            {examStage === 'result' && lastResult && (
              <div className="space-y-6">
                {/* Result Hero Banner */}
                <div
                  className={`rounded-2xl p-6 sm:p-8 border-2 shadow-sm ${
                    lastResult.passed
                      ? 'bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-900 text-white border-emerald-500'
                      : 'bg-gradient-to-br from-red-950 via-slate-900 to-slate-900 text-white border-red-500'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="space-y-2">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-white/10 border border-white/20">
                        {lastResult.passed ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            <span className="text-emerald-300">PASSED — CERTIFIED (18/20)</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4 text-red-400" />
                            <span className="text-red-300">NOT PASSED — BELOW 18/20</span>
                          </>
                        )}
                      </div>

                      <h2 className="text-2xl sm:text-3xl font-extrabold">
                        {lastResult.passed
                          ? t('恭喜合格！您已通過 EAE E-Line KX BIM 專業認證考核', 'Congratulations! You Passed the EAE E-Line KX BIM Assessment')
                          : t('未達答對 18 題的合格門檻，請檢視下方錯題解析後重新挑戰', 'Fewer than 18 correct — Review Explanations & Retake')}
                      </h2>

                      <p className="text-sm text-slate-300">
                        {t(
                          `答對題數：${lastResult.correctCount} / ${lastResult.totalCount} 題 • 作答時間：${formatDuration(lastResult.durationSec)} • 合格標準：${PASS_CORRECT_COUNT}/${EXAM_DRAW_COUNT}`,
                          `Correct Answers: ${lastResult.correctCount} / ${lastResult.totalCount} • Time: ${formatDuration(lastResult.durationSec)} • Passing Standard: ${PASS_CORRECT_COUNT}/${EXAM_DRAW_COUNT}`
                        )}
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 shrink-0">
                      <div className="bg-white/10 backdrop-blur-xs rounded-2xl px-6 py-4 text-center border border-white/15">
                        <div className="text-xs uppercase text-slate-300 font-bold">
                          {t('最終得分', 'Final Score')}
                        </div>
                        <div
                          className={`text-4xl font-mono font-black ${
                            lastResult.passed ? 'text-emerald-400' : 'text-red-400'
                          }`}
                        >
                          {lastResult.scorePercent.toFixed(1)}%
                        </div>
                      </div>

                      <div className="flex flex-col gap-2.5">
                        {lastResult.passed && (
                          <button
                            onClick={() => setActiveTab('cert')}
                            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm shadow-lg transition"
                          >
                            <Award className="w-5 h-5" />
                            <span>{t('領取及列印合格證書', 'Claim & Print Certificate')}</span>
                          </button>
                        )}
                        <button
                          onClick={startNewExam}
                          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs sm:text-sm transition"
                        >
                          <RotateCcw className="w-4 h-4" />
                          <span>{t('隨機抽題重考', 'Retake Randomized Exam')}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 5-Module Accuracy Breakdown */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
                  <h3 className="text-base font-bold text-slate-900">
                    {t('五大知識模組得分表現分析', 'Performance Breakdown by Knowledge Module')}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                    {EXAM_MODULES.map((m) => {
                      const stat = lastResult.moduleStats[m.id] || { correct: 0, total: 0 };
                      const pct = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
                      return (
                        <div key={m.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                          <div className="text-xs font-bold text-slate-700 line-clamp-2 min-h-[2rem]">
                            {m.zh} / {m.en}
                          </div>
                          <div className="flex items-baseline justify-between">
                            <span className="text-lg font-mono font-black text-slate-900">
                              {stat.total === 0 ? t('未抽到', 'Not drawn') : `${stat.correct}/${stat.total}`}
                            </span>
                            <span
                              className={`text-xs font-bold ${
                                stat.total === 0
                                  ? 'text-slate-400'
                                  : pct >= 90
                                    ? 'text-emerald-600'
                                    : 'text-amber-600'
                              }`}
                            >
                              {stat.total === 0 ? '—' : `${pct}%`}
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${pct >= 90 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Detailed Question Review Filter & List */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <h3 className="text-lg font-bold text-slate-900">
                      {t('題目詳解與原廠手冊頁碼出處檢視', 'Detailed Answer Review & Catalog Citations')}
                    </h3>
                    <div className="flex items-center gap-2">
                      {[
                        { id: 'all', label: t(`全部 (${examQuestions.length})`, `All (${examQuestions.length})`) },
                        {
                          id: 'wrong',
                          label: t(
                            `答錯/未答 (${lastResult.totalCount - lastResult.correctCount})`,
                            `Incorrect (${lastResult.totalCount - lastResult.correctCount})`
                          )
                        },
                        {
                          id: 'flagged',
                          label: t(
                            `標記題目 (${Object.values(flagged).filter(Boolean).length})`,
                            `Flagged (${Object.values(flagged).filter(Boolean).length})`
                          )
                        }
                      ].map((f) => (
                        <button
                          key={f.id}
                          onClick={() => setReviewFilter(f.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                            reviewFilter === f.id
                              ? 'bg-slate-900 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    {examQuestions
                      .map((q, idx) => ({ q, idx }))
                      .filter(({ q }) => {
                        const chosen = answers[q.id];
                        const correctOpt = q.options.find((o) => o.isCorrect);
                        const isRight = chosen && correctOpt && chosen === correctOpt.id;
                        if (reviewFilter === 'wrong') return !isRight;
                        if (reviewFilter === 'flagged') return Boolean(flagged[q.id]);
                        return true;
                      })
                      .map(({ q, idx }) => {
                        const chosenId = answers[q.id];
                        const chosenOpt = q.options.find((o) => o.id === chosenId);
                        const correctOpt = q.options.find((o) => o.isCorrect);
                        const isRight = Boolean(chosenOpt && correctOpt && chosenOpt.id === correctOpt.id);

                        return (
                          <div
                            key={q.id}
                            className={`p-5 rounded-xl border space-y-3 ${
                              isRight
                                ? 'bg-emerald-50/30 border-emerald-200'
                                : 'bg-red-50/40 border-red-200'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full ${
                                  isRight
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-red-100 text-red-800'
                                }`}
                              >
                                {isRight ? (
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                ) : (
                                  <XCircle className="w-3.5 h-3.5" />
                                )}
                                <span>
                                  #{idx + 1} — {isRight ? t('答對', 'Correct') : t('答錯', 'Incorrect')}
                                </span>
                              </span>
                              <span className="text-xs font-mono font-bold text-slate-600 bg-white px-2.5 py-0.5 rounded border border-slate-200">
                                EAE Catalog {q.ref}
                              </span>
                            </div>

                            <div className="space-y-1">
                              {lang !== 'en' && <p className="font-bold text-slate-900 text-sm sm:text-base">{q.qZh}</p>}
                              {lang !== 'zh' && <p className="text-slate-700 text-xs sm:text-sm">{q.qEn}</p>}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs sm:text-sm">
                              <div
                                className={`p-3 rounded-lg border ${
                                  isRight
                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                    : 'bg-red-50 border-red-200 text-red-900'
                                }`}
                              >
                                <div className="font-bold opacity-75 mb-0.5">
                                  {t('您的選擇：', 'Your Answer:')}
                                </div>
                                <div className="font-semibold">
                                  {chosenOpt
                                    ? t(chosenOpt.zh, chosenOpt.en)
                                    : t('（未作答）', '(No Answer Selected)')}
                                </div>
                              </div>

                              {!isRight && correctOpt && (
                                <div className="p-3 rounded-lg border bg-emerald-50 border-emerald-200 text-emerald-900">
                                  <div className="font-bold opacity-75 mb-0.5">
                                    {t('正確答案：', 'Correct Answer:')}
                                  </div>
                                  <div className="font-semibold">
                                    {t(correctOpt.zh, correctOpt.en)}
                                  </div>
                                </div>
                              )}
                            </div>

                            <div className="p-3.5 rounded-lg bg-white border border-slate-200 text-xs sm:text-sm text-slate-700 space-y-1">
                              <div className="font-bold text-slate-900">
                                💡 {t('技術解析：', 'Technical Explanation:')}
                              </div>
                              {lang !== 'en' && <p>{q.expZh}</p>}
                              {lang !== 'zh' && <p className="text-slate-600">{q.expEn}</p>}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ===================================================================
            TAB 3: CERTIFICATE GENERATOR & PDF EXPORT (純英文 A4 橫向合格證書生成與文案模板)
        =================================================================== */}
        {activeTab === 'cert' && (
          <div>
            {/* Mode Switcher Banner for Trainer vs Strict 90% Candidate Lock */}
            {!isCertUnlocked && (
              <div className="no-print mb-5 bg-slate-900 text-white rounded-2xl p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-slate-700">
                <div className="flex items-center gap-3">
                  <Eye className="w-5 h-5 text-sky-400 shrink-0" />
                  <div className="text-xs sm:text-sm">
                    <span className="font-bold text-sky-300">
                      {t('導師證書模板預覽模式 (Trainer Template Mode)：', 'Trainer Template Preview Mode: ')}
                    </span>
                    <span className="text-slate-300">
                      {templatePreviewMode
                        ? t(
                            '目前已開啟純英文 A4 橫向證書預覽與匯出功能；學員正式考核仍須答對 18 / 20 題方可獲得個人成績認證。',
                            'Pure English A4 Landscape PDF Certificate & Copy Template unlocked for preview/export. Switch off to test the candidate lock screen.'
                          )
                        : t(
                            '目前已切換為學員鎖定狀態（須在抽中的 20 題裡答對 18 題方可解鎖證書）。',
                            'Currently showing strict Candidate Lock Mode (18 of 20 correct required).'
                          )}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setTemplatePreviewMode((prev) => !prev)}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 whitespace-nowrap transition"
                >
                  {templatePreviewMode
                    ? t('切換預覽「學員未合格鎖定畫面」', 'Test Candidate Lock View')
                    : t('開啟「導師證書模板預覽」', 'Enable Trainer Template Preview')}
                </button>
              </div>
            )}

            {/* LOCKED STATE IF CANDIDATE LOCK MODE & NOT YET PASSED (< 90%) */}
            {!canViewCert ? (
              <div className="no-print max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center space-y-5">
                <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-500 mx-auto flex items-center justify-center">
                  <Lock className="w-8 h-8" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-extrabold text-slate-900">
                    Official Certificate Locked (90% Pass Required)
                  </h2>
                  <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                    {t(
                      '您必須先完成「EAE E-Line KX 匯流排 BIM 建模師認證考試」（由 40 題題庫抽取 20 題），並至少答對 18 題，系統方會解鎖並簽發 Manly-Tech Engineering Ltd 官方純英文 A4 PDF 認證證書。',
                      'Complete the EAE E-Line KX Busbar BIM Certification Exam — 20 questions drawn from the 40-question bank — with at least 18 correct to unlock your official Manly-Tech Engineering Ltd A4 Landscape PDF certificate.'
                    )}
                  </p>
                </div>

                {bestRecord && (
                  <div className="inline-block px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900">
                    Current Best Score: {bestRecord.scorePercent.toFixed(1)}% ({bestRecord.correctCount}/{bestRecord.totalCount}) — Need{' '}
                    {Math.max(0, PASS_CORRECT_COUNT - bestRecord.correctCount)} more correct to pass
                  </div>
                )}

                <div className="pt-2">
                  <button
                    onClick={() => setActiveTab('exam')}
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm shadow-md transition"
                  >
                    <ClipboardCheck className="w-4 h-4" />
                    <span>{t('前往參加認證考試', 'Go to Certification Exam')}</span>
                  </button>
                </div>
              </div>
            ) : (
              /* UNLOCKED PURE ENGLISH A4 LANDSCAPE CERTIFICATE + COPYABLE ENGLISH WORDING TEMPLATE */
              <div className="space-y-6">
                {/* Customization & Export Controls (Hidden when printing) */}
                <div className="no-print bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                    <div>
                      <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-sky-800 bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-full mb-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-sky-600" />
                        <span>
                          MANLY-TECH ENGINEERING LTD • A4 LANDSCAPE CERTIFICATE
                        </span>
                      </div>
                      <h2 className="text-xl font-extrabold text-slate-900">
                        {t(
                          'A4 橫向 PDF 認證證書生成器（Manly-Tech Engineering Ltd）',
                          'Official A4 Landscape PDF Certificate Generator'
                        )}
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        onClick={handleDownloadPdf}
                        disabled={isDownloadingPdf}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white font-bold text-sm shadow-md transition"
                      >
                        <Download className="w-4 h-4" />
                        <span>
                          {isDownloadingPdf
                            ? 'Generating A4 PDF...'
                            : t('下載 A4 橫向 PDF 證書', 'Download A4 Landscape PDF')}
                        </span>
                      </button>

                      <button
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-sm transition"
                      >
                        <Printer className="w-4 h-4" />
                        <span>{t('直接列印 (A4 橫向)', 'Print A4 Landscape')}</span>
                      </button>
                    </div>
                  </div>

                  {/* Live Certificate Inputs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Recipient Name (English) *
                      </label>
                      <input
                        type="text"
                        value={candidateName}
                        onChange={(e) => setCandidateName(e.target.value)}
                        placeholder="e.g. CHAN TAI MAN"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:border-sky-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Department / Position (Optional)
                      </label>
                      <input
                        type="text"
                        value={candidateDept}
                        onChange={(e) => setCandidateDept(e.target.value)}
                        placeholder="e.g. BIM Modeller — MEP Division"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:border-sky-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Assistant BIM Manager
                      </label>
                      <input
                        type="text"
                        value={trainerName}
                        onChange={(e) => setTrainerName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:border-sky-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Managing Director Signatory
                      </label>
                      <input
                        type="text"
                        value={directorName}
                        onChange={(e) => setDirectorName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:border-sky-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Date of Issue
                      </label>
                      <input
                        type="date"
                        value={certDate}
                        onChange={(e) => setCertDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono font-semibold focus:outline-none focus:border-sky-600"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end pt-1 text-xs text-slate-500">
                    <span className="font-mono">Size: 297mm × 210mm (A4 Landscape)</span>
                  </div>
                </div>

                {/* High-Resolution A4 Landscape Certificate Canvas Preview (Also serves @media print) */}
                <div className="print-certificate-only bg-slate-200/80 rounded-2xl p-3 sm:p-6 border border-slate-300 flex items-center justify-center overflow-hidden">
                  <canvas
                    ref={certCanvasRef}
                    className="w-full max-w-5xl h-auto rounded-lg shadow-2xl bg-white border border-slate-300"
                  />
                </div>

                {/* Copyable Pure English Certificate Wording Template Card */}
                <div className="no-print bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">
                        {t(
                          '純英文證書標準文案模板 (Pure English Certificate Copy Template)',
                          'Pure English Certificate Copy Template (Ready to Copy)'
                        )}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {t(
                          '以下純英文證書內文會隨上方欄位即時同步更新，可直接複製用於印刷稿、HR 檔案或郵件通知',
                          'Standardized pure English wording synchronized with your fields above'
                        )}
                      </p>
                    </div>
                    <button
                      onClick={handleCopyEnglishTemplate}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition self-start sm:self-auto"
                    >
                      {copiedWording ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Copied to Clipboard!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>{t('一鍵複製純英文文案', 'Copy English Wording')}</span>
                        </>
                      )}
                    </button>
                  </div>

                  <pre className="p-4 sm:p-5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-mono text-slate-800 whitespace-pre-wrap leading-relaxed overflow-x-auto">
                    {pureEnglishTemplateCopy}
                  </pre>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}