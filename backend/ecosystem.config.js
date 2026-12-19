module.exports = {
  apps: [
    {
      name: 'qrestowebsite',
      script: 'server.js',
      cwd: __dirname,
      // Database settings come from the .env file in the repo root (see .env.example),
      // never from this file, because the repository is public.
      env: {
        NODE_ENV: 'production',
        PORT: 3001
      }
    }
  ]
};
