module.exports = {
  apps: [
    {
      name: "xpromo",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3000",
      cwd: __dirname,
      env: {
        NODE_ENV: "production"
      },
      autorestart: true,
      max_memory_restart: "1G",
      out_file: "./logs/pm2-out.log",
      error_file: "./logs/pm2-error.log",
      merge_logs: true
    }
  ]
}
