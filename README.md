# 🛠️ Node.js Internals: Raw HTTP Server Architecture

> A deep-dive implementation of a backend server without frameworks. Built to demonstrate mastery of the Node.js Event Loop, Streams, Buffers, and Asynchronous I/O.

## 📖 Project Overview

Most developers start with frameworks like Express.js. This project takes a step back to engineer a server using only **Node.js core modules** (`http`, `fs`, `net`). 

The goal was to deconstruct how Node.js handles concurrency, memory management via streams, and the distinction between Network I/O (OS-handled) and File I/O (Thread Pool-handled).

## 🧠 Core Engineering Concepts Implemented

### 1. The Event Loop & Non-Blocking I/O
- **Concept:** Node.js runs on a single thread. Blocking this thread freezes the server.
- **Implementation:** The `/` route uses `fs.readFile` (asynchronous).
- **Proof:** The server logs `Starting...` then `End of route...` immediately, and handles the file reading in the background, proving the main thread never blocked.

### 2. Streams & Buffers (Memory Efficiency)
- **Concept:** Loading large payloads into RAM crashes servers.
- **Implementation:** The `POST /message` route does not wait for the full body. It listens to the `data` event, receiving `Buffer` chunks, and assembles them only when the `end` event fires.

### 3. Libuv Thread Pool vs. Kernel Async
- **Network I/O:** Handled by the OS Kernel (epoll/kqueue) - Infinite scalability.
- **File I/O:** Handled by the `libuv` thread pool (Default: 4 threads) - Limited scalability.
- **Architecture:** This project explicitly delegates file operations to the thread pool while keeping network listeners on the main event loop.

---

## 🚀 API Endpoints & Architecture

### 1. Read Data (GET `/`)
* **Mechanism:** Asynchronous File Read.
* **Status Code:** `200 OK` (Success) or `500 Internal Server Error`.
* **Flow:** Request -> Main Thread -> Libuv Worker Thread -> Callback -> Response.

### 2. Create Log (GET `/create`)
* **Mechanism:** Asynchronous File Write.
* **Status Code:** `201 Created`.
* **Description:** Generates a timestamped log entry and writes it to disk.

### 3. Stream Data (POST `/message`)
* **Mechanism:** Readable Stream processing.
* **Status Code:** `200 OK`.
* **Description:** Accepts raw text/JSON, buffers the chunks, converts binary to string, and persists to disk.

### 4. Error Handling
* **404 Not Found:** Implemented for any undefined routes.
* **500 Server Error:** Implemented for file permission/disk errors.

---

## 🛠️ How to Run

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>