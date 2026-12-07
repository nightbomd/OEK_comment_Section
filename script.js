// =============================================================
// 3.06 Reviews: Maple Street Bakery (STARTER)
// We build this together. Type each step as we go.
// =============================================================

const API = "https://script.google.com/macros/s/AKfycbyqRIoKFMYWBBHStcFWLFqQP1flHNMocimXjIZrX97gnWLyGWd3Q6tZ-gDaWIix618jpw/exec";

const form = document.getElementById("review-form");
const submitButton = document.getElementById("submit-button");
const message = document.getElementById("message");
const reviewsBox = document.getElementById("reviews");
const summary = document.getElementById("summary");
const filterSelect = document.getElementById("filter");


// ---------------------------------------------------------------
// Helpers (already done for you)
// ---------------------------------------------------------------

// Anyone can type anything into the form, even HTML tags.
// clean() turns < and > into plain text so tags can't run on our page.
function clean(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

// 4 becomes "★★★★☆"
function stars(rating) {
  const count = Math.min(5, Math.max(0, Math.round(rating) || 0));
  return "★".repeat(count) + "☆".repeat(5 - count);
}

function showMessage(text, type) {
  message.textContent = text;
  message.className = "message " + type;   // "success" or "error"
}


// ---------------------------------------------------------------
// STEP 1: GET the reviews
//   async function loadReviews()
// ---------------------------------------------------------------
async function loadReviews() {
  try {
    const response = await fetch(API);
    if (!response.ok) {
      throw new Error(`Reviews request failed (HTTP ${response.status}).`);
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error("The reviews API did not return a list.");
    }

    const locations = Array.from(form.elements.location.options, option => option.value).filter(Boolean);
    const withLocation = data.filter(review => locations.includes(review.location)).length;
    const missingLocation = data.filter(review => !review.location).length;
    const unexpectedLocation = data.length - withLocation - missingLocation;

    console.info("Review locations loaded", {
      total: data.length,
      withLocation,
      missingLocation,
      unexpectedLocation
    });
    if (missingLocation || unexpectedLocation) {
      console.warn("Some reviews have a missing or unrecognized location.");
    }

    showReviews(data);
    return data;
  } catch (error) {
    console.error("Could not load reviews or check locations:", error);
    reviewsBox.textContent = "";
    showMessage("Error loading reviews", "error");
  }
}


loadReviews();
// ---------------------------------------------------------------
// STEP 2: show the reviews on the page
//   function showReviews(reviews)
//   async function startReviews()
// ---------------------------------------------------------------
function showReviews(reviews) {
  if (reviewsBox.innerHTML === " ") {
    document.getElementById("message").textContent = "no reviews yet";
  }
  if (reviews.length === 0) {
    summary.textContent = "";
    reviewsBox.textContent = "no reviews yet";
  }
  let total = 0;

  reviews.forEach(r => {
    total += r.rating;
  })
  const average = (total / reviews.length).toFixed(1);
  console.log(average)
  summary.textContent = `${average} out of ${reviews.length} reviews`
  reviewsBox.innerHTML = reviews.map(r => {
    return `
   <div class="card review">
      ${r.location ? `<p>${clean(r.location)}</p>` : ""}
      <p>${clean(r.name)}</p>

      <p aria-label = "${r.rating}" class ="stars">${stars(clean(r.rating))}</p>
      <p>${clean(r.comment)}</p>
   </div>
   `
  }).join(" ");
}
async function startReviews() {
  reviewsBox.innerHTML = "loading reviews...";
}

startReviews();

// ---------------------------------------------------------------
// STEP 3: POST one new review
//   async function sendReview(review)
// ---------------------------------------------------------------
async function sendReview(review) {
  try {
    const response = await fetch(API, {
      method: "POST",
      body: JSON.stringify(review)
    });
    showMessage("Thanks for your review!", "success");
    form.reset();
    console.log("Review sent:", review);
    return await response.json();
  }
  catch (error) {
    console.log(error);
  }

}


// ---------------------------------------------------------------
// STEP 4: the form: check it, send it, then GET the list again
//   async function postReview(event)
// ---------------------------------------------------------------
async function postReview(event) {
  event.preventDefault();

  const formData = new FormData(form);
  const data = Object.fromEntries(formData);

  const review = {
    name: data.name,
    rating: parseInt(data.rating),
    location: data.location,
    comment: data.comment
  };

  await sendReview(review);
}

form.addEventListener("submit", postReview);

filter.addEventListener("change", async (e) => {
  const location = e.target.value;
  const reviews = await loadReviews();
  if (location) {
    const filtered = reviews.filter(r => r.location.toLowerCase() === location.toLowerCase());
    showReviews(filtered);
  }
});
// ---------------------------------------------------------------
// Start it up (uncomment as we finish each step)
// ---------------------------------------------------------------
// startReviews();
// form.addEventListener("submit", postReview);
