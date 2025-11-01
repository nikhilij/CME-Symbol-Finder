# CME Symbol Finder AI

> AI-powered trading symbol search with comprehensive metadata for CME Group products

[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)
[![LangChain](https://img.shields.io/badge/LangChain-AI-green)](https://langchain.com/)

## 📸 Product Screenshot

![CME Symbol Finder AI](product.png)

## 🎯 What is This?

An intelligent search interface for CME Group futures and options contracts. Ask questions in natural language and get professional AI responses with comprehensive trading platform codes and metadata.

### Key Features

- 🤖 **AI-Powered Search**: "Find crude oil options expiring next month"
- 📊 **17+ Metadata Fields**: All trading platforms, venues, and data providers
- ⚡ **Optimized Performance**: In-memory caching, single LLM call
- 🔐 **Secure**: All secrets in environment variables
- 💼 **Production Ready**: Comprehensive error handling and validation

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Add your Pinecone and Azure OpenAI credentials

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 📚 Documentation

For complete documentation, see **[DOCUMENTATION.md](./DOCUMENTATION.md)**

Includes:

- Environment setup
- API endpoints
- Architecture details
- Security best practices
- Performance optimizations
- Testing guide

## 🔐 Environment Variables

Required variables in `.env`:

```env
PINECONE_API_KEY=your_pinecone_key
PINECONE_INDEX=cme-products
AZURE_OPENAI_API_KEY=your_azure_key
AZURE_OPENAI_INSTANCE_NAME=your_instance
AZURE_OPENAI_DEPLOYMENT_NAME=gpt-35-turbo
```

See [DOCUMENTATION.md](./DOCUMENTATION.md#environment-setup) for details.

## 🧪 Testing

```bash
# Run test script
.\test\test-agent-api.ps1
```

## 📁 Project Structure

```
src/
├── app/
│   ├── page.tsx              # Main UI
│   └── api/agent/route.ts    # AI agent endpoint
├── lib/
│   ├── agent.ts              # LangChain config
│   └── tools/searchCME.ts    # Search tool
scripts/
├── parse_xlsx.py             # Data parser
└── upload.py                 # Pinecone uploader
```

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: LangChain, Azure OpenAI (GPT-3.5-turbo)
- **Database**: Pinecone (vector search)
- **Data**: Python scripts for CME product data

## 📊 Supported Metadata

- Product classification (Category, Type)
- Trading venues (Globex, Clearport)
- Financial data providers (Bloomberg, Refinitiv)
- 8 trading platforms (CQG, DTN, Fidessa, FIS, ION, Itiviti, TT, Vela)
- Direct CME product links

## 🤝 Contributing

Contributions welcome! Please read [DOCUMENTATION.md](./DOCUMENTATION.md) first.

## 📄 License

MIT License

---

**Version**: 2.0  
**Status**: Production Ready ✅
