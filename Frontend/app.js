const API = "http://127.0.0.1:5000";

let isAdmin = false;

let candidates = [];
let voters = [];
let voted = [];

let registrationOpen = false;
let votingOpen = false;

// ================= ADMIN LOGIN =================
function verifyAdmin() {

    let key = document.getElementById("adminKey").value.trim();

    if (key === "owner") {
        isAdmin = true;
        alert("✅ Admin Login Success");
    } else {
        isAdmin = false;
        alert("❌ Wrong Admin Key");
    }
}

// ================= ADMIN CONTROLS =================
function openRegistration() {

    if (!isAdmin) return alert("❌ Admin Only");

    registrationOpen = true;
    alert("🟢 Registration Opened");
}

function closeRegistration() {

    if (!isAdmin) return alert("❌ Admin Only");

    registrationOpen = false;
    alert("🔴 Registration Closed");
}

function openVoting() {

    if (!isAdmin) return alert("❌ Admin Only");

    votingOpen = true;
    alert("🟢 Voting Opened");
}

function closeVoting() {

    if (!isAdmin) return alert("❌ Admin Only");

    votingOpen = false;
    alert("🔴 Voting Closed");
}

// ================= ADD CANDIDATES =================
function addCandidates() {

    let names = document.getElementById("candidateNames").value
        .split(",")
        .map(n => n.trim())
        .filter(n => n !== "");

    if (names.length === 0) {
        alert("❌ Enter valid candidates");
        return;
    }

    names.forEach(name => {

        if (!candidates.find(c => c.name === name)) {
            candidates.push({
                name: name,
                voteCount: 0
            });
        }
    });

    document.getElementById("candidateNames").value = "";

    alert("✅ Candidates Added Successfully");
}

// ================= SHOW CANDIDATES =================
function showAllCandidates() {

    let list = document.getElementById("candidatesList");
    list.innerHTML = "";

    if (candidates.length === 0) {
        list.innerHTML = "<li>No Candidates</li>";
        return;
    }

    candidates.forEach((c, i) => {

        list.innerHTML += `
        <li class="candidate-card">
            <span><b>${i}</b></span>
            <span>${c.name}</span>
            <span>Votes: ${c.voteCount}</span>
        </li>
        `;
    });
}

// ================= REGISTER VOTER =================
function registerVoter() {

    if (!registrationOpen) return alert("❌ Registration Closed");

    let v = document.getElementById("voterHash").value.trim();

    if (v === "") return alert("❌ Enter voter ID");

    if (voters.includes(v)) {
        alert("⚠️ Already Registered");
        return;
    }

    voters.push(v);

    document.getElementById("voterHash").value = "";

    alert("✅ Voter Registered");
}

// ================= BULK REGISTER =================
function bulkRegisterVoters() {

    if (!registrationOpen) return alert("❌ Registration Closed");

    let list = document.getElementById("bulkVoters").value
        .split(",")
        .map(v => v.trim())
        .filter(v => v !== "");

    if (list.length === 0) {
        alert("❌ Enter valid voters");
        return;
    }

    let added = 0;

    list.forEach(v => {
        if (!voters.includes(v)) {
            voters.push(v);
            added++;
        }
    });

    document.getElementById("bulkVoters").value = "";

    alert(`✅ ${added} Voters Registered`);
}

// ================= CAST VOTE =================
function castVote() {

    if (!votingOpen) return alert("❌ Voting Closed");

    let voter = document.getElementById("voterName").value.trim();
    let index = parseInt(document.getElementById("voteIndex").value);

    if (voter === "") return alert("❌ Enter Voter ID");

    if (!voters.includes(voter))
        return alert("❌ Not Registered");

    if (voted.includes(voter))
        return alert("⚠️ Already Voted");

    if (isNaN(index) || index < 0 || index >= candidates.length)
        return alert("❌ Invalid Candidate");

    candidates[index].voteCount++;

    voted.push(voter);

    alert(`🗳 ${voter} voted for ${candidates[index].name}`);

    document.getElementById("voterName").value = "";
    document.getElementById("voteIndex").value = "";
}

// ================= SHOW WINNER =================
function showWinner() {

    if (candidates.length === 0) {
        document.getElementById("winnerBox").innerHTML =
            "🏆 Winner Will Be Displayed Here";
        return;
    }

    // Find highest vote count
    let maxVotes = Math.max(
        ...candidates.map(c => c.voteCount)
    );

    // Get all candidates with highest votes
    let winners = candidates.filter(
        c => c.voteCount === maxVotes
    );

    // Single winner
    if (winners.length === 1) {
        document.getElementById("winnerBox").innerHTML =
            `🏆 Winner: ${winners[0].name}`;
    }
    // Tie
    else {
        let names = winners
            .map(c => c.name)
            .join(" and ");

        document.getElementById("winnerBox").innerHTML =
            `🏆 ${names} Tie`;
    }
}
// ================= SUBMIT ELECTION =================
async function submitElection() {

    try {

        await fetch(API + "/submit-election", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                candidates,
                voters,
                votes: voted
            })
        });

        alert("✅ Saved to MongoDB");

        // RESET (OPTION B)
        candidates = [];
        voters = [];
        voted = [];

        document.getElementById("candidatesList").innerHTML = "";
        document.getElementById("winnerBox").innerHTML =
            "🏆 Winner Will Be Displayed Here";

    } catch (error) {
        alert("❌ Backend Error");
        console.log(error);
    }
}