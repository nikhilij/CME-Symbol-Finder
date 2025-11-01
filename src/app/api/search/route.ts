// app/api/search/route.ts
import { NextResponse } from "next/server";
import { searchCMEProducts, formatCMEResult, validateEnvironment, type CMEMetadata } from "@/lib/utils/cme-utils";

// Type definitions
interface SearchRequest {
   query: string;
   type?: "Options" | "Futures" | "All";
   topK?: number;
   monthsAhead?: number;
}

interface SymbolResponse {
   symbol: string;
   name: string;
   globex: string;
   bloomberg: string;
   refinitiv?: string;
   tradeLink?: string;
   type?: string;
   confidence?: number;
   alternatives?: Array<{
      symbol: string;
      name: string;
      confidence: number;
   }>;
}

export async function POST(req: Request) {
   try {
      // Validate request body
      let body: SearchRequest;
      try {
         body = await req.json();
      } catch {
         return NextResponse.json({ error: "Invalid JSON in request body" }, { status: 400 });
      }

      const { query, type = "Options", topK = 3, monthsAhead = 1 } = body;

      // Input validation
      if (!query || typeof query !== "string" || query.trim().length === 0) {
         return NextResponse.json(
            { error: "Query parameter is required and must be a non-empty string" },
            { status: 400 }
         );
      }

      if (query.length > 500) {
         return NextResponse.json({ error: "Query is too long (max 500 characters)" }, { status: 400 });
      }

      if (topK < 1 || topK > 10) {
         return NextResponse.json({ error: "topK must be between 1 and 10" }, { status: 400 });
      }

      if (monthsAhead < 0 || monthsAhead > 24) {
         return NextResponse.json({ error: "monthsAhead must be between 0 and 24" }, { status: 400 });
      }

      // Validate environment
      const envCheck = validateEnvironment();
      if (!envCheck.valid) {
         return NextResponse.json(
            {
               error: "Service temporarily unavailable - configuration error",
               missing: envCheck.missing,
            },
            { status: 503 }
         );
      }

      // Search for products using shared utility
      let results: Array<{ metadata: CMEMetadata; score?: number }>;
      try {
         results = await searchCMEProducts(query, type, topK);
      } catch (error) {
         console.error("Search error:", error);
         return NextResponse.json(
            {
               error: "Failed to search products database",
               message: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 }
         );
      }

      // Check if we found any matches
      if (results.length === 0) {
         return NextResponse.json(
            {
               error: "No matching products found",
               suggestion: "Try a different search term or product type",
            },
            { status: 404 }
         );
      }

      // Format primary result
      const primaryResult = results[0];
      if (!primaryResult.metadata.globex) {
         return NextResponse.json({ error: "Invalid product data - missing globex code" }, { status: 500 });
      }

      const formattedPrimary = formatCMEResult(primaryResult.metadata, monthsAhead, primaryResult.score);

      // Prepare response with alternatives
      const response: SymbolResponse = {
         ...formattedPrimary,
         alternatives: results.slice(1).map((result) => {
            const formatted = formatCMEResult(result.metadata, monthsAhead, result.score);
            return {
               symbol: formatted.symbol,
               name: formatted.name,
               confidence: result.score || 0,
            };
         }),
      };

      return NextResponse.json(response, { status: 200 });
   } catch (error) {
      console.error("Unexpected error in search route:", error);
      return NextResponse.json(
         {
            error: "An unexpected error occurred",
            message: error instanceof Error ? error.message : "Unknown error",
         },
         { status: 500 }
      );
   }
}

// Optional: GET endpoint for health check
export async function GET() {
   const envCheck = validateEnvironment();

   return NextResponse.json({
      status: envCheck.valid ? "healthy" : "degraded",
      service: "CME Symbol Finder API",
      version: "2.0",
      configuration: {
         valid: envCheck.valid,
         missing: envCheck.missing,
      },
      endpoints: {
         POST: {
            description: "Search for CME products",
            parameters: {
               query: "string (required) - Search query",
               type: "string (optional) - 'Options', 'Futures', or 'All' (default: 'Options')",
               topK: "number (optional) - Number of results (1-10, default: 3)",
               monthsAhead: "number (optional) - Months ahead for expiry (0-24, default: 1)",
            },
            example: {
               query: "crude oil",
               type: "Futures",
               topK: 3,
               monthsAhead: 2,
            },
         },
      },
   });
}
