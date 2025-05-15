module.exports = {
  apps: [
    {
      name: 'qrestowebsite',
      script: 'server.js',
      cwd: '/var/www/QResto-Website/backend',
      env: {
        DB_HOST: 'localhost',
        DB_USER: 'qrestoUserVps',
        DB_PASSWORD: 'QrestoSqlVps@02',
        DB_NAME: 'qrestodatabase',
        PORT: 3001
      }
    }
  ]
};
