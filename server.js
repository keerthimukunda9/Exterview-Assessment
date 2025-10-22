/** @format */

const express = require("express");
const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// In-Memory Data Store
let candidates = [];
let interviews = [];
let candidateCounter = 1;
let interviewCounter = 1;

// ===== HTML Template Helper =====
function htmlPage(title, body) {
	return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
      <script src="https://cdn.tailwindcss.com"></script>
    </head>
    <body class="bg-gray-100 font-sans p-6">
      <div class="max-w-3xl mx-auto">
        <div class="bg-white p-6 rounded shadow mb-6">
          <h1 class="text-2xl font-bold mb-4">${title}</h1>
          ${body}
          <p class="mt-6"><a href="/" class="text-blue-500 hover:underline">Home</a></p>
        </div>
      </div>
    </body>
    </html>
  `;
}

// ===== HOME =====
app.get("/", (req, res) => {
	res.send(
		htmlPage(
			"Interview Tracker 🚀",
			`
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <a href="/register" class="block bg-blue-100 text-blue-800 p-4 rounded shadow hover:bg-blue-200 text-center font-semibold">Register Candidate</a>
        <a href="/schedule" class="block bg-green-100 text-green-800 p-4 rounded shadow hover:bg-green-200 text-center font-semibold">Schedule Interview</a>
        <a href="/interviews" class="block bg-yellow-100 text-yellow-800 p-4 rounded shadow hover:bg-yellow-200 text-center font-semibold">View Interviews</a>
      </div>
      `
		)
	);
});

// ===== REGISTER CANDIDATE =====
app.get("/register", (req, res) => {
	res.send(
		htmlPage(
			"Register Candidate",
			`
      <form method="POST" action="/candidates" class="space-y-4">
        <div>
          <label class="block mb-1 font-medium">Name:</label>
          <input type="text" name="name" required class="w-full p-2 border rounded" />
        </div>
        <div>
          <label class="block mb-1 font-medium">Email:</label>
          <input type="email" name="email" required class="w-full p-2 border rounded" />
        </div>
        <button type="submit" class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">Register</button>
      </form>
      `
		)
	);
});

app.post("/candidates", (req, res) => {
	const { name, email } = req.body;

	if (!name || !email) {
		return res.send(
			htmlPage(
				"Error",
				"<p class='text-red-500'>Both name and email are required!</p>"
			)
		);
	}

	const newCandidate = { id: candidateCounter++, name, email };
	candidates.push(newCandidate);

	res.send(
		htmlPage(
			"Candidate Registered",
			`
      <p class="text-green-500 font-semibold mb-2">Candidate registered successfully ✅</p>
      <p><strong>ID:</strong> ${newCandidate.id}</p>
      <p><strong>Name:</strong> ${newCandidate.name}</p>
      <p><strong>Email:</strong> ${newCandidate.email}</p>
      <a href="/register" class="text-blue-500 hover:underline mt-2 inline-block">Register Another</a>
      `
		)
	);
});

// ===== SCHEDULE INTERVIEW =====
app.get("/schedule", (req, res) => {
	if (candidates.length === 0) {
		return res.send(
			htmlPage(
				"No Candidates",
				`<p class="text-red-500">No candidates registered yet!</p>
         <a href="/register" class="text-blue-500 hover:underline">Register Candidate</a>`
			)
		);
	}

	const candidateOptions = candidates
		.map((c) => `<option value="${c.id}">${c.name} (${c.email})</option>`)
		.join("");

	res.send(
		htmlPage(
			"Schedule Interview",
			`
      <form method="POST" action="/interviews" class="space-y-4">
        <div>
          <label class="block mb-1 font-medium">Candidate:</label>
          <select name="candidateId" required class="w-full p-2 border rounded">
            ${candidateOptions}
          </select>
        </div>
        <div>
          <label class="block mb-1 font-medium">Interviewer:</label>
          <input type="text" name="interviewer" required class="w-full p-2 border rounded" />
        </div>
        <div>
          <label class="block mb-1 font-medium">Date & Time:</label>
          <input type="datetime-local" name="date" required class="w-full p-2 border rounded" />
        </div>
        <button type="submit" class="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600">Schedule Interview</button>
      </form>
      `
		)
	);
});

app.post("/interviews", (req, res) => {
	const { candidateId, interviewer, date } = req.body;
	const candidate = candidates.find((c) => c.id === Number(candidateId));

	if (!candidate) {
		return res.send(
			htmlPage("Error", "<p class='text-red-500'>Candidate not found!</p>")
		);
	}

	const newInterview = {
		id: interviewCounter++,
		candidateId: candidate.id,
		interviewer,
		date: new Date(date).toISOString(),
		status: "Scheduled",
	};

	interviews.push(newInterview);

	res.send(
		htmlPage(
			"Interview Scheduled",
			`
      <p class="text-green-500 font-semibold mb-2">Interview scheduled successfully ✅</p>
      <p><strong>Candidate:</strong> ${candidate.name}</p>
      <p><strong>Interviewer:</strong> ${interviewer}</p>
      <p><strong>Date:</strong> ${new Date(date).toLocaleString()}</p>
      <p><strong>Status:</strong> Scheduled</p>
      <a href="/schedule" class="text-blue-500 hover:underline mt-2 inline-block">Schedule Another</a>
      <a href="/interviews" class="text-blue-500 hover:underline mt-2 inline-block ml-4">View All Interviews</a>
      `
		)
	);
});

// ===== VIEW INTERVIEWS =====
app.get("/interviews", (req, res) => {
	if (interviews.length === 0) {
		return res.send(
			htmlPage(
				"Interviews",
				`<p class="text-red-500">No interviews scheduled yet!</p>
         <a href="/schedule" class="text-blue-500 hover:underline">Schedule Interview</a>`
			)
		);
	}

	const statusColor = (status) => {
		if (status === "Scheduled") return "bg-yellow-200 text-yellow-800";
		if (status === "Completed") return "bg-green-200 text-green-800";
		if (status === "Cancelled") return "bg-red-200 text-red-800";
		return "bg-gray-200 text-gray-800";
	};

	const list = interviews
		.sort((a, b) => new Date(a.date) - new Date(b.date))
		.map((i) => {
			const candidate = candidates.find((c) => c.id === i.candidateId);
			return `
        <div class="border rounded p-4 mb-4 shadow-sm flex justify-between items-center bg-gray-50">
          <div>
            <p class="font-semibold text-lg">${
							candidate ? candidate.name : "Unknown Candidate"
						}</p>
            <p class="text-gray-700">Interviewer: ${i.interviewer}</p>
            <p class="text-gray-700">Date: ${new Date(
							i.date
						).toLocaleString()}</p>
            <span class="inline-block mt-1 px-2 py-1 text-sm font-medium rounded ${statusColor(
							i.status
						)}">
              ${i.status}
            </span>
          </div>
          <div class="space-x-2">
            <a href="/interviews/edit/${
							i.id
						}" class="text-blue-500 hover:underline">Edit</a>
            <a href="/interviews/delete/${
							i.id
						}" class="text-red-500 hover:underline">Delete</a>
          </div>
        </div>
      `;
		})
		.join("");

	res.send(htmlPage("Upcoming Interviews", list));
});

// ===== DELETE INTERVIEWS =====
app.get("/interviews/delete/:id", (req, res) => {
	const index = interviews.findIndex((i) => i.id === Number(req.params.id));
	if (index !== -1) interviews.splice(index, 1);
	res.redirect("/interviews");
});

// Start Server
app.listen(PORT, () =>
	console.log(`✅ Server running at http://localhost:${PORT}`)
);
