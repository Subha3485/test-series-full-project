
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

mongoose.connect("mongodb://127.0.0.1:27017/testseries");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/test", require("./routes/test.routes"));
app.use("/api/admin", require("./routes/admin.routes"));

app.listen(5000, () => console.log("Backend running on http://localhost:5000"));
