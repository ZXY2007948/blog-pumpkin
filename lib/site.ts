/**
 * 站点级配置：修改网名、简介、邮箱、代码仓库地址、导航顺序，只需改这里。
 */
export const SITE = {
  name: "南瓜派",
  realName: "赵炫毅",
  title: "南瓜派 · 赵炫毅的个人博客",
  description:
    "南瓜派（赵炫毅）的个人博客，记录大数据、Web 开发、计算机网络与技术学习。",
  subtitle: "赵炫毅 | 大数据 | Web开发 | 计算机网络 | 技术记录",
  slogan: "脚踏实地，持续深耕",
  email: "zhao200701210514@qq.com",
  github: "https://github.com/ZXY2007948/blog-pumpkin",
  locale: "zh-CN",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://alternative-reptile-d5b1b2004655-1547433799.ap-shanghai.app.tcloudbase.com",
} as const;

export type NavItem = {
  label: string;
  href: string;
};

/** 导航顺序是产品需求固定的，请勿随意调整。 */
export const NAV_ITEMS: NavItem[] = [
  { label: "首页", href: "/" },
  { label: "荣誉", href: "/honors" },
  { label: "文章", href: "/articles" },
  { label: "随笔", href: "/essays" },
  { label: "统计", href: "/stats" },
  { label: "关于我", href: "/about" },
  { label: "留言板", href: "/guestbook" },
];

/**
 * 文章标签分类。
 * 「影像创作（待开启）」先保留入口，发布相关内容时直接使用该标签即可。
 */
export const ARTICLE_TAGS = [
  "大数据",
  "前端开发",
  "JavaWeb后端",
  "计算机网络实操",
  "竞赛复盘",
  "学习随笔",
  "证书备考",
  "影像创作",
] as const;

export type ArticleTag = (typeof ARTICLE_TAGS)[number];

/** 首页学习进度看板，可随时修改进度值（0-100）与说明。 */
export const LEARNING_BOARD = [
  {
    title: "大数据专业课程",
    note: "Hadoop / 分布式计算 / 数据仓库",
    progress: 72,
  },
  {
    title: "Web 全栈开发",
    note: "Next.js / JavaWeb / 数据库",
    progress: 64,
  },
  {
    title: "计算机网络实操",
    note: "协议分析 / 抓包 / 服务配置",
    progress: 58,
  },
  {
    title: "证书与英语备考",
    note: "计算机二级 / 英语四级",
    progress: 46,
  },
] as const;

/** 关于我页面的「当前进行」小卡片。 */
export const CURRENT_FOCUS = [
  {
    title: "努力学好专业课知识",
    note: "数据结构、数据库、Hadoop 生态，课堂之外坚持动手复现。",
  },
  {
    title: "备考计算机二级",
    note: "按考纲推进练习，把容易出错的步骤整理成自己的笔记。",
  },
  {
    title: "准备英语四级",
    note: "每天积累词汇与听力，用持续的小节奏对抗拖延。",
  },
] as const;

/** 关于我页面的「后续计划」小卡片。 */
export const FUTURE_PLANS = [
  {
    title: "体验滑雪",
    note: "想在雪季去一次雪场，认真感受速度与平衡。",
  },
  {
    title: "学习摄影",
    note: "从构图与光线开始，用镜头记录生活里的安静瞬间。",
  },
  {
    title: "学习视频剪辑",
    note: "把旅行、比赛与日常素材剪成有节奏的短片。",
  },
] as const;
