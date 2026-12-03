import fs from "node:fs/promises";
import path from "node:path";
import { ProductImportUsecases } from "./modules/product/product.import.usecases";
import { prisma } from "./lib/dal/base/prisma.client";

const args = process.argv.slice(2);
const file = args.find((arg) => !arg.startsWith("--"));
const apply = args.includes("--apply");
const publish = args.includes("--publish");
const adminArgIndex = args.indexOf("--admin-id");
const adminId = adminArgIndex >= 0 ? args[adminArgIndex + 1] : undefined;

async function main() {
  if (!file || !adminId) {
    console.error(
      "Usage: npm run catalog:import -- <catalog.json> --admin-id <admin-uuid> [--apply] [--publish]",
    );
    process.exitCode = 1;
    return;
  }
  try {
    const filename = path.basename(file);
    const payload = JSON.parse(await fs.readFile(file, "utf8"));
    const result = await new ProductImportUsecases().import(payload, {
      filename,
      adminId,
      apply,
      publish,
    });
    console.log(
      JSON.stringify(
        { status: result.importRecord.status, summary: result.summary },
        null,
        2,
      ),
    );
    if (result.summary.failedCount > 0) process.exitCode = 2;
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

void main();
