import { OpenAIStream, OpenAIStreamPayload } from "@vercel/ai/edge";
import { getPatients } from "../../utils/fhir";

export const runtime = "edge";

export async function POST(req) {
  const { question } = await req.json();
  const patients = getPatients();

  const systemMessage = "You are a clinical AI assistant. Answer using patient data only.";
  const userMessage = `Patient data: ${JSON.stringify(patients)}\nQuestion: ${question}`;

  const payload = {
    model: "gpt-4o",
    messages: [
      { role: "system", content: systemMessage },
      { role: "user", content: userMessage }
    ],
    stream: true
  };

  const stream = await OpenAIStream(payload);
  return new Response(stream);
}