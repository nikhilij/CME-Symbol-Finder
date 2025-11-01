from openai import AzureOpenAI
from pinecone import Pinecone
import os
from dotenv import load_dotenv

load_dotenv()

PINECONE_KEY = os.getenv("PINECONE_API_KEY")
AZURE_KEY = os.getenv("AZURE_OPENAI_KEY")
AZURE_ENDPOINT = os.getenv("AZURE_ENDPOINT")
EMBEDDING_MODEL = "text-embedding-3-small"

pc = Pinecone(api_key=PINECONE_KEY)
index = pc.Index("cme-products")

client = AzureOpenAI(
    api_key=AZURE_KEY, api_version="2024-02-15-preview", azure_endpoint=AZURE_ENDPOINT
)


# === Search Function ===
def search_cme(query, product_type="Options", top_k=1):
    # 1. Embed query
    emb = client.embeddings.create(input=query, model=EMBEDDING_MODEL).data[0].embedding

    # 2. Search Pinecone
    results = index.query(
        vector=emb,
        top_k=top_k,
        filter={"type": {"$eq": product_type}},
        include_metadata=True,
    )

    if not results.matches:
        return "No match found"

    match = results.matches[0].metadata
    globex = match["globex"]

    # 3. Expiry: "next month" = Dec 2025
    from datetime import datetime

    now = datetime.now()
    next_month = now.month % 12 + 1
    year = now.year if now.month < 12 else now.year + 1
    month_code = "FGHJKMNQUVXZ"[next_month - 1]
    symbol = f"{globex}{month_code}{str(year)[-2:]}"

    return {
        "symbol": symbol,
        "name": match["name"],
        "globex": globex,
        "bloomberg": match.get("bloomberg", f"{symbol} <Comdty>"),
        "tradeLink": match["tradeLink"],
    }


# === TEST ===
print(search_cme("crude oil options next month"))
