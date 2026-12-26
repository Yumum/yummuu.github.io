/* ==========================================================================
   十二星座 · 星表与连线（可直接编辑）
   --------------------------------------------------------------------------
   每个月一个星座，数组按 month 1–12 排列。URL 规则见 js/app.js：
     /2  或  /?month=2   → 二月水瓶座；不带数字时用浏览器的当前月份。
   每颗星：
     hip    Hipparcos 编号（用于与 lines / trunk / labels 对应，不能重复）
     name   专名（可留空）；ra / dec 为 J2000 赤经、赤纬（度）
     mag    视星等（越小越亮，星点越大）
     bv     实测 B−V 色指数（越小越蓝，越大越红）——app.js 由它决定星点冷暖
     spect  （仅水瓶座设计稿）光谱型——app.js 同样用它决定星点冷暖
   每个星座：
     center 赤经/赤纬中心（度）；scale 切平面缩放；一起决定真实形状与大小
     element 风象 air / 水象 water / 土象 earth / 火象 fire，配色见下方 ELEMENTS
     lines  连线，每条是 Hipparcos 编号数组，相邻编号之间画线
     trunk  流光经过的主干（编号数组，须全部出现在 stars 中）
     labels 恒星名标注：hip / text / dx / dy / align
   数据来源：d3-celestial stars.8（HYG 派生，41411 颗星，视星等与 B−V 色指数）
     与 Stellarium modern 天空文化（连线与恒星专名）。
     水瓶座沿用设计稿的 HYG v4.1 光谱型子集与连接方式。
   ========================================================================== */
