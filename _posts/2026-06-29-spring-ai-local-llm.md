---
title: "用 Spring AI 串接地端大型語言模型"
description: "Java 21 加 Spring Boot，接上 llama.cpp 伺服器並做 RAG，讓資料不必離開自己的機器。"
categories: [地端 AI]
tags: [Spring AI, Java, RAG]
cover: "llama.cpp"
color: pine
featured: true
source: https://github.com/Hao105/SpringAiDemo
---

## 專案版本
- **Java:** 21
- **Spring Boot:** 4.1.0
- **Spring AI:** 2.0.0

## 專案描述
本專案提供了一個現代化的 AI 應用基礎框架，旨在協助開發者將地端 (On-Premise) 部署的大型語言模型 (LLM) 快速且安全地整合到企業內部系統中。透過 **Java 21**、**Spring Boot 4.1.0** 與 **Spring AI 2.0.0**，我們建立了一個穩定且可擴展的中介層。此框架不僅提供基本的對話串接功能，更進階結合了檢索增強生成 (RAG) 技術，讓 AI 能基於企業專屬文件提供精準回答，是打造高隱私保護 AI 微服務的絕佳起點。

## 系統架構
```mermaid
graph TD
    Client[Client / 前端應用] -->|HTTP REST API| SpringBoot[Spring Boot 應用程式]
    
    subgraph 核心服務層
        SpringBoot --> SpringAI[Spring AI 模組]
        SpringAI <-->|查詢向量| VectorStore[(Vector Store)]
        SpringAI <-->|載入文本| LocalDocs["本地文件 (RAG)"]
    end
    
    SpringAI <-->|OpenAI 相容 API| LocalLLM[地端 LLM 伺服器 llama-server]
```

## 為什麼不只用 Web UI？(核心價值)
市面上已有許多現成的 AI 網頁介面 (如 Open WebUI)，但本專案使用 **Spring AI** 作為企業級應用編排框架 (Orchestration Framework)，能提供以下 Web UI 無法輕易達成的進階能力：

1. **RAG (檢索增強生成)：** 可以讀取企業內部的 PDF/Word/文字檔，透過向量資料庫進行語義搜尋，讓 AI 根據公司機密文件精準回答問題，而非瞎掰。
2. **模型無痛抽換 (Model Agnostic)：** 程式碼只需寫一次。未來若想從地端模型切換到雲端的 OpenAI GPT-4 或 Google Vertex AI，只需修改設定檔，不需改寫任何商業邏輯。
3. **結構化輸出 (Structured Output)：** 能夠強制 AI 回傳標準的 JSON 格式，並自動轉換成 Java Object，方便程式自動化處理與串接，而非只能處理純文字對話。
4. **工具/函式呼叫 (Function Calling)：** 可讓 AI 主動呼叫您寫好的 Java 程式 (例如：查詢資料庫庫存、呼叫外部即時天氣 API)，將 AI 轉變為能執行動作的代理人 (Agent)。
5. **企業級生態系整合：** 完美結合 Spring Security (權限控管)、Spring Cache (快取)、並可輕易封裝成微服務 (Microservices) 提供前端或內部系統穩定呼叫。

## 當前設定模型
專案預設串接使用 `llama-server` 運行的 `.gguf` 模型。
* **模型名稱:** `gemma-4-12b-it-Q4_K_M.gguf`
* **API 提供者:** 相容於 OpenAI API 格式的本地端伺服器 (預設在 `localhost:8080`)


## 使用方法

### 前置作業
1. 確認您的電腦已安裝 [Java 21](https://adoptium.net/zh-TW/)。
2. 準備您的 `.gguf` 模型檔案（例如 `gemma-4-12b-it-Q4_K_M.gguf`）。
3. 啟動您的本地端模型伺服器（使用 Docker 搭配 CUDA 支援）：
   ```bash
   # 啟動 llama.cpp 伺服器，開啟 GPU 加速、embeddings 支援與大上下文視窗
   docker run -d --name llama-server-java --gpus all -v /d/gemma4:/models -p 8080:8080 ghcr.io/ggml-org/llama.cpp:server-cuda -m /models/gemma-4-12b-it-Q4_K_M.gguf -c 65536 --host 0.0.0.0 -ngl 25 --embeddings --pooling mean
   ```

### 啟動 Spring Boot 應用程式
為避免與 `llama-server` 的 8080 port 發生衝突，可在 `application.properties` 加上 `server.port=8081`。

在專案根目錄執行以下指令啟動專案：
```powershell
.\mvnw spring-boot:run
```

### 測試 API 端點

**1. 基本聊天測試 (`/chat`)**
```bash
curl "http://localhost:8081/chat?message=你好，請做個簡單的自我介紹"
```

**2. RAG 本地文件讀取測試 (`/rag`)**
系統會讀取專案內預載的 `company-policy.txt`，並根據該文件回答您的問題：
```bash
curl "http://localhost:8081/rag?message=請問公司的請假規定是什麼？"
```
