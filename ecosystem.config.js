module.exports = {
  apps: [{
    name: 'frontend-prod',
    script: 'bun',
    args: 'start',
    cwd: '/var/www/frontend',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    instances: 'max',
    exec_mode: 'cluster'
  }]
};