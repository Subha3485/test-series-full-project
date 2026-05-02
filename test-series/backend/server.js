
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/testseries";
const PORT = Number(process.env.PORT || 5000);

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
	res.json({ status: "ok", service: "test-series-backend" });
});

app.use("/api/test", require("./routes/test.routes"));
app.use("/api/admin", require("./routes/admin.routes"));
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/ai", require("./routes/ai.routes"));

async function startServer() {
	app.listen(PORT, () => {
		// eslint-disable-next-line no-console
		console.log(`Backend running on http://localhost:${PORT}`);
	});

	try {
		await mongoose.connect(MONGO_URI);
		// eslint-disable-next-line no-console
		console.log("MongoDB connected");
	} catch (error) {
		// eslint-disable-next-line no-console
		console.error("MongoDB unavailable. File-based practice endpoints still work:", error.message);
	}
}

startServer();
