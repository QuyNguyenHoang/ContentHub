import { spawnSync } from "node:child_process";
import { realpathSync } from "node:fs";

// Trên Windows, terminal mở ở "d:" thay vì "D:" làm Vitest nạp hai bản của chính
// nó rồi báo lỗi. Chạy lại từ đường dẫn đúng chữ hoa chữ thường để tránh.
const root = realpathSync.native(".");
const { status } = spawnSync(
  process.execPath,
  [`${root}/node_modules/vitest/vitest.mjs`, ...process.argv.slice(2)],
  { cwd: root, stdio: "inherit" },
);
process.exit(status ?? 1);
