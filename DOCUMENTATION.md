# CME Symbol Finder AI - Complete Documentation

> **AI-Powered Trading Symbol Search with Comprehensive Metadata**  
> Natural language queries → Professional AI responses → All 17+ metadata fields

---

## 📋 Table of Contents

1. [Quick Start](#quick-start)
2. [Features](#features)
3. [Architecture](#architecture)
4. [API Endpoints](#api-endpoints)
5. [Environment Setup](#environment-setup)
6. [Data Management](#data-management)
7. [Security](#security)
8. [Performance Optimizations](#performance-optimizations)
9. [Testing](#testing)

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Python 3.8+ (for data upload scripts)
- Pinecone account (vector database)
- Azure OpenAI account

### Installation

```bash
# Install dependencies
npm install

# Install Python dependencies for scripts
pip install -r requirements.txt

# Set up environment variables
cp .env.example .env
# Edit .env with your keys
```

### Environment Variables

Create a `.env` file:

```env
# Pinecone Configuration
PINECONE_API_KEY=your_pinecone_api_key
PINECONE_INDEX=cme-products

# Azure OpenAI Configuration
AZURE_OPENAI_API_KEY=your_azure_openai_key
AZURE_OPENAI_INSTANCE_NAME=your_instance_name
AZURE_OPENAI_DEPLOYMENT_NAME=gpt-35-turbo
AZURE_OPENAI_API_VERSION=2024-02-15-preview

# For embeddings
AZURE_OPENAI_KEY=your_azure_openai_key
AZURE_ENDPOINT=https://your-instance.openai.azure.com/
```

### Run the Application

```bash
npm run dev
# Open http://localhost:3000
```

---

## ✨ Features

### 🤖 AI-Powered Search

- **Natural language queries**: "Find crude oil options expiring next month"
- **Intelligent parameter extraction**: Automatic asset, type, and expiry detection
- **Professional AI responses**: Markdown-formatted, comprehensive explanations

### 📊 Comprehensive Metadata (17+ Fields)

- **Product Classification**: Sheet, CME Product Name, Product Type
- **Core Trading Venues**: Globex, Clearport
- **Financial Data Providers**: Bloomberg, Refinitiv
- **Trading Platform Codes (8 platforms)**:
   - CQG
   - DTN Inc
   - Fidessa (ION)
   - FIS Global
   - ION Group
   - Itiviti
   - Trading Technologies
   - Vela Trading Systems

### ⚡ Performance Features

- **In-memory caching**: 5-minute TTL for repeated queries
- **Single LLM call**: Optimized from 2 calls to 1
- **Regex-based extraction**: Fast parameter parsing
- **Response streaming**: Future-ready architecture

---

## 🏗️ Architecture

### Tech Stack

**Frontend:**

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui components

**Backend:**

- Next.js API Routes
- LangChain (AI framework)
- Azure OpenAI (GPT-3.5-turbo)
- Pinecone (vector database)

**Data Processing:**

- Python scripts for Excel parsing
- OpenAI embeddings (text-embedding-3-small)

### Project Structure

```
a1/
├── src/
│   ├── app/
│   │   ├── page.tsx                 # Main UI
│   │   ├── layout.tsx               # App layout
│   │   └── api/
│   │       ├── agent/route.ts       # AI agent endpoint
│   │       └── search/route.ts      # Direct search endpoint
│   ├── components/ui/               # shadcn components
│   └── lib/
│       ├── agent.ts                 # LangChain agent config
│       ├── tools/
│       │   └── searchCME.ts         # Search tool
│       └── utils/
│           └── cme-utils.ts         # Utilities
├── data/
│   └── cme-products-full.json       # CME products data
├── scripts/
│   ├── parse_xlsx.py                # Excel to JSON parser
│   └── upload.py                    # Pinecone uploader
├── test/
│   └── test-agent-api.ps1          # API testing script
└── .env                             # Environment variables
```

---

## 🌐 API Endpoints

### POST `/api/agent`

AI-powered natural language search with comprehensive responses.

**Request:**

```json
{
   "query": "Find crude oil options expiring next month"
}
```

**Response:**

```json
{
  "query": "Find crude oil options expiring next month",
  "response": "I found a Crude Oil option expiring next month with the symbol **LOZ25**...",
  "metadata": {
    "symbol": "LOZ25",
    "name": "Crude Oil Option",
    "sheet": "Energy",
    "globex": "LO",
    "clearport": "LO",
    "bloomberg": "CL <Comdty> OMON",
    "cqg": "CLE",
    "dtn": "QCL",
    "tradeLink": "http://www.cmegroup.com/...",
    ...
  },
  "timestamp": "2025-11-01T...",
  "cached": false
}
```

**Response Headers:**

- `X-Cache`: `HIT` or `MISS`
- `Cache-Control`: `private, max-age=300`

### POST `/api/search`

Direct search endpoint (programmatic access).

**Request:**

```json
{
   "query": "gold",
   "type": "Options",
   "monthsAhead": 3
}
```

---

## 🔐 Security

### ✅ Security Measures Implemented

1. **No Hardcoded Secrets**: All API keys use `process.env.*`
2. **`.env` in `.gitignore`**: Credentials never committed
3. **Environment Variables Only**: All sensitive data from `.env`
4. **Fixed Security Issues**:
   - ✅ Removed hardcoded Pinecone keys from Python scripts
   - ✅ Removed hardcoded Azure OpenAI keys
   - ✅ Updated all scripts to use `dotenv`

### Python Scripts Security

All Python scripts now use environment variables:

```python
from dotenv import load_dotenv
import os

load_dotenv()
PINECONE_KEY = os.getenv("PINECONE_API_KEY")
AZURE_KEY = os.getenv("AZURE_OPENAI_KEY")
```

---

## ⚡ Performance Optimizations

### 1. In-Memory Caching

- Cache duration: 5 minutes
- Max cache size: 100 entries
- Automatic cleanup of old entries
- **Speed improvement**: Instant response for cached queries

### 2. Single LLM Call

- **Before**: 2 LLM calls (extract params → format response)
- **After**: 1 LLM call (combined operation)
- **Speed improvement**: ~50% faster

### 3. Regex-Based Parameter Extraction

- Fast pattern matching for common queries
- Fallback to full query if patterns don't match
- **Speed improvement**: Near-instant parameter extraction

### 4. Token Limits

- `maxTokens: 1000` for faster responses
- `timeout: 30000` (30 seconds)

---

## 🧪 Testing

### Test Script

Use the PowerShell test script:

```powershell
.\test\test-agent-api.ps1
```

**Test Examples:**

1. Health check (GET /api/agent)
2. Crude oil options query
3. Gold futures query
4. Natural gas futures query

### Manual Testing

```bash
# Start dev server
npm run dev

# Test queries in UI
- "Find crude oil options expiring next month"
- "Dated Brent Daily Futures"
- "Gold futures in December"
- "E-mini S&P 500"
```

---

## 📊 Data Management

### Upload Data to Pinecone

```bash
# Parse Excel to JSON (if needed)
python scripts/parse_xlsx.py

# Upload to Pinecone
python scripts/upload.py
```

### Data Schema

Each product includes:

- `name`: Product name
- `type`: "Futures" or "Options"
- `globex`: Globex code
- `Clearport`: Clearport code
- `sheet`: Product category (Energy, Metals, etc.)
- `CME Group Product Name`: Official name
- `Futures/Options`: Product type
- `bloomberg`: Bloomberg terminal code
- `Refinitiv`: Refinitiv code
- **8 trading platform codes**: CQG, DTN, Fidessa, FIS, ION, Itiviti, TT, Vela
- `tradeLink`: Direct CME product page URL

---

## 🎨 UI Features

### AI Response Display

- Markdown formatting with bold symbols
- Clickable links to CME product pages
- Organized sections (Product Details, Trading Codes, etc.)
- Professional indigo-themed card

### Metadata Display

- Comprehensive product information
- All 17+ fields organized by category
- Badge indicators for product type and category
- "Trade on CME Group" button with direct link

### User Experience

- Example queries for quick start
- Loading skeletons during search
- Error messages with helpful suggestions
- Responsive design (mobile-friendly)

---

## 🔄 System Prompt

The AI agent uses a comprehensive system prompt that instructs it to:

1. **Be Professional**: Clear, detailed responses
2. **Structure Responses**: Organized sections with headers
3. **Include All Metadata**: 17+ fields in formatted output
4. **Use Markdown**: Bold symbols, bullet points, links
5. **Handle Errors Gracefully**: Suggest alternatives

**Example AI Response Format:**

```markdown
I found a Crude Oil option expiring next month with the symbol **LOZ25**.

**Product Details:**

- **Symbol:** LOZ25
- **Name:** Crude Oil Option
- **Category:** Energy
- **Type:** Options

**Trading Venue Codes:**

- Globex: LO
- Clearport: LO

**Trading Platform Codes:**

- CQG: CLE
- DTN Inc: QCL
- Trading Technologies: LO

You can find more details and trade using the [CME Group product page](http://...).
```

---

## 📝 Development Notes

### Adding New Features

1. **New metadata field**: Update `ToolResult` interface in `searchCME.ts`
2. **UI changes**: Modify `src/app/page.tsx`
3. **System prompt updates**: Edit `SYSTEM_PROMPT` in `src/lib/agent.ts`

### Troubleshooting

**Slow responses?**

- Check cache hit rate in response headers (`X-Cache`)
- Monitor LLM call times in console logs
- Verify network latency to Azure OpenAI

**No results found?**

- Verify Pinecone index has data: `python scripts/upload.py`
- Check environment variables are set correctly
- Test with simple queries first (e.g., "crude oil")

---

## 📄 License

MIT License - See LICENSE file for details

---

## 🙏 Acknowledgments

- CME Group for comprehensive product data
- Pinecone for vector database
- Azure OpenAI for AI capabilities
- LangChain for AI framework

---

**Version**: 2.0  
**Last Updated**: November 1, 2025  
**Status**: Production Ready ✅
