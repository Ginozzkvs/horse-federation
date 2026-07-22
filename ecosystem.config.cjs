module.exports = {
  apps: [
    {
      name: 'horse-federation-api',
      script: 'backend/dist/src/server.js',
      cwd: '/var/www/horse-federation',
      env: {
        NODE_ENV: 'production',
        PORT: 4000,
      },
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      error_file: '/var/log/horse-federation/api-error.log',
      out_file: '/var/log/horse-federation/api-out.log',
      combine_logs: true,
    },
  ],
};
