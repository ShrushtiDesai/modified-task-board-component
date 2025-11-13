import { actionTypes } from '@servicenow/ui-core';

const { COMPONENT_BOOTSTRAPPED } = actionTypes;

export const DROPPED = 'DROPPED';
export const DRAG_START = 'DRAG_START';
export const DRAG_END = 'DRAG_END';

// Drop behavior for lanes
export const dropBehavior = {
	name: 'dropBehavior',
	eventHandlers: [
		{
			events: ['dragover'],
			effect({ action: { payload: { event } } }) {
				event.preventDefault();
				event.dataTransfer.dropEffect = 'move';
				
				// Add visual feedback
				const lane = event.currentTarget.querySelector('.lane-content');
				if (lane) {
					lane.classList.add('drag-over');
				}
			}
		},
		{
			events: ['dragleave'],
			effect({ action: { payload: { event } } }) {
				const lane = event.currentTarget.querySelector('.lane-content');
				if (lane) {
					lane.classList.remove('drag-over');
				}
			}
		},
		{
			events: ['drop'],
			effect({
				dispatch,
				action: {
					payload: { event }
				}
			}) {
				event.preventDefault();
				
				// Remove visual feedback
				const lane = event.currentTarget.querySelector('.lane-content');
				if (lane) {
					lane.classList.remove('drag-over');
				}

				// Get the drag data
				const data = JSON.parse(event.dataTransfer.getData('application/json'));
				
				console.log('Drop event - data received:', data);
				console.log('Drop event - dispatching DROPPED');
				
				dispatch(DROPPED, { data });
			}
		}
	]
};

// Drag behavior for cards
export const dragBehavior = {
	name: 'dragBehavior',
	properties: { 
		draggable: { 
			default: 'true', 
			reflect: true 
		} 
	},
	actionHandlers: {
		[COMPONENT_BOOTSTRAPPED]({ updateState, action: { payload: { options } } }) {
			// Store getData function if provided in options
			if (options && options.getData) {
				updateState({ getData: options.getData });
				console.log('getData function stored');
			}
		}
	},
	eventHandlers: [
		{
			events: ['dragstart'],
			effect(coeffects) {
				const {
					state: { getData },
					properties,
					action: { payload: { event } }
				} = coeffects;

				console.log('Dragstart - properties:', properties);

				// Get data either from getData function or directly from properties
				let data;
				if (getData && typeof getData === 'function') {
					data = getData(coeffects);
				} else {
					// Fallback: use cardData from properties
					data = {
						cardId: properties.cardData?.cardId || '',
						lane: properties.cardData?.laneId || '', // Use 'lane' to match action handler
						header: properties.cardData?.header || '',
						content: properties.cardData?.content || '',
						footer: properties.cardData?.footer || ''
					};
				}

				event.dataTransfer.effectAllowed = 'move';
				event.dataTransfer.setData('application/json', JSON.stringify(data));

				// Add visual feedback
				event.target.classList.add('dragging');
				
				console.log('Drag started with data:', data);
			}
		},
		{
			events: ['dragend'],
			effect({ action: { payload: { event } } }) {
				// Remove visual feedback
				event.target.classList.remove('dragging');
				console.log('Drag ended');
			}
		}
	]
};