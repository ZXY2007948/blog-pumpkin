/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // 当前演示版本先导出纯静态站点，便于部署到 Gitee Pages、Netlify 等静态托管。
  // 恢复服务端登录、留言持久化时，删除 output: "export" 即可。
  output: "export",
  images: {
    // 项目全部使用原生 <img>，不需要 Next.js Image Optimizer。
    unoptimized: true,
  },
};

export default nextConfig;
