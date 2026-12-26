/* ==========================================================================
   页面文案（全部在这里改，不需要碰 app.js）
   --------------------------------------------------------------------------
   模板里的占位符每次换星座时由 app.js 填入：
     {name} 李渝林    {latin} LI YULIN    {zh} 水瓶座    {en} Aquarius
     {abbr} Aqr       {mm} 两位月份 02    {month} 月份数字 2
     {element} 风象   {elementEn} AIR
   --------------------------------------------------------------------------
   作品 / 手记条目的链接与二维码（可选，数组留空时侧边栏里什么都不显示）：
     links: [{ label: '查看完整案例', url: 'https://example.com/project/tide' }]
            url 可以是 https://…、mailto:…、站点内路径（如 /works/tide）或 #锚点；
            外部 http(s) 链接会在新标签页打开，站内路径在当前页打开。
     qrs:   [{ image: '/assets/qr/tide.png', alt: '潮汐小程序码',
               caption: '微信扫码打开小程序', href: 'https://example.com/tide' }]
            image 是二维码图片路径（也可写完整 https 地址，建议 1:1 的 PNG/SVG，
            放进 assets/qr/ 即可）；alt 为无障碍描述；caption 显示在图下；
            href 可选——填了之后点二维码也会跳转，不填则只展示图片。
     links / qrs 都可以写多个，侧边栏会依次列出；每个作品或手记条目各自配置。
   ========================================================================== */
window.SITE_CONTENT = {
  brand: {
    name: '李渝林',
    latin: 'LI YULIN',
    latinLines: ['LI', 'YULIN'],
    latinAria: '李渝林，Li Yulin',
  },

  profile: {
    role: ['独立设计师', '创意开发者'],
    intro: '把复杂的技术，做成安静、顺手、能长久使用的数字产品。',
    status: '2027 Q1 · 档期开放',
    folio: 'FIELD 01 / 144',
    archive: '观测档案 {mm}',
    archiveSeparator: ' · ',
    elementLabel: '{element}',
    chartEyebrow: '{en} / {abbr}',
    constellationTitle: '{zh}星图',
  },

  meta: {
    title: '{name} · {zh}星图',
    description: '{name}的十二星座个人星图：{zh}（{en}，{abbr}）——{intro}',
  },

  ui: {
    skipBrand: '{latin}',
    mobileMeta: '{en} / OBS. {mm}',
    exploreZh: '继续观测',
    exploreEn: '/ EXPLORE',
    hintDesktop: ['拖动旋转', '滚轮缩放', '双击复位'],
    hintTouch: ['横向拖动旋转', '上下滑动浏览'],
    reset: '复位视角',
    resetAria: '复位星图视角',
    viewportAria: '{zh}星图。拖动可向任意方向旋转，滚轮缩放，松手后按惯性滑行并停下，星图不会自动旋转。方向键可小幅旋转，加号和减号缩放，Home 键复位。',
    zodiacSwitchLabel: '切换',
    zodiacSwitcherAria: '切换星座图，按月选择星座',
    zodiacOption: '{month}月 · {zh}',
    closePanel: '关闭面板',
    backTo: '返回首页',
  },

  // 备案与版权行：整行由这个数组生成（index.html 里只有一个空的 footer）。
  // 每项可写纯文字，也可写 { text: '浙ICP备…', href: 'https://beian.miit.gov.cn/', ariaLabel: '…' }；
  // 带 href 的项会变成可点击链接，其余自动用 " / " 分隔。增删数组项即可。
  filing: ['© 2026 {name}', '渝ICP备-备案中', '重庆'],

  portals: {
    works: {
      href: '#works', index: '01', title: '作品', en: 'Selected work',
      desc: '三件近期作品，从设想到上线',
    },
    notes: {
      href: '#notes', index: '02', title: '手记', en: 'Field notes',
      desc: '关于设计、工具与耐心的三则短记',
    },
    signal: {
      href: '#signal', index: '03', title: '来信', en: 'Send a signal',
      desc: '聊聊产品、合作，或一颗好奇的种子',
    },
  },

  panels: {
    works: {
      hash: '#works',
      kicker: '01 / SELECTED WORK',
      title: '作品',
      deck: '我偏爱体量不大、能陪人用很久的工具。',
      foot: '更完整的案例与过程，欢迎来信索取。',
      items: [
        {
          index: '01', meta: '2026 · 独立产品', title: '瀚木木', en: '',
          text: '一间收藏文字的小书房：读 TXT、AI 辅助生成、艺术字生成；现在也有一间浏览器里的创作台。',
          tags: ['微信小工具', 'Txt阅读器', 'AI生成', '艺术字生成', '网页创作台'],
          links: [
            { label: '进入瀚木木创作台（网页）', url: 'studio/' },
          ],
          qrs: [{ image: '/assets/qr/hanmm.jpg', alt: '瀚木木小程序码',
               caption: '微信扫码打开小程序', href: '#' }],
        }
      ],
    },

    notes: {
      hash: '#notes',
      kicker: '02 / FIELD NOTES',
      title: '手记',
      deck: '关于设计、工具，以及如何在屏幕前保持一点耐心。',
      foot: '短记会不定期更新。没有订阅按钮，想起来了再来看看就好。',
      items: [
        {
          date: '2026-11', dateLabel: '2026.11', kind: '设计手记',
          title: '把星星放回天上',
          text: '做这张星图时学到的第一件事：好的动效不是让人一直看，而是在他停下时立刻安静下来。',
          links: [],
          qrs: [],
        },
        {
          date: '2026-08', dateLabel: '2026.08', kind: '工作方法',
          title: '慢一点的界面',
          text: '我们习惯用速度证明效率，但有些工具的价值，恰恰在于不催你。',
          links: [],
          qrs: [],
        },
        {
          date: '2026-04', dateLabel: '2026.04', kind: '观察',
          title: '先画骨架，再谈氛围',
          text: '每一层光都应该有理由：它是在给信息让路，还是在抢戏？',
          links: [],
          qrs: [],
        },
      ],
    },

    signal: {
      hash: '#signal',
      kicker: '03 / SEND A SIGNAL',
      title: '来信',
      deck: '有想做的产品、想讲清楚的事，或只是一颗好奇的种子，都欢迎来信。',
      email: '838429108@qq.com',
      reply: '通常会在两个工作日内回复。来信请用一两句话说明你想做的事，以及大概的时间预期。',
      facts: [
        { term: '地址', detail: '重庆 · 可远程协作' },
        { term: '期望', detail: '产品从 0 到 1、品牌网站、设计工程' },
      ],
    },
  },
};
