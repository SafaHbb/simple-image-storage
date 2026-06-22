// Find the upload form and its elements.
const uploadForm = document.querySelector("#upload-form");
const imageNameInput = document.querySelector("#image-name");
const imageFileInput = document.querySelector("#image-file");
const uploadMessage = document.querySelector("#upload-message");

// Find the search form and its elements.
const searchForm = document.querySelector("#search-form");
const searchNameInput = document.querySelector("#search-name");
const searchMessage = document.querySelector("#search-message");
const imageResult = document.querySelector("#image-result");

// Run this code when the upload form is submitted.
uploadForm.addEventListener("submit", function (event) {
  // Stop the page from refreshing.
  event.preventDefault();

  // Get the name typed by the user.
  const imageName = imageNameInput.value;

  // Get the selected image file.
  const selectedFile = imageFileInput.files[0];

  // Check that the user selected a file.
  if (!selectedFile) {
    uploadMessage.textContent = "Please select an image.";
    return;
  }

  // FileReader reads files selected in the browser.
  const reader = new FileReader();

  // This code runs after the file has been read.
  reader.addEventListener("load", async function () {
    // The image is now stored as a long text value.
    const imageData = reader.result;

    try {
      // Send the image name and image data to the server.
      const response = await fetch("/api/images", {
        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          imageName: imageName,
          imageData: imageData
        })
      });

      // Convert the server response into JavaScript data.
      const data = await response.json();

      // Show the message returned by the server.
      uploadMessage.textContent = data.message;

      // Clear the form after a successful upload.
      if (response.ok) {
        uploadForm.reset();
      }
    } catch (error) {
      console.error(error);

      uploadMessage.textContent =
        "Could not connect to the server.";
    }
  });

  // Start reading the selected image.
  reader.readAsDataURL(selectedFile);
});

// Run this code when the search form is submitted.
searchForm.addEventListener("submit", async function (event) {
  // Stop the page from refreshing.
  event.preventDefault();

  // Get the name typed by the user.
  const imageName = searchNameInput.value;

  // Remove the old result.
  imageResult.innerHTML = "";

  searchMessage.textContent = "Searching...";

  try {
    // Ask the server to find the image.
    const response = await fetch(
      `/api/images/${encodeURIComponent(imageName)}`
    );

    // Convert the server response into JavaScript data.
    const data = await response.json();

    // Show an error if the image was not found.
    if (!response.ok) {
      searchMessage.textContent = data.message;
      return;
    }

    searchMessage.textContent =
      `Found: ${data.image_name}`;

    // Create a new image element.
    const image = document.createElement("img");

    // Put the stored image into the image element.
    image.src = data.image_data;
    image.alt = data.image_name;

    // Add the image to the page.
    imageResult.appendChild(image);
  } catch (error) {
    console.error(error);

    searchMessage.textContent =
      "Could not connect to the server.";
  }
});