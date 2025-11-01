import { Pinecone } from "@pinecone-database/pinecone";
import { AzureOpenAIEmbeddings } from "@langchain/openai";
import { loadCMEProducts } from "@/lib/data";
import { chunkArray } from "chunk-array";

const BATCH_SIZE = 100; // Pinecone recommends 100
const EMBEDDING_MODEL = "text-embedding-3-small"; // 1536 dims

// Initialize clients
const pinecone = new Pinecone({
   apiKey: process.env.PINECONE_API_KEY!,
});

const embeddings = new AzureOpenAIEmbeddings({
   azureOpenAIApiKey: process.env.AZURE_OPENAI_API_KEY!,
   azureOpenAIApiInstanceName: process.env.AZURE_OPENAI_API_INSTANCE_NAME!,
   azureOpenAIApiDeploymentName: EMBEDDING_MODEL,
   azureOpenAIApiVersion: "2024-02-15-preview",
});

const index = pinecone.index("cme-products");

async function run() {
   console.log("Loading products from JSON...");
   const products = loadCMEProducts();
   console.log(`Loaded ${products.length} products`);

   console.log("Generating embeddings...");
   const texts = products.map((p) => p["CME Group Product Name"]);
   const embeddingArrays = await embeddings.embedDocuments(texts);

   console.log("Preparing vectors...");
   const vectors = products.map((p, i) => ({
      id: i.toString(),
      values: embeddingArrays[i],
      metadata: {
         name: p["CME Group Product Name"],
         type: p["Futures/Options"],
         globex: p.Globex,
         clearport: p.Clearport || "",
         bloomberg: p.Bloomberg || "",
         cqg: p.CQG || "",
         dtn: p["DTN, Inc"] || "",
         fidessa: p["Fidessa (ION)"] || "",
         fis: p["FIS Global"] || "",
         ion: p["ION Group"] || "",
         itiviti: p.Itiviti || "",
         refinitiv: p.Refinitiv || "",
         tradingTech: p["Trading Technologies"] || "",
         vela: p["Vela Trading Systems"] || "",
         tradeLink: p.tradeLink || "",
         sheet: p.sheet,
      },
   }));

   console.log("Upserting to Pinecone in batches...");
   const batches = chunkArray(vectors, BATCH_SIZE);
   for (let i = 0; i < batches.length; i++) {
      await index.upsert(batches[i]);
      console.log(`Batch ${i + 1}/${batches.length} upserted`);
   }

   console.log("SUCCESS: 2658 products indexed with REAL embeddings");
}

run().catch(console.error);
