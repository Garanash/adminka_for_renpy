#!/bin/bash
# ProjectXSchool — Автоматическая установка Ren'Py и запуск игры
# Дважды кликни по файлу или запусти из терминала: ./install_and_run.command

set -e
cd "$(dirname "$0")"
PROJECT_DIR="$(pwd)"
RENPY_VERSION="8.5.2"
RENPY_URL="https://www.renpy.org/dl/${RENPY_VERSION}/renpy-${RENPY_VERSION}-sdk.tar.bz2"
RENPY_DIR="${PROJECT_DIR}/renpy-sdk"

echo "=========================================="
echo "  ProjectXSchool — Академия Отношений"
echo "=========================================="
echo ""

RENPY_EXTRACTED="${PROJECT_DIR}/renpy-${RENPY_VERSION}-sdk"
if [ -f "${RENPY_EXTRACTED}/renpy.sh" ] && [ ! -f "${RENPY_DIR}/renpy.sh" ]; then
    [ -d "${RENPY_DIR}" ] && rm -rf "${RENPY_DIR}"
    mv "${RENPY_EXTRACTED}" "${RENPY_DIR}"
fi

if [ ! -f "${RENPY_DIR}/renpy.sh" ]; then
    echo "Ren'Py не найден. Скачиваю SDK (~146 МБ)..."
    
    if command -v curl &> /dev/null; then
        curl -L -o "${PROJECT_DIR}/renpy-sdk.tar.bz2" "${RENPY_URL}"
    elif command -v wget &> /dev/null; then
        wget -O "${PROJECT_DIR}/renpy-sdk.tar.bz2" "${RENPY_URL}"
    else
        echo "Ошибка: нужен curl или wget. Установи Xcode Command Line Tools: xcode-select --install"
        exit 1
    fi
    
    echo "Распаковываю..."
    tar -xjf "${PROJECT_DIR}/renpy-sdk.tar.bz2" -C "${PROJECT_DIR}"
    RENPY_EXTRACTED="${PROJECT_DIR}/renpy-${RENPY_VERSION}-sdk"
    
    if [ -d "${RENPY_EXTRACTED}" ]; then
        [ -d "${RENPY_DIR}" ] && rm -rf "${RENPY_DIR}"
        mv "${RENPY_EXTRACTED}" "${RENPY_DIR}"
    fi
    
    rm -f "${PROJECT_DIR}/renpy-sdk.tar.bz2"
    echo "Ren'Py установлен."
else
    echo "Ren'Py найден."
fi

if [ -f "${RENPY_DIR}/renpy.sh" ]; then
    echo ""
    echo "Запускаю игру..."
    "${RENPY_DIR}/renpy.sh" "${PROJECT_DIR}" run
else
    echo "Ошибка: renpy.sh не найден. Скачай Ren'Py вручную с https://www.renpy.org"
    echo "Создай папку renpy-sdk рядом с game/ и помести туда содержимое SDK."
    exit 1
fi
