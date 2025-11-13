import {createCustomElement} from '@servicenow/ui-core';
import snabbdom from '@servicenow/ui-renderer-snabbdom';
import styles from '../task-board/task-board.scss';
import {LANES} from '../constants';
import { CARD_DROPPED } from '../constants';
import '../example-lane';

const view = (state) => {
	const {properties} = state;
	const {lanes, cards} = properties;

	console.log('cards: ',cards);

	let parsedCardData = [];
	try {
		parsedCardData =
			typeof cards === "string" ? JSON.parse(cards) : cards;
	} catch (e) {
		console.error("Error parsing cardData:", e);
		parsedCardData = [];
	}

	console.log('cards: ',cards);

	return (
		<div className="task-board">
			{lanes.map(lane => (
				<div className="lane-container" key={lane.laneId}>
					<example-lane
						laneId={lane.laneId}
						title={lane.title}
						cards={cards.filter(card => card.lane === lane.laneId)}
					/>
				</div>
			))}
		</div>
	);
};

const taskBoardActions = {
	actionHandlers: {
		[CARD_DROPPED]: {
			stopPropagation: true,
			effect: ({state, updateState, action}) => {
				updateState({
					cards: state.cards.map(card => {
						if (card.cardId === action.payload.cardId)
							return {
								...card,
								lane: action.payload.lane // lane
							};

						return card;
					})
				});
			}
		}
	}
};

createCustomElement('x-1837636-now-card-component', {
	renderer: {type: snabbdom},
	view,
	// initialState: {
	// 	lanes: 
	// },
	properties: {
		lanes: {
			default: [
				{
					laneId: '0',
					title: 'ToDo'
				},
				{
					laneId: '1',
					title: 'Work in Progress'
				},
				{
					laneId: '2',
					title: 'Done'
				}
			],
			schema: {
				type: "array",
				items: {
					type: "object",
					properties: {
						laneId: {
							type: "string"
						},
						title: {
							type: "string"
						}
					}
				}
			}
		},
		cards: {
			default: [
				{
					cardId: "1",
					header: "Design Landing Page",
					content: "Create mockups and wireframes for the new landing page",
					footer: "Due: Dec 15",
					lane: "0",
					backgroundColor: "red"
				},
				{
					cardId: "2",
					header: "API Integration",
					content: "Integrate payment gateway API",
					footer: "Priority: High",
					lane: "0",
					backgroundColor: "yellow"
				},
				{
					cardId: "3",
					header: "Database Migration",
					content: "Migrate customer data to new schema",
					footer: "Assigned to: John",
					lane: "1",
					backgroundColor: "black"
				},
				{
					cardId: "4",
					header: "Code Review",
					content: "Review pull request",
					footer: "2 comments",
					lane: "1",
					backgroundColor: "white"
				},
				{
					cardId: "5",
					header: "Deploy to Production",
					content: "Deploy version 2.1.0",
					footer: "Completed",
					lane: "1",
					backgroundColor: "white"
				},
				{
					cardId: "6",
					header: "Update Documentation",
					content: "Update API documentation with new endpoints",
					footer: "Completed",
					lane: "2",
					backgroundColor: "pink"
				}
			],
			schema: {
				type: "array",
				items: {
					type: "object",
					properties: {
						cardId: {
							type: "string"
						},
						header: {
							type: "string"
						},
						content: {
							type: "string"
						},
						footer: {
							type: "string"
						},
						lane: {
							type: "string"
						},
						backgroundColor: {
							type: "string"
						}
					}
				}
			}
		}
	},
	styles,
	...taskBoardActions
});