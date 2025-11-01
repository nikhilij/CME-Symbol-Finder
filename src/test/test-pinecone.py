from pinecone import Pinecone
import os
from dotenv import load_dotenv

load_dotenv()
pc = Pinecone(api_key=os.getenv("PINECONE_API_KEY"))

index_name = "cme-products"
dimension = 1536
metric = "cosine"

if index_name not in pc.list_indexes().names():
    print(f"Creating index: {index_name}...")
    pc.create_index(
        name=index_name,
        dimension=dimension,
        metric=metric,
        spec={"serverless": {"cloud": "aws", "region": "us-east-1"}},
    )
    print("Index created! (Takes ~30 seconds to be ready)")
else:
    print(f"Index '{index_name}' already exists.")

print("Done.")
