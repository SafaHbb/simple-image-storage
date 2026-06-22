require("dotenv").config();

// Load Express.
const express = require("express");

// Load PostgreSQL support.
const pg = require("pg");

// Create the Express application.
const app = express();

// The server will use port 3000.
const port = 3000;

// Create the PostgreSQL connection.
const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "image_storage",
  password: process.env.DB_PASSWORD,
  port: 5432
});

// Connect to PostgreSQL.
db.connect()
  .then(function () {
    console.log("Connected to PostgreSQL");
  })
  .catch(function (error) {
    console.error("Database connection failed:");
    console.error(error);
  });

// Tell Express to use EJS.
app.set("view engine", "ejs");

// Allow the server to receive JSON data.
//
// The image becomes a long text value,
// so we allow up to 10 MB.
app.use(express.json({ limit: "10mb" }));

// Allow the browser to use files inside public.
app.use(express.static("public"));

// Show the home page.
app.get("/", function (req, res) {
  res.render("index");
});

// Save an image.
app.post("/api/images", async function (req, res) {
  try {
    // Get the data sent by the browser.
    const imageName = req.body.imageName;
    const imageData = req.body.imageData;

    // Check that both values exist.
    if (!imageName || !imageData) {
      return res.status(400).json({
        message: "Please enter a name and select an image."
      });
    }

    // Clean the image name.
    const cleanName = imageName.trim().toLowerCase();

    // SQL command for saving the image.
    const sql = `
      INSERT INTO images (image_name, image_data)
      VALUES ($1, $2)
      RETURNING id, image_name
    `;

    // Values used by $1 and $2.
    const values = [cleanName, imageData];

    // Run the SQL command.
    const result = await db.query(sql, values);

    // Send a success message.
    res.status(201).json({
      message: "Image saved successfully.",
      image: result.rows[0]
    });
  } catch (error) {
    console.error(error);

    // PostgreSQL error code for duplicate values.
    if (error.code === "23505") {
      return res.status(409).json({
        message: "An image with this name already exists."
      });
    }

    res.status(500).json({
      message: "The image could not be saved."
    });
  }
});

// Find an image by name.
app.get("/api/images/:name", async function (req, res) {
  try {
    // Get the name from the URL.
    const imageName = req.params.name.trim().toLowerCase();

    // SQL command for finding the image.
    const sql = `
      SELECT image_name, image_data
      FROM images
      WHERE image_name = $1
    `;

    // Run the SQL command.
    const result = await db.query(sql, [imageName]);

    // If no image was found:
    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Image not found."
      });
    }

    // Send the found image to the browser.
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "The image could not be retrieved."
    });
  }
});

// Start the server.
app.listen(port, function () {
  console.log(`Server running at http://localhost:${port}`);
});