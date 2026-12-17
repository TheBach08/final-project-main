const path = require("path");
const express = require("express");
const cors = require("cors");
const session = require("express-session");

const dbConnect = require("./db/dbConnect");
const SchemaInfo = require("./db/schemaInfo");
const requireAuth = require("./middleware/requireAuth");
const AdminRouter = require("./routes/AdminRouter");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
const PostRouter = require("./routes/PostRouter");

const app = express();

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET || "photo-sharing-secret-key",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
    },
  })
);
app.use("/images", express.static(path.join(__dirname, "images")));

app.get("/", (request, response) => {
  response.send({ message: "Hello from photo-sharing app API!" });
});

async function handleSchemaInfo(request, response) {
  try {
    const info = await SchemaInfo.findOne({}).lean();
    if (!info) {
      return response
        .status(404)
        .json({ message: "SchemaInfo not found in database" });
    }
    return response.status(200).json(info);
  } catch (error) {
    console.error("Error fetching schema info:", error);
    return response.status(500).json({ message: "Failed to fetch schema info" });
  }
}

app.get("/test/info", requireAuth, handleSchemaInfo);
app.get("/api/test/info", requireAuth, handleSchemaInfo);

app.use("/admin", AdminRouter);
app.use("/api/admin", AdminRouter);
app.use("/api/user", UserRouter);
app.use("/user", UserRouter);
app.use("/api/photo", PhotoRouter);
app.use("/api/post", PostRouter);
app.use("/", PhotoRouter);

const port = process.env.PORT || 8081;

if (require.main === module) {
  dbConnect();
  app.listen(port, () => {
    console.log(`server listening on port ${port}`);
  });
}

module.exports = app;
