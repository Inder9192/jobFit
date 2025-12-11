import 'dotenv/config';
import http from "http";
import connectDB from "./Config/db.js";
import app from "./app.js";

// Connect MongoDB
connectDB();

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