window.ZODIAC = {
  "elements": {
    "air": {
      "zh": "风象",
      "en": "AIR",
      "line": [
        205,
        226,
        241
      ],
      "label": "#e4eef7",
      "labelRule": "#b9d6eb",
      "flowA": "#ffe1b6",
      "flowB": "#c3f0ff",
      "lineAlpha": [
        0.36,
        0.58
      ]
    },
    "water": {
      "zh": "水象",
      "en": "WATER",
      "line": [
        135,
        194,
        231
      ],
      "label": "#c9e8f8",
      "labelRule": "#8cc7e4",
      "flowA": "#d7f4ff",
      "flowB": "#58c2eb",
      "lineAlpha": [
        0.4,
        0.62
      ]
    },
    "earth": {
      "zh": "土象",
      "en": "EARTH",
      "line": [
        174,
        207,
        145
      ],
      "label": "#dfecd2",
      "labelRule": "#aecb98",
      "flowA": "#f0f6c8",
      "flowB": "#a8d58c",
      "lineAlpha": [
        0.4,
        0.62
      ]
    },
    "fire": {
      "zh": "火象",
      "en": "FIRE",
      "line": [
        243,
        176,
        117
      ],
      "label": "#ffe4c8",
      "labelRule": "#e7b68c",
      "flowA": "#ffe5bc",
      "flowB": "#ffa06f",
      "lineAlpha": [
        0.4,
        0.62
      ]
    }
  },
  "months": [
    {
      "month": 1,
      "id": "capricornus",
      "zh": "摩羯座",
      "en": "Capricornus",
      "abbr": "Cap",
      "element": "earth",
      "center": {
        "ra": 315.6369,
        "dec": -19.732
      },
      "scale": 3.7947,
      "stars": [
        {
          "hip": 100064,
          "name": "Algedi",
          "ra": 304.5136,
          "dec": -12.5449,
          "mag": 3.58,
          "bv": 0.883
        },
        {
          "hip": 100345,
          "name": "Dabih",
          "ra": 305.2528,
          "dec": -14.7814,
          "mag": 3.05,
          "bv": 0.79
        },
        {
          "hip": 104139,
          "name": "",
          "ra": 316.4868,
          "dec": -17.2329,
          "mag": 4.08,
          "bv": -0.01
        },
        {
          "hip": 105515,
          "name": "",
          "ra": 320.5617,
          "dec": -16.8345,
          "mag": 4.28,
          "bv": 0.888
        },
        {
          "hip": 106985,
          "name": "Nashira",
          "ra": 325.0227,
          "dec": -16.6623,
          "mag": 3.69,
          "bv": 0.32
        },
        {
          "hip": 107556,
          "name": "Deneb Algedi",
          "ra": 326.7602,
          "dec": -16.1273,
          "mag": 2.85,
          "bv": 0.18
        },
        {
          "hip": 105881,
          "name": "",
          "ra": 321.6668,
          "dec": -22.4113,
          "mag": 3.77,
          "bv": 1.002
        },
        {
          "hip": 102485,
          "name": "",
          "ra": 311.5239,
          "dec": -25.2709,
          "mag": 4.13,
          "bv": 0.426
        },
        {
          "hip": 102978,
          "name": "",
          "ra": 312.9554,
          "dec": -26.9191,
          "mag": 4.12,
          "bv": 1.633
        }
      ],
      "lines": [
        [
          100064,
          100345,
          104139,
          105515,
          106985,
          107556
        ],
        [
          105515,
          105881,
          104139
        ],
        [
          100345,
          102485
        ],
        [
          104139,
          102978
        ]
      ],
      "trunk": [
        100064,
        100345,
        104139,
        105515,
        106985,
        107556
      ],
      "labels": [
        {
          "hip": 107556,
          "text": "DENEB ALGEDI",
          "dx": -15,
          "dy": 20,
          "align": "right"
        },
        {
          "hip": 100345,
          "text": "DABIH",
          "dx": 15,
          "dy": 20,
          "align": "left"
        },
        {
          "hip": 100064,
          "text": "ALGEDI",
          "dx": 15,
          "dy": 20,
          "align": "left"
        }
      ]
    },
    {
      "month": 2,
      "id": "aquarius",
      "zh": "水瓶座",
      "en": "Aquarius",
      "abbr": "Aqr",
      "element": "air",
      "center": {
        "ra": 331.3308,
        "dec": -9.8975045
      },
      "scale": 2.42,
      "sourceNote": "HYG v4.1 位置/星等/光谱型；Stellarium modern 连线 + 传统水壶 ζ–π 支线",
      "stars": [
        {
          "hip": 102618,
          "bayer": "ε",
          "name": "Albali",
          "ra": 311.91897,
          "dec": -9.49578,
          "mag": 3.78,
          "spect": "A1V"
        },
        {
          "hip": 106278,
          "bayer": "β",
          "name": "Sadalsuud",
          "ra": 322.88973,
          "dec": -5.57117,
          "mag": 2.9,
          "spect": "G0Ib"
        },
        {
          "hip": 109074,
          "bayer": "α",
          "name": "Sadalmelik",
          "ra": 331.44599,
          "dec": -0.31985,
          "mag": 2.95,
          "spect": "G2Ib"
        },
        {
          "hip": 110395,
          "bayer": "γ",
          "name": "Sadachbia",
          "ra": 335.41407,
          "dec": -1.38733,
          "mag": 3.86,
          "spect": "A0V"
        },
        {
          "hip": 110960,
          "bayer": "ζ",
          "name": "",
          "ra": 337.20797,
          "dec": -0.01997,
          "mag": 3.65,
          "spect": "F3III-IV"
        },
        {
          "hip": 111497,
          "bayer": "η",
          "name": "",
          "ra": 338.83908,
          "dec": -0.1175,
          "mag": 4.04,
          "spect": "B9IV-Vn"
        },
        {
          "hip": 112961,
          "bayer": "λ",
          "name": "",
          "ra": 343.15365,
          "dec": -7.5796,
          "mag": 3.73,
          "spect": "M2IIIvar"
        },
        {
          "hip": 114855,
          "bayer": "ψ¹",
          "name": "",
          "ra": 348.97289,
          "dec": -9.08774,
          "mag": 4.24,
          "spect": "K0III"
        },
        {
          "hip": 115438,
          "bayer": "98",
          "name": "",
          "ra": 350.74263,
          "dec": -20.10058,
          "mag": 3.96,
          "spect": "K0III"
        },
        {
          "hip": 109139,
          "bayer": "ι",
          "name": "",
          "ra": 331.60929,
          "dec": -13.86968,
          "mag": 4.29,
          "spect": "B8V"
        },
        {
          "hip": 110003,
          "bayer": "θ",
          "name": "Ancha",
          "ra": 334.20847,
          "dec": -7.78329,
          "mag": 4.17,
          "spect": "G8III-IV"
        },
        {
          "hip": 110672,
          "bayer": "π",
          "name": "",
          "ra": 336.31926,
          "dec": 1.3774,
          "mag": 4.8,
          "spect": "B1Ve"
        },
        {
          "hip": 111123,
          "bayer": "σ",
          "name": "",
          "ra": 337.66173,
          "dec": -10.67795,
          "mag": 4.82,
          "spect": "A0IVs"
        },
        {
          "hip": 112716,
          "bayer": "τ²",
          "name": "",
          "ra": 342.39792,
          "dec": -13.59263,
          "mag": 4.05,
          "spect": "K5III"
        },
        {
          "hip": 113136,
          "bayer": "δ",
          "name": "Skat",
          "ra": 343.66255,
          "dec": -15.82082,
          "mag": 3.27,
          "spect": "A3V"
        },
        {
          "hip": 114341,
          "bayer": "88",
          "name": "",
          "ra": 347.36165,
          "dec": -21.17241,
          "mag": 3.68,
          "spect": "K1III"
        }
      ],
      "lines": [
        [
          102618,
          106278
        ],
        [
          106278,
          109074,
          110395,
          110960,
          111497,
          112961,
          114855,
          115438
        ],
        [
          110960,
          110672
        ],
        [
          109074,
          110003,
          109139
        ],
        [
          110003,
          111123,
          112716,
          113136,
          114341
        ]
      ],
      "trunk": [
        102618,
        106278,
        109074,
        110395,
        110960,
        111497,
        112961,
        114855,
        115438
      ],
      "avoidCardStar": 106278,
      "labels": [
        {
          "hip": 106278,
          "text": "SADALSUUD · β",
          "dx": 15,
          "dy": 20,
          "align": "left"
        },
        {
          "hip": 109074,
          "text": "SADALMELIK · α",
          "dx": -15,
          "dy": -17,
          "align": "right"
        },
        {
          "hip": 113136,
          "text": "SKAT · δ",
          "dx": -15,
          "dy": 20,
          "align": "right"
        }
      ]
    },
    {
      "month": 3,
      "id": "pisces",
      "zh": "双鱼座",
      "en": "Pisces",
      "abbr": "Psc",
      "element": "water",
      "center": {
        "ra": 9.9016,
        "dec": 16.5299
      },
      "scale": 1.7855,
      "stars": [
        {
          "hip": 4889,
          "name": "",
          "ra": 15.7046,
          "dec": 31.8043,
          "mag": 5.5,
          "bv": -0.043
        },
        {
          "hip": 5742,
          "name": "",
          "ra": 18.4373,
          "dec": 24.5837,
          "mag": 4.67,
          "bv": 1.047
        },
        {
          "hip": 6193,
          "name": "",
          "ra": 19.8666,
          "dec": 27.2641,
          "mag": 4.74,
          "bv": 0.032
        },
        {
          "hip": 7097,
          "name": "Alpherg",
          "ra": 22.8709,
          "dec": 15.3458,
          "mag": 3.62,
          "bv": 0.974
        },
        {
          "hip": 8198,
          "name": "Torcular",
          "ra": 26.3485,
          "dec": 9.1577,
          "mag": 4.26,
          "bv": 0.942
        },
        {
          "hip": 9487,
          "name": "Alrescha",
          "ra": 30.5118,
          "dec": 2.7638,
          "mag": 3.82,
          "bv": 0.024
        },
        {
          "hip": 8833,
          "name": "",
          "ra": 28.389,
          "dec": 3.1875,
          "mag": 4.61,
          "bv": 0.928
        },
        {
          "hip": 7884,
          "name": "",
          "ra": 25.3579,
          "dec": 5.4876,
          "mag": 4.45,
          "bv": 1.347
        },
        {
          "hip": 7007,
          "name": "",
          "ra": 22.5463,
          "dec": 6.1438,
          "mag": 4.84,
          "bv": 1.372
        },
        {
          "hip": 4906,
          "name": "",
          "ra": 15.7359,
          "dec": 7.8901,
          "mag": 4.27,
          "bv": 0.952
        },
        {
          "hip": 3760,
          "name": "",
          "ra": 12.0725,
          "dec": 7.2999,
          "mag": 5.92,
          "bv": 1.104
        },
        {
          "hip": 1645,
          "name": "",
          "ra": 5.1494,
          "dec": 8.1903,
          "mag": 5.38,
          "bv": 1.343
        },
        {
          "hip": 118268,
          "name": "",
          "ra": 359.8279,
          "dec": 6.8633,
          "mag": 4.03,
          "bv": 0.419
        },
        {
          "hip": 116771,
          "name": "",
          "ra": 354.9877,
          "dec": 5.6263,
          "mag": 4.13,
          "bv": 0.507
        },
        {
          "hip": 117245,
          "name": "",
          "ra": 356.598,
          "dec": 3.4868,
          "mag": 4.95,
          "bv": 2.508
        },
        {
          "hip": 116928,
          "name": "",
          "ra": 355.5117,
          "dec": 1.78,
          "mag": 4.49,
          "bv": 0.2
        },
        {
          "hip": 115738,
          "name": "",
          "ra": 351.7331,
          "dec": 1.2556,
          "mag": 4.95,
          "bv": 0.036
        },
        {
          "hip": 114971,
          "name": "",
          "ra": 349.2914,
          "dec": 3.2823,
          "mag": 3.7,
          "bv": 0.916
        },
        {
          "hip": 115227,
          "name": "",
          "ra": 350.0858,
          "dec": 5.3813,
          "mag": 5.05,
          "bv": 1.204
        },
        {
          "hip": 115830,
          "name": "",
          "ra": 351.9921,
          "dec": 6.379,
          "mag": 4.27,
          "bv": 1.062
        }
      ],
      "lines": [
        [
          4889,
          5742
        ],
        [
          4889,
          6193,
          5742,
          7097,
          8198,
          9487,
          8833,
          7884,
          7007,
          4906,
          3760,
          1645,
          118268,
          116771,
          117245,
          116928,
          115738,
          114971,
          115227,
          115830,
          116771
        ]
      ],
      "trunk": [
        4889,
        6193,
        5742,
        7097,
        8198,
        9487,
        8833,
        7884,
        7007,
        4906,
        3760,
        1645,
        118268,
        116771,
        117245,
        116928,
        115738,
        114971,
        115227,
        115830,
        116771
      ],
      "labels": [
        {
          "hip": 7097,
          "text": "ALPHERG",
          "dx": -15,
          "dy": -17,
          "align": "right"
        },
        {
          "hip": 9487,
          "text": "ALRESCHA",
          "dx": -15,
          "dy": -17,
          "align": "right"
        },
        {
          "hip": 8198,
          "text": "TORCULAR",
          "dx": -15,
          "dy": -17,
          "align": "right"
        }
      ]
    },
    {
      "month": 4,
      "id": "aries",
      "zh": "白羊座",
      "en": "Aries",
      "abbr": "Ari",
      "element": "fire",
      "center": {
        "ra": 35.4393,
        "dec": 23.2772
      },
      "scale": 6.8468,
      "stars": [
        {
          "hip": 13209,
          "name": "Bharani",
          "ra": 42.496,
          "dec": 27.2605,
          "mag": 3.61,
          "bv": -0.1
        },
        {
          "hip": 9884,
          "name": "Hamal",
          "ra": 31.7934,
          "dec": 23.4624,
          "mag": 2.01,
          "bv": 1.151
        },
        {
          "hip": 8903,
          "name": "Sheratan",
          "ra": 28.66,
          "dec": 20.808,
          "mag": 2.64,
          "bv": 0.165
        },
        {
          "hip": 8832,
          "name": "Mesarthim",
          "ra": 28.3826,
          "dec": 19.2939,
          "mag": 3.88,
          "bv": -0.047
        }
      ],
      "lines": [
        [
          13209,
          9884,
          8903,
          8832
        ]
      ],
      "trunk": [
        13209,
        9884,
        8903,
        8832
      ],
      "labels": [
        {
          "hip": 9884,
          "text": "HAMAL",
          "dx": 15,
          "dy": 20,
          "align": "left"
        },
        {
          "hip": 8903,
          "text": "SHERATAN",
          "dx": 15,
          "dy": -17,
          "align": "left"
        },
        {
          "hip": 13209,
          "text": "BHARANI",
          "dx": -15,
          "dy": 20,
          "align": "right"
        }
      ]
    },
    {
      "month": 5,
      "id": "taurus",
      "zh": "金牛座",
      "en": "Taurus",
      "abbr": "Tau",
      "element": "earth",
      "center": {
        "ra": 67.8073,
        "dec": 18.8182
      },
      "scale": 2.786,
      "stars": [
        {
          "hip": 25428,
          "name": "Elnath",
          "ra": 81.573,
          "dec": 28.6075,
          "mag": 1.65,
          "bv": -0.13
        },
        {
          "hip": 21881,
          "name": "",
          "ra": 70.5613,
          "dec": 22.9569,
          "mag": 4.27,
          "bv": -0.112
        },
        {
          "hip": 20889,
          "name": "Ain",
          "ra": 67.1542,
          "dec": 19.1804,
          "mag": 3.53,
          "bv": 1.014
        },
        {
          "hip": 21421,
          "name": "Aldebaran",
          "ra": 68.9802,
          "dec": 16.5093,
          "mag": 0.87,
          "bv": 1.538
        },
        {
          "hip": 26451,
          "name": "Tianguan",
          "ra": 84.4112,
          "dec": 21.1425,
          "mag": 2.97,
          "bv": -0.148
        },
        {
          "hip": 20205,
          "name": "Prima Hyadum",
          "ra": 64.9483,
          "dec": 15.6276,
          "mag": 3.65,
          "bv": 0.981
        },
        {
          "hip": 20455,
          "name": "Secunda Hyadum",
          "ra": 65.7337,
          "dec": 17.5425,
          "mag": 3.77,
          "bv": 0.983
        },
        {
          "hip": 18724,
          "name": "",
          "ra": 60.1701,
          "dec": 12.4903,
          "mag": 3.41,
          "bv": -0.099
        },
        {
          "hip": 15900,
          "name": "",
          "ra": 51.2033,
          "dec": 9.0289,
          "mag": 3.61,
          "bv": 0.887
        },
        {
          "hip": 20894,
          "name": "Chamukuy",
          "ra": 67.1656,
          "dec": 15.8709,
          "mag": 3.4,
          "bv": 0.179
        },
        {
          "hip": 20648,
          "name": "",
          "ra": 66.3724,
          "dec": 17.9279,
          "mag": 4.3,
          "bv": 0.049
        },
        {
          "hip": 17847,
          "name": "Atlas",
          "ra": 57.2906,
          "dec": 24.0534,
          "mag": 3.62,
          "bv": -0.07
        }
      ],
      "lines": [
        [
          25428,
          21881,
          20889
        ],
        [
          21421,
          26451
        ],
        [
          20205,
          20455
        ],
        [
          20205,
          18724,
          15900
        ],
        [
          21421,
          20889
        ],
        [
          21421,
          20894,
          20205
        ],
        [
          20889,
          20648,
          20455,
          17847
        ]
      ],
      "trunk": [
        25428,
        21881,
        20889
      ],
      "labels": [
        {
          "hip": 21421,
          "text": "ALDEBARAN",
          "dx": -15,
          "dy": -17,
          "align": "right"
        },
        {
          "hip": 25428,
          "text": "ELNATH",
          "dx": -15,
          "dy": 20,
          "align": "right"
        },
        {
          "hip": 26451,
          "text": "TIANGUAN",
          "dx": -15,
          "dy": 20,
          "align": "right"
        }
      ]
    },
    {
      "month": 6,
      "id": "gemini",
      "zh": "双子座",
      "en": "Gemini",
      "abbr": "Gem",
      "element": "air",
      "center": {
        "ra": 103.6795,
        "dec": 23.4285
      },
      "scale": 2.5893,
      "stars": [
        {
          "hip": 31681,
          "name": "Alhena",
          "ra": 99.4279,
          "dec": 16.3993,
          "mag": 1.93,
          "bv": 0.001
        },
        {
          "hip": 34088,
          "name": "Mekbuda",
          "ra": 106.0272,
          "dec": 20.5703,
          "mag": 4.01,
          "bv": 0.899
        },
        {
          "hip": 35550,
          "name": "Wasat",
          "ra": 110.0307,
          "dec": 21.9823,
          "mag": 3.5,
          "bv": 0.374
        },
        {
          "hip": 35350,
          "name": "",
          "ra": 109.5232,
          "dec": 16.5404,
          "mag": 3.58,
          "bv": 0.106
        },
        {
          "hip": 32362,
          "name": "Alzirr",
          "ra": 101.3224,
          "dec": 12.8956,
          "mag": 3.35,
          "bv": 0.443
        },
        {
          "hip": 36962,
          "name": "",
          "ra": 113.9806,
          "dec": 26.8957,
          "mag": 4.06,
          "bv": 1.54
        },
        {
          "hip": 37740,
          "name": "",
          "ra": 116.1119,
          "dec": 24.398,
          "mag": 3.57,
          "bv": 0.932
        },
        {
          "hip": 37826,
          "name": "Pollux",
          "ra": 116.329,
          "dec": 28.0262,
          "mag": 1.16,
          "bv": 0.991
        },
        {
          "hip": 36046,
          "name": "",
          "ra": 111.4317,
          "dec": 27.7981,
          "mag": 3.78,
          "bv": 1.024
        },
        {
          "hip": 34693,
          "name": "",
          "ra": 107.7849,
          "dec": 30.2452,
          "mag": 4.41,
          "bv": 1.261
        },
        {
          "hip": 36850,
          "name": "Castor",
          "ra": 113.6494,
          "dec": 31.8883,
          "mag": 1.58,
          "bv": 0.034
        },
        {
          "hip": 33018,
          "name": "",
          "ra": 103.1972,
          "dec": 33.9613,
          "mag": 3.6,
          "bv": 0.102
        },
        {
          "hip": 32246,
          "name": "Mebsuta",
          "ra": 100.983,
          "dec": 25.1311,
          "mag": 3.06,
          "bv": 1.377
        },
        {
          "hip": 30883,
          "name": "Nucatai",
          "ra": 97.2408,
          "dec": 20.2121,
          "mag": 4.13,
          "bv": -0.115
        },
        {
          "hip": 30343,
          "name": "Tejat",
          "ra": 95.7401,
          "dec": 22.5136,
          "mag": 2.87,
          "bv": 1.621
        },
        {
          "hip": 29655,
          "name": "Propus",
          "ra": 93.7194,
          "dec": 22.5068,
          "mag": 3.31,
          "bv": 1.6
        },
        {
          "hip": 28734,
          "name": "",
          "ra": 91.0301,
          "dec": 23.2633,
          "mag": 4.16,
          "bv": 0.835
        }
      ],
      "lines": [
        [
          31681,
          34088,
          35550,
          35350,
          32362
        ],
        [
          35550,
          36962,
          37740
        ],
        [
          36962,
          37826
        ],
        [
          36962,
          36046,
          34693,
          36850
        ],
        [
          34693,
          33018
        ],
        [
          34693,
          32246,
          30883
        ],
        [
          32246,
          30343,
          29655,
          28734
        ]
      ],
      "trunk": [
        31681,
        34088,
        35550,
        35350,
        32362
      ],
      "labels": [
        {
          "hip": 37826,
          "text": "POLLUX",
          "dx": -15,
          "dy": 20,
          "align": "right"
        },
        {
          "hip": 36850,
          "text": "CASTOR",
          "dx": -15,
          "dy": 20,
          "align": "right"
        },
        {
          "hip": 31681,
          "text": "ALHENA",
          "dx": 15,
          "dy": -17,
          "align": "left"
        }
      ]
    },
    {
      "month": 7,
      "id": "cancer",
      "zh": "巨蟹座",
      "en": "Cancer",
      "abbr": "Cnc",
      "element": "water",
      "center": {
        "ra": 129.3753,
        "dec": 18.9727
      },
      "scale": 2.7866,
      "stars": [
        {
          "hip": 43103,
          "name": "Zubanah",
          "ra": 131.6743,
          "dec": 28.7599,
          "mag": 4.03,
          "bv": 1.007
        },
        {
          "hip": 42806,
          "name": "Asellus Borealis",
          "ra": 130.8214,
          "dec": 21.4685,
          "mag": 4.66,
          "bv": 0.01
        },
        {
          "hip": 40843,
          "name": "",
          "ra": 125.0161,
          "dec": 27.2177,
          "mag": 5.13,
          "bv": 0.487
        },
        {
          "hip": 42911,
          "name": "Asellus Australis",
          "ra": 131.1712,
          "dec": 18.1543,
          "mag": 3.94,
          "bv": 1.083
        },
        {
          "hip": 40526,
          "name": "Tarf",
          "ra": 124.1288,
          "dec": 9.1855,
          "mag": 3.53,
          "bv": 1.481
        },
        {
          "hip": 44066,
          "name": "Acubens",
          "ra": 134.6218,
          "dec": 11.8577,
          "mag": 4.26,
          "bv": 0.141
        }
      ],
      "lines": [
        [
          43103,
          42806,
          40843
        ],
        [
          42806,
          42911,
          40526
        ],
        [
          42911,
          44066
        ]
      ],
      "trunk": [
        43103,
        42806,
        40843
      ],
      "labels": [
        {
          "hip": 40526,
          "text": "TARF",
          "dx": 15,
          "dy": -17,
          "align": "left"
        },
        {
          "hip": 42911,
          "text": "ASELLUS AUSTRALIS",
          "dx": -15,
          "dy": -17,
          "align": "right"
        },
        {
          "hip": 43103,
          "text": "ZUBANAH",
          "dx": -15,
          "dy": 20,
          "align": "right"
        }
      ]
    },
    {
      "month": 8,
      "id": "leo",
      "zh": "狮子座",
      "en": "Leo",
      "abbr": "Leo",
      "element": "fire",
      "center": {
        "ra": 161.8638,
        "dec": 18.9871
      },
      "scale": 3.1789,
      "stars": [
        {
          "hip": 57632,
          "name": "Denebola",
          "ra": 177.2649,
          "dec": 14.5721,
          "mag": 2.14,
          "bv": 0.09
        },
        {
          "hip": 54879,
          "name": "Chertan",
          "ra": 168.56,
          "dec": 15.4296,
          "mag": 3.33,
          "bv": -0.003
        },
        {
          "hip": 49669,
          "name": "Regulus",
          "ra": 152.093,
          "dec": 11.9672,
          "mag": 1.36,
          "bv": -0.087
        },
        {
          "hip": 49583,
          "name": "Al Jabhah",
          "ra": 151.8331,
          "dec": 16.7627,
          "mag": 3.48,
          "bv": -0.031
        },
        {
          "hip": 50583,
          "name": "Algieba",
          "ra": 154.9931,
          "dec": 19.8415,
          "mag": 2.01,
          "bv": 1.128
        },
        {
          "hip": 54872,
          "name": "Zosma",
          "ra": 168.5271,
          "dec": 20.5237,
          "mag": 2.56,
          "bv": 0.128
        },
        {
          "hip": 50335,
          "name": "Adhafera",
          "ra": 154.1726,
          "dec": 23.4173,
          "mag": 3.43,
          "bv": 0.307
        },
        {
          "hip": 48455,
          "name": "Rasalas",
          "ra": 148.1909,
          "dec": 26.007,
          "mag": 3.88,
          "bv": 1.222
        },
        {
          "hip": 47908,
          "name": "Algenubi",
          "ra": 146.4628,
          "dec": 23.7743,
          "mag": 2.97,
          "bv": 0.808
        }
      ],
      "lines": [
        [
          57632,
          54879,
          49669,
          49583,
          50583,
          54872,
          57632
        ],
        [
          50583,
          50335,
          48455,
          47908
        ],
        [
          54872,
          54879
        ]
      ],
      "trunk": [
        57632,
        54879,
        49669,
        49583,
        50583,
        54872,
        57632
      ],
      "labels": [
        {
          "hip": 49669,
          "text": "REGULUS",
          "dx": 15,
          "dy": -17,
          "align": "left"
        },
        {
          "hip": 50583,
          "text": "ALGIEBA",
          "dx": 15,
          "dy": 20,
          "align": "left"
        },
        {
          "hip": 57632,
          "text": "DENEBOLA",
          "dx": -15,
          "dy": -17,
          "align": "right"
        }
      ]
    },
    {
      "month": 9,
      "id": "virgo",
      "zh": "处女座",
      "en": "Virgo",
      "abbr": "Vir",
      "element": "earth",
      "center": {
        "ra": 199.0135,
        "dec": -0.1011
      },
      "scale": 2.0531,
      "stars": [
        {
          "hip": 57380,
          "name": "",
          "ra": 176.4648,
          "dec": 6.5294,
          "mag": 4.04,
          "bv": 1.501
        },
        {
          "hip": 60129,
          "name": "Zaniah",
          "ra": 184.9765,
          "dec": -0.6668,
          "mag": 3.89,
          "bv": 0.026
        },
        {
          "hip": 61941,
          "name": "Porrima",
          "ra": 190.4152,
          "dec": -1.4494,
          "mag": 2.74,
          "bv": 0.368
        },
        {
          "hip": 65474,
          "name": "Spica",
          "ra": 201.2982,
          "dec": -11.1613,
          "mag": 0.98,
          "bv": -0.235
        },
        {
          "hip": 69427,
          "name": "Kang",
          "ra": 213.2239,
          "dec": -10.2737,
          "mag": 4.18,
          "bv": 1.323
        },
        {
          "hip": 69701,
          "name": "Syrma",
          "ra": 214.0036,
          "dec": -6.0005,
          "mag": 4.07,
          "bv": 0.511
        },
        {
          "hip": 71957,
          "name": "Rijl al Awwa",
          "ra": 220.7651,
          "dec": -5.6582,
          "mag": 3.87,
          "bv": 0.385
        },
        {
          "hip": 66249,
          "name": "Heze",
          "ra": 203.6733,
          "dec": -0.5958,
          "mag": 3.38,
          "bv": 0.114
        },
        {
          "hip": 68520,
          "name": "",
          "ra": 210.4116,
          "dec": 1.5445,
          "mag": 4.23,
          "bv": 0.121
        },
        {
          "hip": 72220,
          "name": "",
          "ra": 221.5622,
          "dec": 1.8929,
          "mag": 3.73,
          "bv": -0.005
        },
        {
          "hip": 63090,
          "name": "Minelauva",
          "ra": 193.9009,
          "dec": 3.3975,
          "mag": 3.39,
          "bv": 1.571
        },
        {
          "hip": 63608,
          "name": "Vindemiatrix",
          "ra": 195.5442,
          "dec": 10.9592,
          "mag": 2.85,
          "bv": 0.934
        }
      ],
      "lines": [
        [
          57380,
          60129,
          61941,
          65474,
          69427,
          69701,
          71957
        ],
        [
          65474,
          66249,
          68520,
          72220
        ],
        [
          66249,
          63090,
          63608
        ],
        [
          63090,
          61941
        ]
      ],
      "trunk": [
        57380,
        60129,
        61941,
        65474,
        69427,
        69701,
        71957
      ],
      "labels": [
        {
          "hip": 65474,
          "text": "SPICA",
          "dx": -15,
          "dy": -17,
          "align": "right"
        },
        {
          "hip": 61941,
          "text": "PORRIMA",
          "dx": 15,
          "dy": -17,
          "align": "left"
        },
        {
          "hip": 63608,
          "text": "VINDEMIATRIX",
          "dx": 15,
          "dy": 20,
          "align": "left"
        }
      ]
    },
    {
      "month": 10,
      "id": "libra",
      "zh": "天秤座",
      "en": "Libra",
      "abbr": "Lib",
      "element": "air",
      "center": {
        "ra": 230.588,
        "dec": -17.3325
      },
      "scale": 3.4307,
      "stars": [
        {
          "hip": 77853,
          "name": "",
          "ra": 238.4564,
          "dec": -16.7293,
          "mag": 4.13,
          "bv": 1.003
        },
        {
          "hip": 76333,
          "name": "Zubenelhakrabi",
          "ra": 233.8816,
          "dec": -14.7895,
          "mag": 3.91,
          "bv": 1.007
        },
        {
          "hip": 74785,
          "name": "Zubeneschamali",
          "ra": 229.2517,
          "dec": -9.3829,
          "mag": 2.61,
          "bv": -0.071
        },
        {
          "hip": 72622,
          "name": "Zubenelgenubi",
          "ra": 222.7196,
          "dec": -16.0418,
          "mag": 2.75,
          "bv": 0.147
        },
        {
          "hip": 73714,
          "name": "Brachium",
          "ra": 226.0176,
          "dec": -25.282,
          "mag": 3.25,
          "bv": 1.674
        }
      ],
      "lines": [
        [
          77853,
          76333,
          74785,
          72622,
          73714,
          76333
        ]
      ],
      "trunk": [
        77853,
        76333,
        74785,
        72622,
        73714,
        76333
      ],
      "labels": [
        {
          "hip": 74785,
          "text": "ZUBENESCHAMALI",
          "dx": 15,
          "dy": 20,
          "align": "left"
        },
        {
          "hip": 72622,
          "text": "ZUBENELGENUBI",
          "dx": 15,
          "dy": 20,
          "align": "left"
        },
        {
          "hip": 73714,
          "text": "BRACHIUM",
          "dx": 15,
          "dy": -17,
          "align": "left"
        }
      ]
    },
    {
      "month": 11,
      "id": "scorpio",
      "zh": "天蝎座",
      "en": "Scorpius",
      "abbr": "Sco",
      "element": "water",
      "center": {
        "ra": 253.3046,
        "dec": -31.5223
      },
      "scale": 2.3277,
      "stars": [
        {
          "hip": 85927,
          "name": "Shaula",
          "ra": 263.4022,
          "dec": -37.1038,
          "mag": 1.62,
          "bv": -0.231
        },
        {
          "hip": 86670,
          "name": "Mula",
          "ra": 265.622,
          "dec": -39.03,
          "mag": 2.39,
          "bv": -0.171
        },
        {
          "hip": 87073,
          "name": "Girtab",
          "ra": 266.8962,
          "dec": -40.127,
          "mag": 2.99,
          "bv": 0.509
        },
        {
          "hip": 86228,
          "name": "Sargas",
          "ra": 264.3297,
          "dec": -42.9978,
          "mag": 1.86,
          "bv": 0.406
        },
        {
          "hip": 84143,
          "name": "",
          "ra": 258.0383,
          "dec": -43.2392,
          "mag": 3.32,
          "bv": 0.441
        },
        {
          "hip": 82671,
          "name": "",
          "ra": 253.4989,
          "dec": -42.362,
          "mag": 4.7,
          "bv": 0.444
        },
        {
          "hip": 82514,
          "name": "Xamidimura",
          "ra": 252.9676,
          "dec": -38.0474,
          "mag": 3,
          "bv": -0.2
        },
        {
          "hip": 82396,
          "name": "Larawag",
          "ra": 252.5409,
          "dec": -34.2932,
          "mag": 2.29,
          "bv": 1.144
        },
        {
          "hip": 81266,
          "name": "Paikauhale",
          "ra": 248.9706,
          "dec": -28.216,
          "mag": 2.82,
          "bv": -0.206
        },
        {
          "hip": 80763,
          "name": "Antares",
          "ra": 247.3519,
          "dec": -26.432,
          "mag": 1.06,
          "bv": 1.865
        },
        {
          "hip": 78401,
          "name": "Dschubba",
          "ra": 240.0834,
          "dec": -22.6217,
          "mag": 2.29,
          "bv": -0.117
        },
        {
          "hip": 78265,
          "name": "Fang",
          "ra": 239.713,
          "dec": -26.1141,
          "mag": 2.89,
          "bv": -0.18
        },
        {
          "hip": 78820,
          "name": "Acrab",
          "ra": 241.3593,
          "dec": -19.8055,
          "mag": 2.56,
          "bv": -0.065
        }
      ],
      "lines": [
        [
          85927,
          86670,
          87073,
          86228,
          84143,
          82671,
          82514,
          82396,
          81266,
          80763,
          78401
        ],
        [
          80763,
          78265
        ],
        [
          80763,
          78820
        ]
      ],
      "trunk": [
        85927,
        86670,
        87073,
        86228,
        84143,
        82671,
        82514,
        82396,
        81266,
        80763,
        78401
      ],
      "labels": [
        {
          "hip": 80763,
          "text": "ANTARES",
          "dx": 15,
          "dy": 20,
          "align": "left"
        },
        {
          "hip": 85927,
          "text": "SHAULA",
          "dx": -15,
          "dy": -17,
          "align": "right"
        },
        {
          "hip": 86228,
          "text": "SARGAS",
          "dx": -15,
          "dy": -17,
          "align": "right"
        }
      ]
    },
    {
      "month": 12,
      "id": "sagittarius",
      "zh": "射手座",
      "en": "Sagittarius",
      "abbr": "Sgr",
      "element": "fire",
      "center": {
        "ra": 283.7773,
        "dec": -31.3235
      },
      "scale": 2.0238,
      "stars": [
        {
          "hip": 89931,
          "name": "Kaus Media",
          "ra": 275.2485,
          "dec": -29.8281,
          "mag": 2.72,
          "bv": 1.38
        },
        {
          "hip": 90496,
          "name": "Kaus Borealis",
          "ra": 276.9927,
          "dec": -25.4217,
          "mag": 2.82,
          "bv": 1.025
        },
        {
          "hip": 89642,
          "name": "Hamalwarid",
          "ra": 274.4068,
          "dec": -36.7617,
          "mag": 3.1,
          "bv": 1.582
        },
        {
          "hip": 90185,
          "name": "Kaus Australis",
          "ra": 276.043,
          "dec": -34.3846,
          "mag": 1.79,
          "bv": -0.031
        },
        {
          "hip": 88635,
          "name": "Alnasl",
          "ra": 271.452,
          "dec": -30.4241,
          "mag": 2.98,
          "bv": 0.981
        },
        {
          "hip": 87072,
          "name": "",
          "ra": 266.8901,
          "dec": -27.8308,
          "mag": 4.53,
          "bv": 0.6
        },
        {
          "hip": 93506,
          "name": "Ascella",
          "ra": 285.653,
          "dec": -29.8801,
          "mag": 2.6,
          "bv": 0.062
        },
        {
          "hip": 92041,
          "name": "Namalsadirah I",
          "ra": 281.4141,
          "dec": -26.9908,
          "mag": 3.17,
          "bv": -0.107
        },
        {
          "hip": 89341,
          "name": "Polis",
          "ra": 273.4409,
          "dec": -21.0588,
          "mag": 3.84,
          "bv": 0.195
        },
        {
          "hip": 93864,
          "name": "Namalsadirah II",
          "ra": 286.735,
          "dec": -27.6704,
          "mag": 3.32,
          "bv": 1.169
        },
        {
          "hip": 92855,
          "name": "Nunki",
          "ra": 283.8164,
          "dec": -26.2967,
          "mag": 2.05,
          "bv": -0.134
        },
        {
          "hip": 93085,
          "name": "",
          "ra": 284.4325,
          "dec": -21.1067,
          "mag": 3.52,
          "bv": 1.151
        },
        {
          "hip": 93683,
          "name": "",
          "ra": 286.1708,
          "dec": -21.7415,
          "mag": 3.76,
          "bv": 1.012
        },
        {
          "hip": 94141,
          "name": "Albaldah",
          "ra": 287.441,
          "dec": -21.0236,
          "mag": 2.88,
          "bv": 0.377
        },
        {
          "hip": 94820,
          "name": "",
          "ra": 289.4087,
          "dec": -18.9529,
          "mag": 4.88,
          "bv": 1.013
        },
        {
          "hip": 95168,
          "name": "",
          "ra": 290.4182,
          "dec": -17.8472,
          "mag": 3.92,
          "bv": 0.228
        },
        {
          "hip": 96406,
          "name": "",
          "ra": 294.0069,
          "dec": -24.7191,
          "mag": 5.64,
          "bv": 0.185
        },
        {
          "hip": 98688,
          "name": "Terebellum IV",
          "ra": 300.6645,
          "dec": -27.7098,
          "mag": 4.43,
          "bv": 1.64
        },
        {
          "hip": 98412,
          "name": "",
          "ra": 299.9341,
          "dec": -35.2763,
          "mag": 4.37,
          "bv": -0.15
        },
        {
          "hip": 98032,
          "name": "",
          "ra": 298.8154,
          "dec": -41.8683,
          "mag": 4.12,
          "bv": 1.063
        },
        {
          "hip": 95347,
          "name": "Rukbat",
          "ra": 290.9716,
          "dec": -40.6159,
          "mag": 3.96,
          "bv": -0.105
        },
        {
          "hip": 95294,
          "name": "Arkab Posterior",
          "ra": 290.8047,
          "dec": -44.7998,
          "mag": 4.27,
          "bv": 0.35
        }
      ],
      "lines": [
        [
          89931,
          90496
        ],
        [
          89642,
          90185,
          88635,
          87072
        ],
        [
          88635,
          89931,
          90185,
          93506,
          92041,
          89931
        ],
        [
          92041,
          90496,
          89341
        ],
        [
          93506,
          93864,
          92855,
          92041
        ],
        [
          92855,
          93085,
          93683,
          94141,
          94820,
          95168
        ],
        [
          93864,
          96406,
          98688,
          98412,
          98032,
          95347
        ],
        [
          98032,
          95294
        ]
      ],
      "trunk": [
        93864,
        96406,
        98688,
        98412,
        98032,
        95347
      ],
      "labels": [
        {
          "hip": 90185,
          "text": "KAUS AUSTRALIS",
          "dx": 15,
          "dy": -17,
          "align": "left"
        },
        {
          "hip": 92855,
          "text": "NUNKI",
          "dx": -15,
          "dy": 20,
          "align": "right"
        },
        {
          "hip": 93506,
          "text": "ASCELLA",
          "dx": -15,
          "dy": 20,
          "align": "right"
        }
      ]
    }
  ]
};
