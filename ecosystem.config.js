module.exports = {
  apps: [
    {
      name: "app_server",
      script: "./src/index.js",
      env: {
        NODE_ENV: "development",
        PORT: 3000,
        JWT_SECRET: "aBcDeFgHiJkLmNoPqRsTuVwXyZ0123456789+ab="
      }
    }
  ]
}