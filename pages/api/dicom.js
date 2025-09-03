import fs from "fs";
import path from "path";
import sharp from "sharp";
import dicomParser from "dicom-parser";

export const runtime = "edge";

export default async function handler(req) {
  const { searchParams } = new URL(req.url);
  const filename = searchParams.get("filename");
  const dicomPath = path.join(process.cwd(), "data/dicoms", filename);

  if (!fs.existsSync(dicomPath))
    return new Response(JSON.stringify({ error: "File not found" }), { status: 404 });

  try {
    const dicomBuffer = fs.readFileSync(dicomPath);
    const dataSet = dicomParser.parseDicom(dicomBuffer);

    const pixelElement = dataSet.elements.x7fe00010;
    if (!pixelElement) throw new Error("No pixel data found in DICOM.");

    const pixelData = new Uint8Array(dataSet.byteArray.buffer, pixelElement.dataOffset, pixelElement.length);

    const rows = dataSet.uint16("x00280010"); // Rows
    const cols = dataSet.uint16("x00280011"); // Columns
    const bitsAllocated = dataSet.uint16("x00280100"); // Bits allocated

    // Normalize pixel data to 8-bit grayscale
    let imageBuffer;
    if (bitsAllocated === 16) {
      const arr16 = new Uint16Array(pixelData.buffer);
      const max = Math.max(...arr16);
      const min = Math.min(...arr16);
      const scaled = Uint8Array.from(arr16.map(v => ((v - min) / (max - min)) * 255));
      imageBuffer = Buffer.from(scaled);
    } else {
      imageBuffer = Buffer.from(pixelData);
    }

    const pngBuffer = await sharp(imageBuffer, {
      raw: {
        width: cols,
        height: rows,
        channels: 1
      }
    })
      .png()
      .toBuffer();

    return new Response(pngBuffer, { headers: { "Content-Type": "image/png" } });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}