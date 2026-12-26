const { execSync } = require("node:child_process");

if (process.env.VERCEL_ENV === "production") {
  execSync("npx prisma migrate deploy", { stdio: "inherit" });
}

execSync("npm run build", { stdio: "inherit" });
