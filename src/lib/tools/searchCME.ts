import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { searchCMEProducts, parseExpiryToMonthsAhead, formatCMEResult, validateEnvironment } from "../utils/cme-utils";

const searchSchema = z.object({
   asset: z.string().describe("Asset name (e.g., crude oil, gold, natural gas, corn)"),
   type: z.enum(["Futures", "Options"]).describe("Product type: Futures or Options"),
   expiry: z
      .string()
      .describe(
         "Expiry date in natural language (e.g., 'next month', 'Dec 2025', 'January 2026', '3 months', 'current month')"
      ),
   includeAlternatives: z.boolean().optional().describe("Include alternative matching products (default: false)"),
});

type SearchInput = z.infer<typeof searchSchema>;

interface ToolResult {
   // Basic information
   symbol?: string;
   name?: string;
   confidence?: number;
   expiry_parsed?: string;

   // Product classification
   sheet?: string;
   cmeProductName?: string;
   productType?: string;

   // Core trading venues
   globex?: string;
   clearport?: string;

   // Financial data providers
   bloomberg?: string;
   refinitiv?: string;

   // Trading platform codes
   cqg?: string;
   dtn?: string;
   fidessa?: string;
   fisGlobal?: string;
   ionGroup?: string;
   itiviti?: string;
   tradingTechnologies?: string;
   velaTradingSystems?: string;

   // Links
   tradeLink?: string;

   // Alternatives and errors
   alternatives?: Array<{
      symbol: string;
      name: string;
      confidence: number;
   }>;
   error?: string;
   suggestion?: string;
}

export const searchCME = tool(
   async ({ asset, type, expiry, includeAlternatives = false }: SearchInput): Promise<ToolResult[]> => {
      try {
         const envCheck = validateEnvironment();
         if (!envCheck.valid) {
            return [
               {
                  error: "Configuration error - missing environment variables",
                  suggestion: `Please set: ${envCheck.missing.join(", ")}`,
               },
            ];
         }

         if (!asset || asset.trim().length === 0) {
            return [
               {
                  error: "Asset parameter is required",
                  suggestion: "Provide an asset name like 'crude oil', 'gold', or 'natural gas'",
               },
            ];
         }

         if (asset.length > 200) {
            return [
               {
                  error: "Asset name is too long",
                  suggestion: "Keep asset name under 200 characters",
               },
            ];
         }

         let monthsAhead: number;
         try {
            monthsAhead = parseExpiryToMonthsAhead(expiry);
            if (monthsAhead < 0 || monthsAhead > 24) {
               monthsAhead = 1;
            }
         } catch (error) {
            console.error("Error parsing expiry:", error);
            monthsAhead = 1;
         }

         const topK = includeAlternatives ? 3 : 1;
         const results = await searchCMEProducts(asset, type, topK);

         if (results.length === 0) {
            return [
               {
                  error: `No ${type} products found for "${asset}"`,
                  suggestion: `Try searching for a different asset or check the product type. Common assets: crude oil, gold, natural gas, corn, soybeans, wheat.`,
               },
            ];
         }

         const primaryResult = results[0];
         const formattedPrimary = formatCMEResult(primaryResult.metadata, monthsAhead, primaryResult.score);

         const response: ToolResult = {
            ...formattedPrimary,
            expiry_parsed: `${monthsAhead} month${monthsAhead !== 1 ? "s" : ""} ahead`,
         };

         if (includeAlternatives && results.length > 1) {
            response.alternatives = results.slice(1).map((result) => {
               const formatted = formatCMEResult(result.metadata, monthsAhead, result.score);
               return {
                  symbol: formatted.symbol,
                  name: formatted.name,
                  confidence: result.score || 0,
               };
            });
         }

         return [response];
      } catch (error) {
         console.error("Error in searchCME tool:", error);
         return [
            {
               error: "An unexpected error occurred while searching",
               suggestion:
                  error instanceof Error ? error.message : "Please try again or contact support if the issue persists",
            },
         ];
      }
   },
   {
      name: "search_cme",
      description: `Search CME Group products (Futures and Options) by asset name and return trading symbols with expiry dates.
    
This tool performs semantic search to find the best matching CME product and generates the appropriate symbol with expiry codes following CME conventions.

Use this tool when users ask about:
- Trading symbols for commodities, currencies, or financial instruments
- CME, CBOT, NYMEX, or COMEX products
- Futures or Options contracts
- Contract expiry dates and codes

The tool supports flexible expiry formats like "next month", "December 2025", "3 months ahead", etc.`,
      schema: searchSchema,
   }
);
