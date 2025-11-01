"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, ExternalLink, BrainCircuit } from "lucide-react";

interface ResultItem {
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
   tradeLink: string;
}

const exampleQueries = [
   "E-mini S&P 500 futures",
   "Crude oil options",
   "Gold futures contract",
   "Japanese Yen currency futures",
   "30-Year U.S. Treasury Bond",
];

export default function Home() {
   const [query, setQuery] = useState("");
   const [result, setResult] = useState<ResultItem[] | null>(null);
   const [aiResponse, setAiResponse] = useState<string>("");
   const [loading, setLoading] = useState(false);
   const [error, setError] = useState("");

   const handleExampleQuery = (exampleQuery: string) => {
      setQuery(exampleQuery);
      search(exampleQuery);
   };

   const search = async (searchQuery = query) => {
      if (!searchQuery.trim()) return;
      setLoading(true);
      setError("");
      setResult(null);
      setAiResponse("");

      try {
         const res = await fetch("/api/agent", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ query: searchQuery }),
         });

         if (!res.ok) {
            const errorData = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
            throw new Error(errorData.error || `HTTP ${res.status} error`);
         }

         const data = await res.json();
         console.log("Raw API response:", data);

         if (data.error) {
            throw new Error(data.error);
         }

         if (data.response) {
            setAiResponse(data.response);
         }

         if (data.metadata && Object.keys(data.metadata).length > 0) {
            setResult([data.metadata as ResultItem]);
         }
      } catch (e) {
         console.error("Search error:", e);
         setError(e instanceof Error ? e.message : "An error occurred while searching");
      } finally {
         setLoading(false);
      }
   };

   return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-4 sm:p-6 md:p-8">
         <div className="max-w-3xl mx-auto">
            <header className="text-center mb-8">
               <div className="inline-block bg-indigo-100 dark:bg-indigo-900/50 p-3 rounded-lg mb-4">
                  <BrainCircuit className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
               </div>
               <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-50">CME Symbol Finder AI</h1>
               <p className="text-gray-600 dark:text-gray-400 mt-2">
                  Your smart gateway to CME Group products. Just ask, and let AI find the symbol for you.
               </p>
            </header>

            <div className="bg-white dark:bg-gray-900/60 p-4 rounded-lg shadow-lg border border-gray-200 dark:border-gray-800">
               <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                     placeholder="e.g., 'crude oil options next month' or 'ES'"
                     value={query}
                     onChange={(e) => setQuery(e.target.value)}
                     onKeyPress={(e) => e.key === "Enter" && search()}
                     className="grow text-base h-12"
                     disabled={loading}
                  />
                  <Button onClick={() => search()} disabled={loading || !query.trim()} size="lg" className="h-12 px-6">
                     {loading ? (
                        <>
                           <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                           Searching...
                        </>
                     ) : (
                        <>
                           <Search className="w-5 h-5 mr-2" />
                           Search
                        </>
                     )}
                  </Button>
               </div>
               <div className="mt-4 text-center">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Or try an example:</p>
                  <div className="flex flex-wrap justify-center gap-2">
                     {exampleQueries.map((q) => (
                        <Badge
                           key={q}
                           variant="secondary"
                           className="cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-700"
                           onClick={() => handleExampleQuery(q)}
                        >
                           {q}
                        </Badge>
                     ))}
                  </div>
               </div>
            </div>

            <div className="mt-8">
               {error && (
                  <Card className="border-red-200 bg-red-50 dark:bg-red-950/20 text-center">
                     <CardContent className="pt-6 text-red-700 dark:text-red-400">
                        <p className="font-medium">Search Error</p>
                        <p className="text-sm mt-2">{error}</p>
                     </CardContent>
                  </Card>
               )}

               {aiResponse && (
                  <Card className="border-indigo-200 bg-indigo-50 dark:bg-indigo-950/20 mb-6">
                     <CardHeader>
                        <div className="flex items-center gap-2">
                           <BrainCircuit className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                           <CardTitle className="text-lg text-indigo-900 dark:text-indigo-100">AI Response</CardTitle>
                        </div>
                     </CardHeader>
                     <CardContent>
                        <div className="prose prose-sm dark:prose-invert max-w-none">
                           <div
                              className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap"
                              dangerouslySetInnerHTML={{
                                 __html: aiResponse
                                    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
                                    .replace(
                                       /\[(.*?)\]\((.*?)\)/g,
                                       '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-indigo-600 dark:text-indigo-400 hover:underline">$1</a>'
                                    )
                                    .replace(/\n/g, "<br>"),
                              }}
                           />
                        </div>
                     </CardContent>
                  </Card>
               )}

               {loading && (
                  <div className="space-y-4">
                     {[...Array(2)].map((_, i) => (
                        <Card key={i}>
                           <CardHeader>
                              <Skeleton className="h-8 w-32" />
                              <Skeleton className="h-4 w-2/3 mt-2" />
                           </CardHeader>
                           <CardContent className="space-y-2">
                              <Skeleton className="h-4 w-full" />
                              <Skeleton className="h-10 w-full mt-4" />
                           </CardContent>
                        </Card>
                     ))}
                  </div>
               )}

               {result && result.length > 0 && (
                  <div className="space-y-4">
                     {result.map((item, index) => (
                        <Card
                           key={index}
                           className="border-gray-200 dark:border-gray-800 shadow-md hover:shadow-lg transition-shadow"
                        >
                           <CardHeader>
                              <div className="flex justify-between items-start">
                                 <div>
                                    <CardTitle className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                                       {item.symbol}
                                    </CardTitle>
                                    <CardDescription className="mt-1 text-gray-600 dark:text-gray-400">
                                       {item.name}
                                    </CardDescription>
                                 </div>
                                 <Badge variant="outline">{item.globex}</Badge>
                              </div>
                           </CardHeader>

                           <CardContent>
                              {/* Product Information */}
                              {(item.sheet || item.productType) && (
                                 <div className="mb-4 flex gap-2 flex-wrap">
                                    {item.sheet && (
                                       <Badge variant="outline" className="text-xs">
                                          {item.sheet}
                                       </Badge>
                                    )}
                                    {item.productType && (
                                       <Badge variant="secondary" className="text-xs">
                                          {item.productType}
                                       </Badge>
                                    )}
                                 </div>
                              )}

                              {/* Financial Data Providers */}
                              <div className="mb-4">
                                 <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                                    Financial Data Providers
                                 </h4>
                                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                                    <div className="flex items-center">
                                       <span className="font-medium text-gray-700 dark:text-gray-300 w-28">
                                          Bloomberg:
                                       </span>
                                       <code className="font-mono bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-gray-800 dark:text-gray-200 text-xs">
                                          {item.bloomberg}
                                       </code>
                                    </div>
                                    {item.refinitiv && item.refinitiv !== "--" && (
                                       <div className="flex items-center">
                                          <span className="font-medium text-gray-700 dark:text-gray-300 w-28">
                                             Refinitiv:
                                          </span>
                                          <code className="font-mono bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-gray-800 dark:text-gray-200 text-xs">
                                             {item.refinitiv}
                                          </code>
                                       </div>
                                    )}
                                 </div>
                              </div>

                              {/* Trading Platforms */}
                              {(item.cqg ||
                                 item.dtn ||
                                 item.fidessa ||
                                 item.fisGlobal ||
                                 item.ionGroup ||
                                 item.itiviti ||
                                 item.tradingTechnologies ||
                                 item.velaTradingSystems) && (
                                 <div className="mb-4">
                                    <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                                       Trading Platform Codes
                                    </h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                                       {item.cqg && (
                                          <div className="flex items-center">
                                             <span className="font-medium text-gray-700 dark:text-gray-300 w-28">
                                                CQG:
                                             </span>
                                             <code className="font-mono bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-gray-800 dark:text-gray-200 text-xs">
                                                {item.cqg}
                                             </code>
                                          </div>
                                       )}
                                       {item.dtn && (
                                          <div className="flex items-center">
                                             <span className="font-medium text-gray-700 dark:text-gray-300 w-28">
                                                DTN:
                                             </span>
                                             <code className="font-mono bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-gray-800 dark:text-gray-200 text-xs">
                                                {item.dtn}
                                             </code>
                                          </div>
                                       )}
                                       {item.fidessa && (
                                          <div className="flex items-center">
                                             <span className="font-medium text-gray-700 dark:text-gray-300 w-28">
                                                Fidessa (ION):
                                             </span>
                                             <code className="font-mono bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-gray-800 dark:text-gray-200 text-xs">
                                                {item.fidessa}
                                             </code>
                                          </div>
                                       )}
                                       {item.fisGlobal && (
                                          <div className="flex items-center">
                                             <span className="font-medium text-gray-700 dark:text-gray-300 w-28">
                                                FIS Global:
                                             </span>
                                             <code className="font-mono bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-gray-800 dark:text-gray-200 text-xs">
                                                {item.fisGlobal}
                                             </code>
                                          </div>
                                       )}
                                       {item.ionGroup && (
                                          <div className="flex items-center">
                                             <span className="font-medium text-gray-700 dark:text-gray-300 w-28">
                                                ION Group:
                                             </span>
                                             <code className="font-mono bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-gray-800 dark:text-gray-200 text-xs">
                                                {item.ionGroup}
                                             </code>
                                          </div>
                                       )}
                                       {item.itiviti && (
                                          <div className="flex items-center">
                                             <span className="font-medium text-gray-700 dark:text-gray-300 w-28">
                                                Itiviti:
                                             </span>
                                             <code className="font-mono bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-gray-800 dark:text-gray-200 text-xs">
                                                {item.itiviti}
                                             </code>
                                          </div>
                                       )}
                                       {item.tradingTechnologies && (
                                          <div className="flex items-center">
                                             <span className="font-medium text-gray-700 dark:text-gray-300 w-28">
                                                Trading Tech:
                                             </span>
                                             <code className="font-mono bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-gray-800 dark:text-gray-200 text-xs">
                                                {item.tradingTechnologies}
                                             </code>
                                          </div>
                                       )}
                                       {item.velaTradingSystems && (
                                          <div className="flex items-center">
                                             <span className="font-medium text-gray-700 dark:text-gray-300 w-28">
                                                Vela:
                                             </span>
                                             <code className="font-mono bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-gray-800 dark:text-gray-200 text-xs">
                                                {item.velaTradingSystems}
                                             </code>
                                          </div>
                                       )}
                                    </div>
                                 </div>
                              )}

                              {/* Core Trading Venues */}
                              {item.clearport && (
                                 <div className="mb-4">
                                    <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                                       Additional Venues
                                    </h4>
                                    <div className="flex items-center text-sm">
                                       <span className="font-medium text-gray-700 dark:text-gray-300 w-28">
                                          Clearport:
                                       </span>
                                       <code className="font-mono bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-gray-800 dark:text-gray-200 text-xs">
                                          {item.clearport}
                                       </code>
                                    </div>
                                 </div>
                              )}

                              {item.tradeLink && (
                                 <a
                                    href={item.tradeLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex w-full items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white font-semibold rounded-md hover:bg-indigo-700 transition-colors shadow"
                                 >
                                    <ExternalLink className="w-4 h-4" />
                                    Trade on CME Group
                                 </a>
                              )}
                              {!item.tradeLink && (
                                 <a
                                    href={`https://www.cmegroup.com/search/?q=${encodeURIComponent(item.symbol || "")}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex w-full items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white font-semibold rounded-md hover:bg-indigo-700 transition-colors shadow"
                                 >
                                    <ExternalLink className="w-4 h-4" />
                                    Trade on CME Group
                                 </a>
                              )}
                           </CardContent>
                        </Card>
                     ))}
                  </div>
               )}

               {result && result.length === 0 && !loading && !error && (
                  <Card className="border-yellow-200 bg-yellow-50 dark:bg-yellow-950/20 text-center">
                     <CardContent className="pt-6 text-yellow-700 dark:text-yellow-400">
                        No results found. Try a different search term.
                     </CardContent>
                  </Card>
               )}
            </div>
         </div>
      </div>
   );
}
