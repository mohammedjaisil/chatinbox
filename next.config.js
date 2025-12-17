const path = require('path');

/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        domains: ['localhost'],
        remotePatterns: [
            {
                protocol: 'https',
                hostname: '**',
            },
        ],
    },
    eslint: {
        ignoreDuringBuilds: true,
    },
    typescript: {
        ignoreBuildErrors: true,
    },
    // Remove serverExternalPackages and transpilePackages for supabase as we are forcing CJS alias
    transpilePackages: [],
    webpack: (config, { isServer }) => {
        // Fix for Supabase module resolution by forcing CJS build via absolute path
        config.resolve.alias = {
            ...config.resolve.alias,
            '@supabase/supabase-js': path.resolve(__dirname, 'node_modules/@supabase/supabase-js/dist/main/index.js'),
        };

        if (!isServer) {
            config.resolve.fallback = {
                ...config.resolve.fallback,
                fs: false,
                net: false,
                tls: false,
            };
        }
        return config;
    },
}

module.exports = nextConfig
