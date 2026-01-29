#!/bin/bash

echo "🧹 Iniciando limpeza do projeto..."

# Localizar e remover recursivamente todas as pastas node_modules
echo "📦 Removendo pastas node_modules..."
find . -name "node_modules" -type d -prune -exec rm -rf '{}' +

# Localizar e remover todas as pastas dist
echo "📁 Removendo pastas dist..."
find . -name "dist" -type d -prune -exec rm -rf '{}' +

# Localizar e remover a pasta .nx
echo "🔧 Removendo pasta .nx..."
find . -name ".nx" -type d -prune -exec rm -rf '{}' +

# Localizar e remover todos os arquivos bun.lock
echo "🔒 Removendo arquivos bun.lock..."
find . -name "bun.lock" -type f -delete

# Localizar e remover arquivos .collection.js na pasta docs/src/content
echo "📄 Removendo arquivos .collection.js..."
find ./docs/src/content -name "*.collection.js" -type f -delete

echo "✅ Limpeza concluída!"

# Instalar dependências na raiz
echo "📥 Instalando dependências na raiz..."
bun install

# Build do projeto na raiz
echo "🔨 Executando build na raiz..."
bun run build

# Instalar dependências na pasta docs
echo "📥 Instalando dependências na pasta docs..."
cd docs && bun install && cd ..

echo "🎉 Processo completo!"
