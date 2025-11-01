"""
Enhanced Upload Script for CME Products with Full Metadata
Uploads ALL 17 metadata fields to Pinecone for comprehensive trading platform support
"""

import json
import time
import os
from openai import AzureOpenAI
from pinecone import Pinecone
from tqdm import tqdm
import dotenv

dotenv.load_dotenv()

# === YOUR CONFIG ===
PINECONE_API_KEY = os.environ.get("PINECONE_API_KEY")
AZURE_OPENAI_KEY = os.environ.get("AZURE_OPENAI_KEY") or os.environ.get(
    "AZURE_OPENAI_API_KEY"
)
AZURE_ENDPOINT = os.environ.get("AZURE_ENDPOINT") or os.environ.get(
    "AZURE_OPENAI_ENDPOINT"
)
DEPLOYMENT_NAME = "text-embedding-3-small"

# Validate required environment variables
if not all([PINECONE_API_KEY, AZURE_OPENAI_KEY, AZURE_ENDPOINT]):
    missing = []
    if not PINECONE_API_KEY:
        missing.append("PINECONE_API_KEY")
    if not AZURE_OPENAI_KEY:
        missing.append("AZURE_OPENAI_KEY or AZURE_OPENAI_API_KEY")
    if not AZURE_ENDPOINT:
        missing.append("AZURE_ENDPOINT or AZURE_OPENAI_ENDPOINT")
    raise ValueError(f"Missing required environment variables: {', '.join(missing)}")

print(f"✅ Using deployment: {DEPLOYMENT_NAME}")
print(f"✅ Azure endpoint: {AZURE_ENDPOINT}")

# === Initialize Clients ===
pc = Pinecone(api_key=PINECONE_API_KEY)
index = pc.Index("cme-products")

client = AzureOpenAI(
    api_key=AZURE_OPENAI_KEY,
    api_version="2024-02-15-preview",
    azure_endpoint=AZURE_ENDPOINT,
)

# === Load Data ===
print("\n📂 Loading cme-products-full.json...")
with open("data/cme-products-full.json", "r", encoding="utf-8") as f:
    products = json.load(f)

print(f"✅ Loaded {len(products)} products")

# === Batch Upload with ALL Metadata Fields ===
BATCH_SIZE = 50
total = len(products)

print(f"\n🚀 Uploading to Pinecone with FULL metadata (17+ fields)...")
print(f"   Batch size: {BATCH_SIZE}")
print(f"   Total batches: {(total + BATCH_SIZE - 1) // BATCH_SIZE}")

for i in tqdm(range(0, total, BATCH_SIZE), desc="Uploading batches"):
    batch = products[i : i + BATCH_SIZE]

    # Prepare texts for embedding (use CME Group Product Name for better semantic search)
    texts = [p["CME Group Product Name"] for p in batch]

    # Get embeddings
    response = client.embeddings.create(input=texts, model=DEPLOYMENT_NAME)
    embeddings = [e.embedding for e in response.data]

    # Prepare vectors with COMPLETE metadata
    vectors = []
    for j, (p, emb) in enumerate(zip(batch, embeddings)):
        # Create comprehensive metadata with ALL fields from JSON
        metadata = {
            # Basic information
            "name": p["CME Group Product Name"],
            "globex": p["Globex"],
            "sheet": p.get("sheet", ""),
            "type": p.get("Futures/Options", ""),
            "tradeLink": p.get("tradeLink", ""),
            # Core trading venues
            "Clearport": p.get("Clearport", ""),
            # Financial data providers
            "bloomberg": p.get("Bloomberg", ""),
            "refinitiv": p.get("Refinitiv", ""),
            # Trading platforms (all 8)
            "CQG": p.get("CQG", ""),
            "DTN, Inc": p.get("DTN, Inc", ""),
            "Fidessa (ION)": p.get("Fidessa (ION)", ""),
            "FIS Global": p.get("FIS Global", ""),
            "ION Group": p.get("ION Group", ""),
            "Itiviti": p.get("Itiviti", ""),
            "Trading Technologies": p.get("Trading Technologies", ""),
            "Vela Trading Systems": p.get("Vela Trading Systems", ""),
            # Additional product information
            "CME Group Product Name": p["CME Group Product Name"],
            "Futures/Options": p.get("Futures/Options", ""),
        }

        vectors.append(
            {
                "id": str(i + j),
                "values": emb,
                "metadata": metadata,
            }
        )

    # Upload batch
    index.upsert(vectors=vectors)
    time.sleep(0.1)  # Rate limiting

print(f"\n✅ UPLOAD COMPLETE!")
print(f"   Total products indexed: {total}")
print(f"   Metadata fields per product: 17+")
print(f"\n📊 Enhanced metadata includes:")
print(f"   ✅ Product classification (sheet, type, CME name)")
print(f"   ✅ Core venues (Globex, Clearport)")
print(f"   ✅ Financial data providers (Bloomberg, Refinitiv)")
print(f"   ✅ 8 trading platforms:")
print(f"      - CQG")
print(f"      - DTN Inc")
print(f"      - Fidessa (ION)")
print(f"      - FIS Global")
print(f"      - ION Group")
print(f"      - Itiviti")
print(f"      - Trading Technologies")
print(f"      - Vela Trading Systems")
print(f"\n🎉 Your CME Symbol Finder now has comprehensive trading platform coverage!")
