import {createCustomElement} from '@servicenow/ui-core';
import snabbdom from '@servicenow/ui-renderer-snabbdom';
import styles from '../task-board/task-board.scss';
import { CARD_DROPPED } from '../constants';
import '../example-lane'; // Import lane component

const view = (state) => {
	const {properties, lanes, cards} = state; // Get from state, not properties
	// Use lanes from properties, cards from state

	console.log('Taskboard - lanes:', properties.lanes);
	console.log('Taskboard - cards:', cards);

	return (
		<div className="task-board">
			{properties.lanes && properties.lanes.map(lane => (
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
				console.log('Taskboard CARD_DROPPED - state:', state);
				console.log('Taskboard CARD_DROPPED - action.payload:', action.payload);
				
				// FIXED: Access cards from state, not state.properties
				const currentCards = state.cards;
				
				console.log('Taskboard CARD_DROPPED - currentCards:', currentCards);
				
				const updatedCards = currentCards.map(card => {
					if (card.cardId === action.payload.cardId) {
						console.log('Updating card:', card.cardId, 'to lane:', action.payload.lane);
						return {
							...card,
							lane: action.payload.lane
						};
					}
					return card;
				});
				
				console.log('Taskboard CARD_DROPPED - updatedCards:', updatedCards);
				
				// FIXED: Update state.cards directly, not properties
				updateState({
					cards: updatedCards
				});
			}
		}
	}
};

createCustomElement('x-1837636-now-card-component', {
	renderer: {type: snabbdom},
	view,
	initialState: {
		// MOVED: cards from properties to initialState
		cards: [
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
		]
	},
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
		}
		// REMOVED: cards property (moved to initialState)
	},
	styles,
	...taskBoardActions
});