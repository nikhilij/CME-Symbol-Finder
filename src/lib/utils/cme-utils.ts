// lib/utils/cme-utils.ts
import { Pinecone } from "@pinecone-database/pinecone";
import { AzureOpenAI } from "openai";

// Type definitions
export interface CMEMetadata {
   name: string;
   globex: string;
   sheet?: string;
   "CME Group Product Name"?: string;
   "Futures/Options"?: string;
   Globex?: string;
   Clearport?: string;
   Bloomberg?: string;
   bloomberg?: string;
   CQG?: string;
   "DTN, Inc"?: string;
   "Fidessa (ION)"?: string;
   "FIS Global"?: string;
   "ION Group"?: string;
   Itiviti?: string;
   Refinitiv?: string;
   refinitiv?: string;
   "Trading Technologies"?: string;
   "Vela Trading Systems"?: string;
   tradeLink?: string;
   type?: string;
   [key: string]: string | number | boolean | undefined;
}

export interface CMESearchResult {
   symbol: string;
   name: string;
   // Core trading venues
   globex: string;
   clearport?: string;
   // Financial data providers
   bloomberg: string;
   refinitiv?: string;
   // Trading platforms
   cqg?: string;
   dtn?: string;
   fidessa?: string;
   fisGlobal?: string;
   ionGroup?: string;
   itiviti?: string;
   tradingTechnologies?: string;
   velaTradingSystems?: string;
   // Additional information
   sheet?: string;
   cmeProductName?: string;
   productType?: string;
   tradeLink?: string;
   confidence?: number;
}

// CME month codes mapping (F=Jan, G=Feb, H=Mar, etc.)
export const MONTH_CODES = "FGHJKMNQUVXZ";
export const MONTH_NAMES = [
   "january",
   "february",
   "march",
   "april",
   "may",
   "june",
   "july",
   "august",
   "september",
   "october",
   "november",
   "december",
];
export const MONTH_ABBR = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

// Singleton instances
let pineconeClient: Pinecone | null = null;
let pineconeIndex: ReturnType<Pinecone["Index"]> | null = null;
let azureClient: AzureOpenAI | null = null;

/**
 * Initialize Pinecone client
 */
export function getPineconeClient(): Pinecone {
   if (!pineconeClient) {
      if (!process.env.PINECONE_API_KEY) {
         throw new Error("PINECONE_API_KEY is not set");
      }
      pineconeClient = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
   }
   return pineconeClient;
}

/**
 * Get Pinecone index
 */
export function getPineconeIndex() {
   if (!pineconeIndex) {
      const client = getPineconeClient();
      pineconeIndex = client.Index("cme-products");
   }
   return pineconeIndex;
}

/**
 * Initialize Azure OpenAI client
 */
export function getAzureOpenAIClient(): AzureOpenAI {
   if (!azureClient) {
      if (!process.env.AZURE_OPENAI_KEY) {
         throw new Error("AZURE_OPENAI_KEY is not set");
      }
      if (!process.env.AZURE_ENDPOINT) {
         throw new Error("AZURE_ENDPOINT is not set");
      }
      azureClient = new AzureOpenAI({
         apiKey: process.env.AZURE_OPENAI_KEY,
         apiVersion: "2024-02-15-preview",
         endpoint: process.env.AZURE_ENDPOINT,
      });
   }
   return azureClient;
}

/**
 * Generate embedding for a text query
 * @param text - Text to embed
 * @returns Embedding vector
 */
export async function generateEmbedding(text: string): Promise<number[]> {
   const client = getAzureOpenAIClient();
   const response = await client.embeddings.create({
      input: text.trim(),
      model: "text-embedding-3-small",
   });
   return response.data[0].embedding;
}

/**
 * Generate CME symbol with proper expiry code
 * @param globex - Base globex code
 * @param monthsAhead - Number of months ahead (default: 1)
 * @returns Generated symbol
 */
export function generateSymbol(globex: string, monthsAhead: number = 1): string {
   const now = new Date();
   const targetDate = new Date(now.getFullYear(), now.getMonth() + monthsAhead, 1);

   const month = targetDate.getMonth();
   const year = targetDate.getFullYear();
   const monthCode = MONTH_CODES[month];
   const yearCode = year.toString().slice(-2);

   return `${globex}${monthCode}${yearCode}`;
}

/**
 * Parse natural language expiry date to months ahead
 * @param expiryString - Natural language expiry (e.g., "next month", "Dec 2025", "3 months")
 * @returns Number of months ahead from now
 */
