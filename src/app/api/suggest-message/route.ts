// import { createGoogleGenerativeAI } from "@ai-sdk/google";
import apiResponse from "@/helpers/apiResponse";
import { google } from "@ai-sdk/google";
import { generateText } from "ai";

export async function POST() {
  try {
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY!;

    if (!apiKey) {
      throw new Error(
        "API key is missing. Set it as GOOGLE_GENERATIVE_AI_API_KEY."
      );
    }
    // const randomNumber = Math.floor(100000 + Math.random() * 900000);

    const prompt = `Create a list of three random open-ended and engaging questions formatted as a single string. Each question should be separated by '||'. These questions are for an anonymous social messaging platform, like Qooh.me, and should be suitable for a diverse audience. Avoid personal or sensitive topics, focusing instead on universal themes that encourage friendly interaction. For example, your output should be structured like this: 'What’s a hobby you’ve recently started?||If you could have dinner with any historical figure, who would it be?||What’s a simple thing that makes you happy?'. Ensure the questions are intriguing, foster curiosity, and contribute to a positive and welcoming conversational environment. `;

    const model = google.interactions(
      process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite"
    );
    const text = await generateText({
      model,
      prompt,
      maxOutputTokens: 100,
      maxRetries: 0,
      abortSignal: AbortSignal.timeout(15_000),
    });

    // const result = await streamText({
    //   model,
    //   prompt,
    //   maxTokens: 200,
    // });

    // const stream = new ReadableStream({
    //   async start(controller) {
    //     for await (const textPart of result.textStream) {
    //       const encoder = new TextEncoder();
    //       const chunk = encoder.encode(textPart);
    //       controller.enqueue(chunk);
    //     }
    //     controller.close();
    //   },
    // });

    // return new Response(stream, {
    //   headers: {
    //     "Content-Type": "text/plain",
    //     "Cache-Control": "no-cache",
    //     "Transfer-Encoding": "chunked",
    //   },
    // });

    return apiResponse(true, "few suggested message", 200, text?.text);
    //  return Response.json({ text: text.text }, { status: 200 });
  } catch (error) {
    console.error(error);

    if (error instanceof Error) {
      return Response.json({ error: error.message }, { status: 500 });
    }
    return Response.json({ error: "Unknown error occurred" }, { status: 500 });
  }
}

// const stream = new ReadableStream({
//   async start(controller) {
//     try {
//       const encoder = new TextEncoder();
//       if (Array.isArray(resultStream.textStream)) {
//         for await (const textPart of resultStream.textStream) {
//           const chunk = encoder.encode(textPart);
//           controller.enqueue(chunk);
//         }
//       }
//     } catch (error) {
//       console.error("Error during streaming:", error);
//       controller.error(error); // Handle error appropriately
//     } finally {
//       controller.close();
//     }
//   },
// });

// export default async function GET() {
//   try {
//     const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY!; // Ensure the API key is set

//     if (!apiKey) {
//       throw new Error(
//         "API key is missing. Set it as GOOGLE_GENERATIVE_AI_API_KEY."
//       );
//     }

//     // Assuming the SDK automatically uses the API key from environment variables
//     const model = google("gemini-1.5-pro-latest");

//     const encoder = new TextEncoder();
//     const stream = new ReadableStream({
//       async start(controller) {
//         const textStream = await generateText({
//           model, // Pass the model instance
//           prompt: "Write a vegetarian lasagna recipe for 4 people.",
//           maxTokens: 150, // Limit output to 150 tokens
//           stream: true, // If streaming option is supported
//         });

//         // Handle each chunk of the stream
//         for await (const chunk of textStream) {
//           controller.enqueue(encoder.encode(chunk.text));
//         }

//         // Close the stream
//         controller.close();
//       },
//     });

//     return new Response(stream, {
//       headers: { "Content-Type": "text/plain" },
//       status: 200,
//     });
//   } catch (error) {
//     if (error instanceof Error) {
//       return new Response(JSON.stringify({ error: error.message }), {
//         status: 500,
//         headers: { "Content-Type": "application/json" },
//       });
//     }
//   }
// }

// //
