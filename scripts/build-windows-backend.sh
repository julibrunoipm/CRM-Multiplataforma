#!/usr/bin/env bash

set -euo pipefail

windows_cxx="${WINDOWS_CXX:-x86_64-w64-mingw32-g++}"
output_directory="packaging/electron/bin"

mkdir -p "$output_directory"

"$windows_cxx" \
  -std=c++17 \
  -O2 \
  -D_WIN32_WINNT=0x0A00 \
  -Ibackend/include \
  -Ibackend/vendor \
  backend/src/domain/Client.cpp \
  backend/src/domain/Opportunity.cpp \
  backend/src/domain/Role.cpp \
  backend/src/domain/SaleStatus.cpp \
  backend/src/domain/User.cpp \
  backend/src/repository/FileClientRepository.cpp \
  backend/src/repository/InMemoryClientRepository.cpp \
  backend/src/console/ConsoleApp.cpp \
  backend/src/web/WebServer.cpp \
  backend/src/main.cpp \
  -static \
  -lws2_32 \
  -o "$output_directory/crm_backend.exe"
