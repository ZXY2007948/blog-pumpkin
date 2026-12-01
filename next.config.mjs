/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Vercel 的函数产物默认只追踪代码依赖。这里显式把 content 目录带进
  // Serverless Function，保证部署后仍能读取本地 Markdown 文件。
  experimental: {
    outputFileTracingIncludes: {
      "/**/*": ["./content/**/*"],
    },
  },
  images: {
    // 项目全部使用原生 <img>（GitHub 头像与 Markdown 图片），
    // 不需要 Next.js Image Optimizer，关闭后可减少攻击面与运行成本。
    unoptimized: true,
  },
};

export default nextConfig;
