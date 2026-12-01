/**
 * 首页音乐播放器歌单配置。
 *
 * 增加歌曲的完整步骤见《维护文档.md》：
 * 1. 把音频文件放到 public/audio/ 下（建议 mp3 / m4a / wav）；
 * 2. 在下面的数组里增加一项；
 * 3. src 写站内绝对路径，例如 "/audio/我的歌.mp3"。
 *
 * 注意：仓库自带的 3 首是脚本生成的冷色氛围占位音源，仅用于演示，
 * 不包含任何第三方版权音乐。替换成自己的音频时直接改 src 即可。
 */
export type MusicTrack = {
  id: string;
  title: string;
  artist: string;
  /** public 目录下的绝对路径，或允许跨域的远程音频 URL */
  src: string;
};

export const MUSIC_TRACKS: MusicTrack[] = [
  {
    id: "xue-zhi-qian-yexin",
    title: "野心",
    artist: "薛之谦",
    src: "",
  },
  {
    id: "xue-zhi-qian-actor",
    title: "演员",
    artist: "薛之谦",
    src: "",
  },
  {
    id: "xue-zhi-qian-xiaohonghua",
    title: "送你一朵小红花",
    artist: "薛之谦",
    src: "",
  },
];
