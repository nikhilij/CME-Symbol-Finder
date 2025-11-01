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
AZURE_OPENAI_KEY = os.environ.get("AZURE_OPENAI_API_KEY")
AZURE_ENDPOINT = os.environ.get("AZURE_OPENAI_ENDPOINT")
DEPLOYMENT_NAME = "text-embedding-3-small"

# Validate required environment variables
required_vars = ["PINECONE_API_KEY", "AZURE_OPENAI_API_KEY", "AZURE_OPENAI_ENDPOINT"]
missing_vars = [var for var in required_vars if not os.environ.get(var)]
if missing_vars:
    raise ValueError(
        f"Missing required environment variables: {', '.join(missing_vars)}. Please set them in your .env file."
    )

print(f"Using deployment: {DEPLOYMENT_NAME}")
print(f"Azure endpoint: {AZURE_ENDPOINT}")

# === Initialize Clients ===
pc = Pinecone(api_key=PINECONE_API_KEY)
index = pc.Index("cme-products")

client = AzureOpenAI(
    api_key=AZURE_OPENAI_KEY,
    api_version="2024-02-15-preview",
    azure_endpoint=AZURE_ENDPOINT,
)

# === Load Data ===
print("Loading cme-products-full.json...")
with open("data/cme-products-full.json", "r", encoding="utf-8") as f:
    products = json.load(f)

print(f"Loaded {len(products)} products")

# === Batch Upload ===
BATCH_SIZE = 50
total = len(products)

print("Uploading to Pinecone...")

for i in tqdm(range(0, total, BATCH_SIZE)):
    batch = products[i : i + BATCH_SIZE]

    # Prepare texts for embedding
    texts = [p["CME Group Product Name"] for p in batch]

    # Get embeddings
    response = client.embeddings.create(input=texts, model=DEPLOYMENT_NAME)
    embeddings = [e.embedding for e in response.data]

    # Prepare vectors
    vectors = []
    for j, (p, emb) in enumerate(zip(batch, embeddings)):
        vectors.append(
            {
                "id": str(i + j),
                "values": emb,
                "metadata": {
                    "name": p["CME Group Product Name"],
                    "type": p["Futures/Options"],
                    "globex": p["Globex"],
                    "tradeLink": p["tradeLink"],
                    "bloomberg": p.get("Bloomberg", ""),
                    "cqg": p.get("CQG", ""),
                    "dtn": p.get("DTN, Inc", ""),
                    "refinitiv": p.get("Refinitiv", ""),
                    "sheet": p["sheet"],
                },
            }
        )

    # Upload batch
    index.upsert(vectors=vectors)

    time.sleep(0.1)  # Be gentle

print("UPLOAD COMPLETE! All 2658 products indexed.")
