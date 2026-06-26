// Contract Simulation

const contract = {
    owner: "owner",
    registrationOpen: false,
    votingOpen: false,
    candidates: [],
    isRegistered: {},
    hasVoted: {}
};

// ======================
// Check Admin
// ======================

function checkOwner() {

    const input =
        document.getElementById("ownerAddress").value || "owner";

    if (input !== contract.owner) {
        alert("Only Admin Can Perform This Action");
        return false;
    }

    return true;
}

// ======================
// Registration Controls
// ======================

function openRegistration() {

    if (!checkOwner()) return;

    contract.registrationOpen = true;

    alert("Registration Opened Successfully");
}

function closeRegistration() {

    if (!checkOwner()) return;

    contract.registrationOpen = false;

    alert("Registration Closed");
}

// ======================
// Voting Controls
// ======================

function openVoting() {

    if (!checkOwner()) return;

    if (contract.candidates.length === 0) {
        alert("Please Add Candidates First");
        return;
    }

    contract.votingOpen = true;

    alert("Voting Started");
}

function closeVoting() {

    if (!checkOwner()) return;

    contract.votingOpen = false;

    alert("Voting Closed");
}

// ======================
// Add Candidates
// ======================

function addCandidates() {

    if (!checkOwner()) return;

    const names =
        document.getElementById("candidateNames")
        .value
        .split(",")
        .map(name => name.trim())
        .filter(name => name);

    if (names.length === 0) {
        alert("Enter Candidate Name");
        return;
    }

    names.forEach(name => {

        contract.candidates.push({
            name: name,
            voteCount: 0
        });

    });

    document.getElementById("candidateNames").value = "";

    alert("Candidates Added Successfully");
}

// ======================
// Register Single Voter
// ======================

function registerVoter() {

    if (!checkOwner()) return;

    if (!contract.registrationOpen) {
        alert("Registration Is Closed");
        return;
    }

    const hash =
        document.getElementById("voterHash").value.trim();

    if (!hash) {
        alert("Enter Aadhaar Hash");
        return;
    }

    if (contract.isRegistered[hash]) {
        alert("Already Registered");
        return;
    }

    contract.isRegistered[hash] = true;

    alert("Voter Registered Successfully");

    document.getElementById("voterHash").value = "";
}

// ======================
// Bulk Registration
// ======================

function bulkRegisterVoters() {

    if (!checkOwner()) return;

    if (!contract.registrationOpen) {
        alert("Registration Is Closed");
        return;
    }

    const hashes =
        document.getElementById("bulkVoters")
        .value
        .split(",")
        .map(hash => hash.trim())
        .filter(hash => hash);

    hashes.forEach(hash => {

        if (!contract.isRegistered[hash]) {

            contract.isRegistered[hash] = true;
        }

    });

    alert("Bulk Registration Successful");

    document.getElementById("bulkVoters").value = "";
}

// ======================
// Cast Vote
// ======================

function castVote() {

    if (!contract.votingOpen) {
        alert("Voting Is Closed");
        return;
    }

    const voter =
        document.getElementById("voterName")
        .value
        .trim();

    const index =
        parseInt(
            document.getElementById("voteIndex").value
        );

    if (!voter) {
        alert("Enter Voter Name");
        return;
    }

    if (!contract.isRegistered[voter]) {
        alert("Voter Not Registered");
        return;
    }

    if (contract.hasVoted[voter]) {
        alert("Already Voted");
        return;
    }

    if (
        isNaN(index) ||
        index < 0 ||
        index >= contract.candidates.length
    ) {
        alert("Invalid Candidate");
        return;
    }

    contract.candidates[index].voteCount++;

    contract.hasVoted[voter] = true;

    alert(
        voter +
        " voted for " +
        contract.candidates[index].name
    );

    document.getElementById("voterName").value = "";
    document.getElementById("voteIndex").value = "";
}

// ======================
// Show Candidates
// ======================

function showAllCandidates() {

    const list =
        document.getElementById("candidatesList");

    list.innerHTML = "";

    if (contract.candidates.length === 0) {

        list.innerHTML =
            "<li>No Candidates Available</li>";

        return;
    }

    contract.candidates.forEach((candidate, index) => {

        const li =
            document.createElement("li");

        li.innerHTML =
            `Candidate ${index + 1} :
            <strong>${candidate.name}</strong>
            - ${candidate.voteCount} Votes`;

        list.appendChild(li);
    });
}

// ======================
// Show Winner
// ======================

// Show Winner

function showWinner() {

    if (contract.candidates.length === 0) {
        alert("No Candidates Available");
        return;
    }

    // Find highest vote count
    let maxVotes = 0;

    contract.candidates.forEach(candidate => {
        if (candidate.voteCount > maxVotes) {
            maxVotes = candidate.voteCount;
        }
    });

    // Find all candidates having maximum votes
    let winners = [];

    contract.candidates.forEach(candidate => {
        if (candidate.voteCount === maxVotes) {
            winners.push(candidate.name);
        }
    });

    // Check tie
    if (winners.length > 1) {

        document.querySelector("#winner h1").innerHTML =
            "🤝 Tie Between: " +
            winners.join(" and ") +
            " (" + maxVotes + " Votes Each)";

    } else {

        document.querySelector("#winner h1").innerHTML =
            "🏆 Winner: " +
            winners[0] +
            " (" + maxVotes + " Votes)";
    }
}