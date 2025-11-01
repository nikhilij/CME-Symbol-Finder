import * as fs from "fs";
import * as path from "path";

export interface CMEProduct {
   sheet: string;
   "CME Group Product Name": string;
   "Futures/Options": string;
   Globex: string;
   Clearport?: string;
   Bloomberg?: string;
   CQG?: string;
   "DTN, Inc"?: string;
   "Fidessa (ION)"?: string;
   "FIS Global"?: string;
   "ION Group"?: string;
   Itiviti?: string;
   Refinitiv?: string;
   "Trading Technologies"?: string;
   "Vela Trading Systems"?: string;
}

let cache: CMEProduct[] = [];

export function loadCMEProducts(): CMEProduct[] {
   if (cache.length > 0) return cache;
   const file = path.join(process.cwd(), "data", "cme-products-full.json");
   cache = JSON.parse(fs.readFileSync(file, "utf-8"));
   return cache;
}
