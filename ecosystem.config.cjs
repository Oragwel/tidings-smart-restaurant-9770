module.exports = {
  apps: [
    {
      name: "web-app",
      cwd: "./packages/web",
      script: "src/server.ts",
      interpreter: "bun",
      exec_mode: "fork",
      instances: 1,
      autorestart: true,
      restart_delay: 1000,
      env: {
      "NODE_ENV": "development",
      "DATABASE_URL": "libsql://272974e4-08cd-438d-866e-614f7867faa8-runable.aws-us-east-2.turso.io",
      "DATABASE_AUTH_TOKEN": "eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJpYXQiOjE3ODA0MzY1MjEsInAiOnsicnciOnsibnMiOlsiMDE5ZThhNDktNGUwMS03NGRmLTgxMDgtYTRmZTc4ZmNjODFjIl19fSwicmlkIjoiMzY2NTI1ODItYzRhZS00NWE3LThkODgtYjlhNzE3NzQ3ODEyIn0.iEHRPt0CIvmZPS7HoFrsnDJCKNRb3fiOdg9ln5psejIUvBh7tnOAyUg7bjJCPnWItjB9PQpYZ33M8n8yv6EUAg",
      "S3_ENDPOINT": "https://4e93db960a1c13ad600b2eb6eb1147c2.r2.cloudflarestorage.com",
      "S3_BUCKET": "272974e4-08cd-438d-866e-614f7867faa8",
      "S3_ACCESS_KEY_ID": "d7d5475176838e88df60f51df619669f",
      "S3_SECRET_ACCESS_KEY": "6e7d0f4f99486041f5de594b12fec5b1d6329f63754b3dae8bf901438d5ad0d5",
      "AI_GATEWAY_BASE_URL": "https://api.runable.com/api/gateway/v3/ai",
      "AI_GATEWAY_API_KEY": "r-9Rsb3KldofvGvBby4HE",
      "BETTER_AUTH_SECRET": "HGHuamTzagBBHyfnUCZLsm1qL6yrT4CQ4FkjKrI7VCE=",
      "AUTUMN_SECRET_KEY": "am_sk_test_3NjXGHOS1MUVHu16AzLsEhOKjBgxf1HQq0k5SVGHNc",
      "WEBSITE_URL": "https://xa87v22padcof58nzqdd7-preview-4200.runable.site/",
      "RUNABLE_AUTH_ISSUER": "https://api.runable.com/api/auth",
      "RUNABLE_AUTH_CLIENT_ID": "gDRVFfidhXgZXhnnLbWOAIFWAfPOaoem",
      "RUNABLE_AUTH_CLIENT_SECRET": "EbrckFyJzknHvIKAvXNWsXQplMLVsJVa",
      "APPLICATION_ID": "xa87v22padcof58nzqdd7",
      "RUNABLE_URL": "https://api.runable.com/api/cli?key=rk_7c4oxu3OGlmSAqRGZQslm",
      "PORT": "4200"
},
    },
  ],
};