export function parseExpiryToMonthsAhead(expiryString: string): number {
   const now = new Date();
   const currentMonth = now.getMonth();
   const currentYear = now.getFullYear();
   const normalized = expiryString.toLowerCase().trim();

   // Handle "next month" or "1 month"
   if (normalized.includes("next month") || normalized === "1 month") {
      return 1;
   }

   // Handle "current month" or "this month"
   if (normalized.includes("current month") || normalized.includes("this month")) {
      return 0;
   }

   // Handle "X months" or "X months ahead"
   const monthsMatch = normalized.match(/(\d+)\s*months?/);
   if (monthsMatch) {
      return parseInt(monthsMatch[1], 10);
   }

   // Handle specific month names with optional year (e.g., "December", "Dec 2025", "January 2026")
   for (let i = 0; i < MONTH_NAMES.length; i++) {
      if (normalized.includes(MONTH_NAMES[i]) || normalized.includes(MONTH_ABBR[i])) {
         // Extract year if present
         const yearMatch = normalized.match(/20(\d{2})/);
         let targetYear = currentYear;

         if (yearMatch) {
            targetYear = parseInt(`20${yearMatch[1]}`, 10);
         } else if (i < currentMonth) {
            // If month is before current month and no year specified, assume next year
            targetYear = currentYear + 1;
         }

         const targetMonth = i;
         const monthsDiff = (targetYear - currentYear) * 12 + (targetMonth - currentMonth);
         return Math.max(0, monthsDiff);
      }
   }

   // Handle month codes directly (F, G, H, etc.)
   const monthCodeIndex = MONTH_CODES.indexOf(normalized.toUpperCase().charAt(0));
   if (monthCodeIndex !== -1) {
      const targetMonth = monthCodeIndex;
      let targetYear = currentYear;

      // Check if year is specified
      const yearMatch = normalized.match(/(\d{2})/);
      if (yearMatch) {
         targetYear = 2000 + parseInt(yearMatch[1], 10);
      } else if (targetMonth < currentMonth) {
         targetYear = currentYear + 1;
      }

      const monthsDiff = (targetYear - currentYear) * 12 + (targetMonth - currentMonth);
      return Math.max(0, monthsDiff);
   }

   // Default to next month if we can't parse
   return 1;
}

/**
 * Search CME products using vector similarity
 * @param query - Search query
 * @param type - Product type filter
 * @param topK - Number of results to return
 * @returns Search results
 */
export async function searchCMEProducts(
   query: string,
   type?: "Options" | "Futures" | "All",
   topK: number = 1
): Promise<Array<{ metadata: CMEMetadata; score?: number }>> {
   const index = getPineconeIndex();
   const embedding = await generateEmbedding(query);

   const filter = type && type !== "All" ? { type: { $eq: type } } : undefined;

   const results = await index.query({
      vector: embedding,
      topK: topK,
      filter: filter,
      includeMetadata: true,
   });

   if (!results.matches || results.matches.length === 0) {
      return [];
   }

   return results.matches.map((match) => ({
      metadata: match.metadata as CMEMetadata,
      score: match.score,
   }));
}

/**
 * Format CME product result
 * @param metadata - Product metadata
 * @param monthsAhead - Months ahead for expiry
 * @param confidence - Confidence score
 * @returns Formatted result
 */
export function formatCMEResult(metadata: CMEMetadata, monthsAhead: number = 1, confidence?: number): CMESearchResult {
   const symbol = generateSymbol(metadata.globex, monthsAhead);

   return {
      symbol,
      name: metadata.name || "Unknown Product",
      // Core trading venues
      globex: metadata.globex,
      clearport: metadata.Clearport || "",
      // Financial data providers
      bloomberg: metadata.bloomberg || metadata.Bloomberg || `${symbol} <Comdty>`,
      refinitiv: metadata.refinitiv || metadata.Refinitiv || `0#${symbol}`,
      // Trading platforms
      cqg: metadata.CQG || "",
      dtn: metadata["DTN, Inc"] || "",
      fidessa: metadata["Fidessa (ION)"] || "",
      fisGlobal: metadata["FIS Global"] || "",
      ionGroup: metadata["ION Group"] || "",
      itiviti: metadata.Itiviti || "",
      tradingTechnologies: metadata["Trading Technologies"] || "",
      velaTradingSystems: metadata["Vela Trading Systems"] || "",
      // Additional information
      sheet: metadata.sheet || "",
      cmeProductName: metadata["CME Group Product Name"] || "",
      productType: metadata["Futures/Options"] || metadata.type || "",
      tradeLink: metadata.tradeLink || "",
      confidence,
   };
}

/**
 * Validate environment variables
 */
export function validateEnvironment(): { valid: boolean; missing: string[] } {
   const required = ["PINECONE_API_KEY", "AZURE_OPENAI_KEY", "AZURE_ENDPOINT"];
   const missing = required.filter((key) => !process.env[key]);

   return {
      valid: missing.length === 0,
      missing,
   };
}
