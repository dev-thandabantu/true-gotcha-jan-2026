
// Initial debate state
let debateState = {
	debateId: 'demo-1',
	players: { A: 'Brighton', B: 'Nick' },
	motion: null, // Shared debate topic
	messages: [],
	claimLog: { A: [], B: [] },
	scores: { A: 0, B: 0, respectA: 0, respectB: 0 }
};

function getDebateState() {
	return debateState;
}

function updateDebateState(updater) {
	// updater is a function that receives and mutates debateState
	updater(debateState);
}

function resetDebateState() {
	debateState = {
		debateId: 'demo-1',
		players: { A: 'Brighton', B: 'Nick' },
		messages: [],
		claimLog: { A: [], B: [] },
		scores: { A: 0, B: 0, respectA: 0, respectB: 0 }
	};
}

module.exports = {
	debateState,
	getDebateState,
	updateDebateState,
	resetDebateState
};
