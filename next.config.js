/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config) => {
    // Evita cache persistente que en Windows puede explotar con error 1450
    config.cache = false
    return config
  },
}

module.exports = nextConfig
