/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // 后台登录、服务端写库接口需要运行在 Next.js 服务端环境，
  // 因此不再使用纯静态导出（output: "export"）。
  // 部署到支持 Node 服务端的平台（Vercel / Netlify Functions / 自有服务器）即可。
  images: {
    // 项目全部使用原生 <img>，不需要 Next.js Image Optimizer。
    unoptimized: true,
  },
};

export default nextConfig;
