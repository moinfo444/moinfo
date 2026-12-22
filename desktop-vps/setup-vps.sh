#!/usr/bin/env bash
set -euo pipefail

echo "========================================="
echo "  moinfo Desktop/VPS - Setup Assistant   "
echo "========================================="

if ! command -v docker >/dev/null 2>&1; then
  echo "Docker غير مثبت. سيتم تثبيته الآن..."
  curl -fsSL https://get.docker.com | sh
fi

read -r -p "هل تريد تفعيل شهادة SSL/HTTPS مجانية تلقائية؟ (y/n) [n]: " USE_SSL
USE_SSL="${USE_SSL:-n}"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

if [[ "$USE_SSL" =~ ^[Yy]$ ]]; then
  read -r -p "أدخل اسم النطاق (مثال: ai.yourdomain.com): " MOINFO_DOMAIN
  if [[ -z "${MOINFO_DOMAIN}" ]]; then
    echo "لم يتم إدخال نطاق. سيتم التشغيل بدون SSL على المنفذ 8080."
    docker compose up -d
  else
    MOINFO_DOMAIN="$MOINFO_DOMAIN" docker compose --profile ssl up -d
    echo "تم التشغيل بنجاح! الرابط الآمن: https://${MOINFO_DOMAIN}"
    echo "رابط Ollama الداخلي عبر HTTPS: https://${MOINFO_DOMAIN}/ollama/v1"
  fi
else
  docker compose up -d
  echo "تم التشغيل بنجاح! افتح المتصفح على: http://<SERVER_IP>:8080/virtual-company/"
fi

read -r -p "اختر النموذج لتحميله (1=qwen2.5:7b | 2=qwen2.5-coder:14b | 3=llama3.2:3b) [1]: " MODEL_CHOICE
case "${MODEL_CHOICE:-1}" in
  2) MODEL="qwen2.5-coder:14b" ;;
  3) MODEL="llama3.2:3b" ;;
  *) MODEL="qwen2.5:7b" ;;
esac

echo "جارٍ تحميل النموذج: $MODEL ..."
docker exec -it moinfo-ollama-local ollama pull "$MODEL"
echo "اكتمل الإعداد بنجاح!"
