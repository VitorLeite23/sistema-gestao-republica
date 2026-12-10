@echo off
echo Iniciando Sistema de Gestao da Republica Monasterio...
docker compose up -d
cd backend
if not exist .env (
  echo DATABASE_URL="postgresql://republica:republica123@localhost:5440/republica?schema=public"> .env
  echo JWT_SECRET="chave_republica_monasterio">> .env
  echo PORT=3001>> .env
  echo MULTA_VALOR_BASE=15>> .env
  echo MULTA_ACRESCIMO_PERCENTUAL=0.25>> .env
)
call npm install
call npx prisma generate
call npx prisma db push
start "Backend Republica" cmd /k "npm start"
cd ..\frontend
call npm install
start "Frontend Republica" cmd /k "npm run dev"
echo Sistema iniciado! Acesse http://localhost:5173