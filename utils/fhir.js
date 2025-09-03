import fs from "fs";
import path from "path";

export function getPatients() {
  const filePath = path.join(process.cwd(), "data/fhir_records.json");
  const data = fs.readFileSync(filePath, "utf8");
  return JSON.parse(data);
}