#!/bin/bash
cd "$(dirname "$0")"
echo "ProjectXSchool — Веб-админка (Next.js)"
echo "Запуск на http://localhost:3000"
if [ ! -d node_modules ]; then
  npm install
fi
npm run dev
