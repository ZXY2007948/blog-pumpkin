/**
 * 荣誉数据。
 *
 * 新增证书 / 奖项时，在 HONORS 数组中追加一项即可，页面会自动按顺序渲染。
 * icon 可选值：trophy（竞赛奖杯）、award（通用荣誉）、badge（技能证书）、shield（资格认证）。
 */
export type HonorIcon = "trophy" | "award" | "badge" | "shield";

export type Honor = {
  id: string;
  title: string;
  category: string;
  level: string;
  description: string;
  icon: HonorIcon;
};

export const HONORS: Honor[] = [
  {
    id: "provincial-skills-first-prize",
    title: "省级技能竞赛一等奖",
    category: "技能竞赛",
    level: "省级 · 一等奖",
    description:
      "与队友一起完成方案设计、联调与现场答辩。比起奖项本身，更珍贵的是备赛过程中学会的分工、沟通与互相补位。",
    icon: "trophy",
  },
  {
    id: "computer-level-1-wps",
    title: "计算机一级证书（WPS Office）",
    category: "技能证书",
    level: "国家级 · 一级",
    description:
      "覆盖计算机基础知识、操作系统、WPS Office 办公软件与网络基础，是持续学习路上的一块基础坐标。",
    icon: "badge",
  },
  {
    id: "mandarin-level-2-b",
    title: "普通话二级乙等证书",
    category: "语言能力",
    level: "二级乙等",
    description:
      "普通话水平测试二级乙等。保持清晰表达，也是在技术协作与答辩中需要长期练习的能力。",
    icon: "shield",
  },
  {
    id: "information-literacy-2025-first-prize",
    title: "2025年全国大学生信息素养挑战赛 一等奖",
    category: "学科竞赛",
    level: "全国 · 一等奖",
    description:
      "围绕信息检索、信息判断与数字素养完成参赛任务，锻炼了快速获取资料、筛选信息和整理表达的能力。",
    icon: "award",
  },
  {
    id: "finance-literacy-sixth-first-prize",
    title: "第六届大学生财经素养大赛 一等奖",
    category: "学科竞赛",
    level: "全国 · 一等奖",
    description:
      "通过财经知识学习与竞赛答题，补充了基础财经常识，也让自己更重视数据意识和理性判断。",
    icon: "award",
  },
  {
    id: "culture-literature-challenge-first-prize",
    title: "“文化强国杯”全国高校文学知识挑战赛 一等奖",
    category: "知识竞赛",
    level: "全国 · 一等奖",
    description:
      "参与文学知识与文化常识挑战，在备考和答题过程中巩固了语文基础与文化积累。",
    icon: "shield",
  },
  // 后续新增证书示例（取消注释并替换内容即可）：
  // {
  //   id: "computer-level-2",
  //   title: "计算机二级证书",
  //   category: "技能证书",
  //   level: "国家级 · 二级",
  //   description: "备考中，计划通过后补充。",
  //   icon: "badge",
  // },
];
