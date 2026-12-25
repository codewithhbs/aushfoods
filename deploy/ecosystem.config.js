// pm2 start deploy/ecosystem.config.js && pm2 save
const path = require('path');
const root = path.join(__dirname, '..');

module.exports = {
  apps: [
    { name: 'aushfoods-api', cwd: path.join(root, 'backend'), script: 'src/server.js', env: { NODE_ENV: 'production' }, max_memory_restart: '400M' },
    // One instance: the page cache and revalidation live in this process.
    { name: 'aushfoods-web', cwd: path.join(root, 'frontend'), script: 'node_modules/next/dist/bin/next', args: 'start -H 127.0.0.1 -p 3000', env: { NODE_ENV: 'production' }, max_memory_restart: '700M' },
  ],
};
