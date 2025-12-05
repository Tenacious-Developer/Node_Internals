/**
 * ------------------------------------------------------------------
 * NODE.JS RAW SERVER ARCHITECTURE REFERENCE
 * ------------------------------------------------------------------
 * Concepts Covered:
 * 1. HTTP Protocol & Headers
 * 2. Event Loop (Non-blocking I/O)
 * 3. libuv Thread Pool (File System)
 * 4. Streams & Buffers (Data flow)
 * 5. Routing & Status Codes
 */

// Import the built-in modules
// 'http' -> Wraps TCP/IP (net module) to handle Request/Response cycles
const http = require('http'); 
// 'fs'   -> Handles File I/O (Uses libuv Thread Pool for async work)
const fs = require('fs');

// Create the Server
// The callback function runs EVERY time a request hits the server.
const server = http.createServer((req, res) => {

    // --------------------------------------------------------------
    // 1. INSPECTING METADATA (Headers & Methods)
    // --------------------------------------------------------------
    // 'req' is a Readable Stream containing metadata about the request
    console.log('---------------------------------');
    console.log('Method:', req.method); // GET, POST, etc.
    console.log('User-Agent:', req.headers['user-agent']); // Who is asking? (Chrome, Postman, etc.)

    // --------------------------------------------------------------
    // 2. ROUTING LOGIC
    // --------------------------------------------------------------
    
    // ROUTE 1: READ FILE (Demonstrates Non-Blocking I/O)
    if (req.url === '/') {
        
        // CONCEPT: The Event Loop
        // Observe the order of logs: 1 -> 3 -> 2
        console.log('1. Starting to read file...');

        // This operation is offloaded to the 'libuv' Thread Pool.
        // The main thread continues immediately to log #3.
        fs.readFile('data.txt', 'utf8', (err, data) => {
            
            // This callback runs only when the Thread Pool finishes reading.
            console.log('2. File read finished! (Worker thread reported back)');
            
            if (err) {
                // Always handle errors to prevent server crash
                console.error(err); 
                res.statusCode = 500; // Internal Server Error
                res.end('Error reading file');
                return;
            }

            // Send the file content back to the client
            res.statusCode = 200; // OK
            res.end(data);
        });

        console.log('3. End of the route handler (Main thread is free!)');

    // ROUTE 2: CREATE FILE (Write Operation)
    } else if (req.url === '/create') {
        
        const content = 'This is a new log entry created by the server at ' + new Date();

        // Write to disk asynchronously
        fs.writeFile('log.txt', content, (err) => {
            if (err) {
                res.statusCode = 500;
                res.end('Error writing file');
                return;
            }
            // Standard HTTP code for "Resource Created" is 201
            res.statusCode = 201; 
            res.end('log.txt created successfully');
        });

    // ROUTE 3: POST DATA (Demonstrates Streams & Buffers)
    // We must check Method ensures we only accept data on POST
    } else if (req.url === '/message' && req.method === 'POST') {
        
        // CONCEPT: Streams
        // The body arrives in small packets (Buffers), not all at once.
        let body = [];

        // Event Listener: Fires every time a chunk of data arrives from the network
        req.on('data', (chunk) => {
            console.log('Chunk received:', chunk); // <Buffer 48 65 6c ...>
            body.push(chunk); // Store the chunk in our array
        });

        // Event Listener: Fires when the browser says "I am finished sending data"
        req.on('end', () => {
            // CONCEPT: Buffer Assembly
            // Stitch all chunks together and convert binary -> text
            const parsedBody = Buffer.concat(body).toString();
            console.log('Full Data Processed:', parsedBody);

            // Save the processed data to disk
            fs.writeFile('message.txt', parsedBody, (err) => {
                if (err) {
                    res.statusCode = 500;
                    res.end('Error saving message');
                    return;
                }
                res.end('Message saved successfully!');
            });
        });

    // FALLBACK: HANDLE 404
    // Crucial for SEO and clients to know the path doesn't exist
    } else {
        res.statusCode = 404;
        res.end('Invalid endpoint');
    }
});

// --------------------------------------------------------------
// 3. START THE SERVER
// --------------------------------------------------------------
// Binds the application to port 3000 on the OS
server.listen(3000, () => {
    console.log('Server is active and listening on port 3000...');
});