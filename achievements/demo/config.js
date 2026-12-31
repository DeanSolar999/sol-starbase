export const rules={
  "version": "1.1-planning",
  "timezone": "Asia/Taipei",
  "cancel_minutes": 120,
  "window_days": 180,
  "no_show_weight": 3,
  "base_good": 10,
  "home_window": 20,
  "active_days": [
    "月",
    "火",
    "水",
    "木",
    "土",
    "日"
  ],
  "reserved_day": "金",
  "voyage": [
    1,
    26,
    52,
    104,
    156,
    208,
    312
  ],
  "venue": [
    1,
    5,
    13,
    26,
    52
  ],
  "guide_draft": [
    1,
    5,
    15,
    30,
    52,
    100
  ],
  "synchronization": 6,
  "future_gate": 7,
  "credit_colors_draft": [
    [
      100,
      "#7DF9FF"
    ],
    [
      98,
      "#368BFF"
    ],
    [
      95,
      "#20E3A2"
    ],
    [
      90,
      "#FFD84D"
    ],
    [
      80,
      "#FF923D"
    ],
    [
      0,
      "#FF4757"
    ]
  ],
  "personal_next_day": "12:00",
  "leader_next_monday": "09:00",
  "civilization": [
    1,
    2,
    4,
    6,
    8,
    12
  ],
  "facilities": [
    "觀測衛星",
    "通訊衛星",
    "軌道太空站",
    "星際基地",
    "行星防衛艦隊",
    "環星太空城"
  ],
  "awaken": {
    "min_venue_sessions": 52,
    "min_venue_quarters": 12,
    "scope": "same_venue",
    "projection_requires_current_contract": true
  }
}

export const halls=[
  {
    "venue": "月曜南港",
    "guardian": "二郎神與哮天犬",
    "civilization": "月銀文明・銀白弦月",
    "domain": "天眼月宮",
    "effect": "二郎神天眼投出月光掃描線，弦月要塞展開。",
    "index": 0,
    "name": "月曜南港",
    "key": "mon",
    "tone": "#c6e4ff",
    "title": "月影先鋒"
  },
  {
    "venue": "月曜小鹿",
    "guardian": "二郎神與哮天犬",
    "civilization": "稜晶文明・浮空晶簇",
    "domain": "紫晶幻境",
    "effect": "紫晶折射出哮天犬星影，保留二郎神與哮天犬的原館身分。",
    "index": 1,
    "name": "月曜小鹿",
    "key": "xiaolu",
    "tone": "#d591ff",
    "title": "紫晶行者"
  },
  {
    "venue": "火曜敦化",
    "guardian": "關聖帝君",
    "civilization": "熔核文明・重甲管線",
    "domain": "青龍武聖殿",
    "effect": "關聖帝君的青龍光紋沿熔岩艦體流動。",
    "index": 2,
    "name": "火曜成功",
    "key": "tue",
    "tone": "#ff6239",
    "title": "熔核戰將"
  },
  {
    "venue": "水曜森域",
    "guardian": "媽祖",
    "civilization": "雷霆文明・電磁線圈",
    "domain": "天后星海",
    "effect": "媽祖的藍色神光從風暴中心展開護盾。",
    "index": 3,
    "name": "水曜森域",
    "key": "mazu",
    "tone": "#58aeff",
    "title": "深淵領航官"
  },
  {
    "venue": "水曜二重",
    "guardian": "水仙尊王・大禹",
    "civilization": "潮汐文明・流體金屬",
    "domain": "鎮海神域",
    "effect": "水仙尊王與大禹立於水幕，雙層潮汐環向外擴散。",
    "index": 4,
    "name": "水曜二重",
    "key": "wed",
    "tone": "#54ffe9",
    "title": "潮汐掌控者"
  },
  {
    "venue": "木曜大同",
    "guardian": "月老",
    "civilization": "生態文明・樹狀結構",
    "domain": "姻緣星羅",
    "effect": "月老紅線沿世界樹連接觀測衛星與環星城。",
    "index": 5,
    "name": "木曜大同",
    "key": "thu",
    "tone": "#91ed69",
    "title": "翡翠守望者"
  },
  {
    "venue": "土曜興雅",
    "guardian": "土地公",
    "civilization": "黃金文明・重力齒輪",
    "domain": "福德金闕",
    "effect": "土地公的琥珀金光點亮同心機械環。",
    "index": 6,
    "name": "土曜華江",
    "key": "sat",
    "tone": "#ffd06a",
    "title": "星環統御者"
  },
  {
    "venue": "日曜中正",
    "guardian": "齊天大聖",
    "civilization": "恆星文明・聚能光帆",
    "domain": "齊天凌霄",
    "effect": "齊天大聖的金箍光環與日冕光翼同步展開。",
    "index": 7,
    "name": "日曜銘傳",
    "key": "sun",
    "tone": "#ff9f3d",
    "title": "日冕執政官"
  }
]
export const skies=[{"start":5,"name":"清晨","scene":"晨曦雲海","plate":"dawn.png","--shroud":"#16102752","--glint":"#ffe1a5"},{"start":8,"name":"白天","scene":"蔚藍地球","plate":"daylight.png","--shroud":"#00113162","--glint":"#a2eeff"},{"start":17,"name":"黃昏","scene":"日食餘暉","plate":"dusk.png","--shroud":"#1807163b","--glint":"#ffb362"},{"start":19,"name":"夜晚","scene":"銀河流星雨","plate":"nebula.png","--shroud":"#04091c1a","--glint":"#a9d6ff"},{"start":23,"name":"深夜","scene":"月下極光","plate":"midnight.png","--shroud":"#01081820","--glint":"#86ffdc"}]
