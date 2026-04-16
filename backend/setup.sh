#!/bin/bash

# Arc Reactor Companion - Quick Setup Script

set -e

echo "🚀 Arc Reactor Companion - Backend Setup"
echo "========================================="
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18 or later."
    exit 1
fi

echo "✓ Node.js version: $(node --version)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install
echo "✓ Dependencies installed"
echo ""

# Set up environment file
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "✓ .env file created (please fill in your credentials)"
    echo ""
    echo "Required credentials:"
    echo "  1. Vapi API Key (get from https://go.vapi.ai/signin)"
    echo "     Use code: vapixhackblr for \$30 credits"
    echo ""
    echo "  2. Qdrant instance"
    echo "     a) Local Docker: docker run -p 6333:6333 qdrant/qdrant:latest"
    echo "     b) Cloud: https://cloud.qdrant.io"
    echo ""
    echo "  3. LLM API Key (OpenAI or Anthropic)"
    echo "     - OpenAI: https://platform.openai.com/api-keys"
    echo "     - Anthropic: https://console.anthropic.com/account/keys"
    echo ""
    echo "Edit .env file with your credentials, then run: npm run dev"
else
    echo "✓ .env file already exists"
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "  1. Edit .env with your credentials"
echo "  2. Ensure Qdrant is running (use docker command above if needed)"
echo "  3. Run: npm run dev"
echo ""
echo "For more information, see README.md"
