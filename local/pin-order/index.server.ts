import { defineRpc } from "@getpaseo/plugin";
import type { PluginServerContext } from "@getpaseo/plugin/server";
import { z } from "zod";
import { readFileSync, renameSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const order = z.array(z.string().min(1).max(1024)).max(2000);
const rpc = defineRpc({
  name: "order",
  permissions: ["daemon.manage"],
  input: z.object({ seed: order.optional(), save: order.optional() }),
  output: order.nullable(),
});
export default function contribute(server: PluginServerContext) {
  const folder = join(process.env.PASEO_HOME || join(homedir(), ".paseo"), "pin-order");
  const file = join(folder, "order.json");
  server.handle(rpc, ({ seed, save }) => {
    const current = existsSync(file) ? order.parse(JSON.parse(readFileSync(file, "utf8"))) : null;
    const next = save ?? (current === null && seed?.length ? seed : null);
    if (!next) return current;
    const unique = [...new Set(next)];
    mkdirSync(folder, { recursive: true, mode: 0o700 });
    writeFileSync(file + ".new", JSON.stringify(unique), { mode: 0o600 });
    renameSync(file + ".new", file);
    return unique;
  });
  return () => {};
}
