/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        unoptimized: true, // Required for static export without external loader
    },
    output: 'export', // Enabled for static hosting
    trailingSlash: true, // Recommended for static hosting compatibility

    // ATENÇÃO: Configuração para a pasta /novo
    basePath: '/novo',
    // assetPrefix: '/novo/', // Geralmente não é necessário se basePath estiver setado, mas bom deixar no radar
};

export default nextConfig;
