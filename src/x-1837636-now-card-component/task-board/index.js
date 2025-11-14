import {createCustomElement} from '@servicenow/ui-core';
import snabbdom from '@servicenow/ui-renderer-snabbdom';
import styles from '../task-board/task-board.scss';
import { CARD_DROPPED } from '../constants';
import { actionTypes } from '@servicenow/ui-core';
import '../example-lane';

const { COMPONENT_BOOTSTRAPPED } = actionTypes;

const view = (state) => {
	const {properties, cards} = state;

	console.log('Taskboard - lanes:', properties.lanes);
	console.log('Taskboard - cards from state:', cards);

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

// Helper function to parse cards data
const parseCardsData = (cardsInput) => {
	// If it's already an array, return it
	if (Array.isArray(cardsInput)) {
		return cardsInput;
	}
	
	// If it's a string, try to parse it
	if (typeof cardsInput === 'string') {
		try {
			const parsed = JSON.parse(cardsInput);
			// Ensure it's an array
			return Array.isArray(parsed) ? parsed : [];
		} catch (e) {
			console.error('Error parsing cards JSON string:', e);
			console.error('Invalid cards data:', cardsInput);
			return [];
		}
	}
	
	// If it's neither, return empty array
	console.warn('Cards property is neither array nor string:', cardsInput);
	return [];
};

const taskBoardActions = {
	actionHandlers: {
		[COMPONENT_BOOTSTRAPPED]: {
			effect: ({state, updateState}) => {
				console.log('Taskboard BOOTSTRAPPED - properties.cards:', state.properties.cards);
				console.log('Taskboard BOOTSTRAPPED - typeof cards:', typeof state.properties.cards);
				
				// Parse cards from string to JSON array
				const parsedCards = parseCardsData(state.properties.cards);
				
				console.log('Taskboard BOOTSTRAPPED - parsed cards:', parsedCards);
				
				updateState({
					cards: parsedCards
				});
			}
		},
		[CARD_DROPPED]: {
			stopPropagation: true,
			effect: ({state, updateState, dispatch, action}) => {
				console.log('Taskboard CARD_DROPPED - action.payload:', action.payload);
				
				const currentCards = state.cards || [];
				
				// Find the card being moved
				const cardBeingMoved = currentCards.find(card => card.cardId === action.payload.cardId);
				
				if (!cardBeingMoved) {
					console.warn('Card not found:', action.payload.cardId);
					return;
				}
				
				const oldLane = cardBeingMoved.lane;
				const newLane = action.payload.lane;
				
				console.log('Card movement - oldLane:', oldLane, 'newLane:', newLane);
				
				// Check if lane actually changed
				if (oldLane === newLane) {
					console.log('Card dropped in same lane - no update needed');
					return;
				}
				
				// Lane changed - update the cards
				const updatedCards = currentCards.map(card => {
					if (card.cardId === action.payload.cardId) {
						console.log('Updating card:', card.cardId, 'from lane:', oldLane, 'to lane:', newLane);
						return {
							...card,
							lane: newLane
						};
					}
					return card;
				});
				
				console.log('Taskboard CARD_DROPPED - updatedCards:', updatedCards);
				
				// Update state
				updateState({
					cards: updatedCards
				});
				
				// Dispatch event for UI Builder to handle
				dispatch('CARD_MOVED_TO_LANE', {
					cardId: action.payload.cardId,
					cardData: {
						...cardBeingMoved,
						lane: newLane
					},
					oldLane: oldLane,
					newLane: newLane,
					timestamp: new Date().toISOString()
				});
				
				console.log('CARD_MOVED_TO_LANE event dispatched');
			}
		}
	}
};

createCustomElement('x-1837636-now-card-component', {
	renderer: {type: snabbdom},
	view,
	initialState: {
		cards: []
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
		},
		cards: {
			default: '[{"cardId":"1","header":"Design Landing Page","content":"Create mockups and wireframes for the new landing page","footer":"Due: Dec 15","lane":"0","backgroundColor":"red"},{"cardId":"2","header":"API Integration","content":"Integrate payment gateway API","footer":"Priority: High","lane":"0","backgroundColor":"yellow"},{"cardId":"3","header":"Database Migration","content":"Migrate customer data to new schema","footer":"Assigned to: John","lane":"1","backgroundColor":"black"},{"cardId":"4","header":"Code Review","content":"Review pull request","footer":"2 comments","lane":"1","backgroundColor":"white"},{"cardId":"5","header":"Deploy to Production","content":"Deploy version 2.1.0","footer":"Completed","lane":"1","backgroundColor":"white"},{"cardId":"6","header":"Update Documentation","content":"Update API documentation with new endpoints","footer":"Completed","lane":"2","backgroundColor":"pink"}]',
			schema: {
				type: "string"
			}
		}
	},
	styles,
	dispatches: {
		'CARD_MOVED_TO_LANE': {
			description: 'Fired when a card is moved from one lane to another (not when dropped in same lane)',
			schema: {
				type: 'object',
				properties: {
					cardId: {
						type: 'string',
						description: 'ID of the card that was moved'
					},
					cardData: {
						type: 'object',
						description: 'Complete card data including updated lane',
						properties: {
							cardId: { type: 'string' },
							header: { type: 'string' },
							content: { type: 'string' },
							footer: { type: 'string' },
							lane: { type: 'string' },
							backgroundColor: { type: 'string' }
						}
					},
					oldLane: {
						type: 'string',
						description: 'Lane ID where the card was before'
					},
					newLane: {
						type: 'string',
						description: 'Lane ID where the card was moved to'
					},
					timestamp: {
						type: 'string',
						description: 'ISO timestamp of when the move occurred'
					}
				}
			}
		}
	},
	...taskBoardActions
});