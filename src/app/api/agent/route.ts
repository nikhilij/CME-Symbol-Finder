import { NextRequest, NextResponse } from "next/server";
import { SYSTEM_PROMPT } from "@/lib/agent";
import { searchCME } from "@/lib/tools/searchCME";
import { AzureChatOpenAI } from "@langchain/openai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const responseCache = new Map<string, { response: string; metadata: unknown; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000;

const llm = new AzureChatOpenAI({
   model: "gpt-35-turbo",
   azureOpenAIApiKey: process.env.AZURE_OPENAI_API_KEY,
   azureOpenAIApiInstanceName: process.env.AZURE_OPENAI_INSTANCE_NAME,
   azureOpenAIApiDeploymentName: process.env.AZURE_OPENAI_DEPLOYMENT_NAME,
   azureOpenAIApiVersion: "2024-02-15-preview",
   temperature: 0.3,
   maxTokens: 1000,
   timeout: 30000,
});

/**
 * POST /api/agent - AI-powered CME symbol search with comprehensive responses
 */
export async function POST(request: NextRequest) {
   try {
      const body = await request.json();
      const { query } = body;

      if (!query || typeof query !== "string" || query.trim().length === 0) {
         return NextResponse.json(
            {
               error: "Query parameter is required",
               suggestion: "Provide a search query like 'Find crude oil options expiring next month'",
            },
            { status: 400 }
         );
      }

      if (query.length > 500) {
         return NextResponse.json(
            {
               error: "Query is too long",
               suggestion: "Keep your query under 500 characters",
            },
            { status: 400 }
         );
      }

      const cacheKey = query.toLowerCase().trim();
      const cached = responseCache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
         console.log("Cache hit for query:", query);
         return NextResponse.json(
            {
               query,
               response: cached.response,
               metadata: cached.metadata,
               timestamp: new Date(cached.timestamp).toISOString(),
               cached: true,
            },
            {
               headers: {
                  "X-Cache": "HIT",
                  "Cache-Control": "private, max-age=300",
               },
            }
         );
      }

      const queryLower = query.toLowerCase();

      const isOptions = queryLower.includes("option");
      const type: "Futures" | "Options" = isOptions ? "Options" : "Futures";

      let expiry = "current month";
      if (queryLower.match(/next month|1 month/)) expiry = "next month";
      else if (queryLower.match(/(\d+)\s*months?/)) {
         const match = queryLower.match(/(\d+)\s*months?/);
         expiry = match ? `${match[1]} months` : "current month";
      } else if (queryLower.match(/dec|december/)) expiry = "December 2025";
      else if (queryLower.match(/jan|january/)) expiry = "January 2026";
      else if (queryLower.match(/current/)) expiry = "current month";

      let asset = query
         .replace(/find|looking for|search for|i am looking for|i'm looking for/gi, "")
         .replace(/futures?|options?/gi, "")
         .replace(/expiring|expiry|expires?/gi, "")
         .replace(/next month|current month|\d+\s*months?/gi, "")
         .replace(/in|for|the|a|an/gi, "")
         .trim();

      if (!asset) asset = query;

      const params = { asset, type, expiry };

      const toolResult = await searchCME.invoke(params);

      const firstResult = Array.isArray(toolResult) && toolResult.length > 0 ? toolResult[0] : toolResult;

      const resultData = firstResult as { error?: string; suggestion?: string; [key: string]: unknown };
      if (resultData.error) {
         return NextResponse.json({
            query,
            response: `I couldn't find a matching product. ${resultData.error}${resultData.suggestion ? `\n\nSuggestion: ${resultData.suggestion}` : ""}`,
            metadata: firstResult,
            timestamp: new Date().toISOString(),
         });
      }

      const toolResultString = JSON.stringify(firstResult, null, 2);

      const aiResponse = await llm.invoke([
         { role: "system", content: SYSTEM_PROMPT },
         {
            role: "user",
            content: `User query: "${query}"\n\nSearch result:\n\`\`\`json\n${toolResultString}\n\`\`\`\n\nPlease provide a comprehensive, well-formatted response with all the product details.`,
         },
      ]);

      const response = typeof aiResponse.content === "string" ? aiResponse.content : String(aiResponse.content);

      responseCache.set(cacheKey, {
         response,
         metadata: firstResult,
         timestamp: Date.now(),
      });

      if (responseCache.size > 100) {
         const oldestKey = Array.from(responseCache.entries()).sort((a, b) => a[1].timestamp - b[1].timestamp)[0][0];
         responseCache.delete(oldestKey);
      }

      return NextResponse.json(
         {
            query,
            response,
            metadata: firstResult,
            timestamp: new Date().toISOString(),
         },
         {
            headers: {
               "X-Cache": "MISS",
               "Cache-Control": "private, max-age=300",
            },
         }
      );
   } catch (error) {
      console.error("Agent API error:", error);
      return NextResponse.json(
         {
            error: "An error occurred while processing your request",
            details: error instanceof Error ? error.message : "Unknown error",
         },
         { status: 500 }
      );
   }
}

/**
 * GET /api/agent - Health check
 */
export async function GET() {
   return NextResponse.json({
      status: "healthy",
      service: "CME Symbol Finder AI Agent",
      version: "2.0",
      description: "AI-powered search with comprehensive product information",
      endpoints: {
         POST: {
            description: "Get AI-powered responses for CME product queries",
            parameters: {
               query: "string (required) - Natural language query",
            },
            example: {
               query: "Find crude oil options expiring next month",
            },
         },
      },
   });
}
