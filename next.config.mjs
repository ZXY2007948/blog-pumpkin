/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // 后台登录、服务端写库接口需要运行在 Next.js 服务端环境，
  // 因此不再使用纯静态导出（output: "export"）。
  // 部署到支持 Node 服务端的平台（CloudBase 云函数 / Vercel / Netlify Functions / 自有服务器）即可。
  // standalone：构建时生成可脱离完整 node_modules 独立运行的精简产物（.next/standalone），
  // 供 CloudBase HTTP 云函数、容器等平台以 `node server.js` 方式启动。
  output: "standalone",
  images: {
    // 项目全部使用原生 <img>，不需要 Next.js Image Optimizer。
    unoptimized: true,
  },
};

export default nextConfig;
