/** @type {import('next').NextConfig} */
const nextConfig = {
  // TypeScript 설정
  typescript: {
    ignoreBuildErrors: false,
  },
  
  // ESLint 설정
  eslint: {
    ignoreDuringBuilds: false,
  },
  
  // API 프록시 설정 (도커 환경용)
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: process.env.NODE_ENV === 'production' 
          ? 'https://api-gateway:9000/:path*'  // 도커 내부 통신
          : 'http://localhost:9000/:path*',     // 로컬 개발
      },
    ];
  },
  
  // 환경 변수 설정
  env: {
    CUSTOM_KEY: process.env.CUSTOM_KEY,
    API_BASE_URL: process.env.API_BASE_URL || 'http://localhost:9000',
  },
  
  // 이미지 최적화
  images: {
    domains: ['localhost'],
    unoptimized: true, // 도커 환경에서 이미지 최적화 비활성화
  },
  
  // 출력 설정 (도커 최적화)
  output: 'standalone',
  
  // 소스 디렉토리 설정
  distDir: '.next',
  
  // 페이지 디렉토리 설정
  pageExtensions: ['tsx', 'ts', 'jsx', 'js'],
  
  // 도커 환경 최적화
  experimental: {
    outputFileTracingRoot: undefined,
  },
  
  // 정적 파일 처리
  trailingSlash: false,
  
  // 압축 설정
  compress: true,
  
  // 보안 헤더
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
