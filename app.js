
// Calls Flask API
async function api(method, url, body) {
  const options = { method, headers: {} };

  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  try {
    const res = await fetch(url, options);
    const data = await res.json().catch(() => null);

    return {
      ok: res.ok,
      status: res.status,
      data
    };

  } catch (err) {
    return {
      ok: false,
      status: 0,
      data: {
        error: "Cannot reach the server. Is it running?"
      }
    };
  }
}


// Displays error messages
function errorText(data) {
  if (data && typeof data.error === "string") {
    return data.error;
  }

  if (data && data.errors && typeof data.errors === "object") {
    return Object.values(data.errors).join(" ");
  }

  return "Something went wrong. Please try again.";
}


// Page elements
const nextButton = document.getElementById("next");
const message = document.getElementById("message");
const historyList = document.getElementById("history");


// Display quote
function showQuote(quote) {
  document.getElementById("quote-text").textContent = quote.text;
  document.getElementById("quote-author").textContent = quote.author;

  document.getElementById("quote").hidden = false;
}


// Display saved history
function showHistory(quotes) {
  historyList.replaceChildren();

  quotes.forEach(function (quote) {
    const li = document.createElement("li");

    const text = document.createElement("span");
    text.textContent = quote.text;

    const author = document.createElement("small");
    author.textContent = " — " + quote.author;

    li.appendChild(text);
    li.appendChild(author);

    historyList.appendChild(li);
  });
}


// Get a new quote
async function getQuote() {
  nextButton.disabled = true;
  message.textContent = "";

  const result = await api("GET", "/api/quote");

  if (result.ok) {
    showQuote(result.data.quote);
    showHistory(result.data.history || []);
  } else {
    message.textContent = errorText(result.data);

    if (result.data && result.data.history) {
      showHistory(result.data.history);
    }
  }

  nextButton.disabled = false;
}


// Button click event
nextButton.addEventListener("click", getQuote);


// Load history when page opens
async function loadHistory() {
  const result = await api("GET", "/api/history");

  if (result.ok) {
    showHistory(result.data);
  } else {
    message.textContent = errorText(result.data);
  }
}

loadHistory();
