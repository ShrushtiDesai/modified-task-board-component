import {createCustomElement} from '@servicenow/ui-core';
import snabbdom from '@servicenow/ui-renderer-snabbdom';
import '../card';
import styles from './lane.scss';
import { dropBehavior, DROPPED } from '../behaviors/dragDropBehaviors';
import { CARD_DROPPED } from '../constants';

const view = (state) => {
	const {
		properties: {title, cards, laneId}
	} = state;
	
	return (
		<div className="lane">
			<div className="lane-header">
				<h3>{title}</h3>
				<span className="card-count">{cards.length}</span>
			</div>
			<div className="lane-content">
				{cards && cards.length > 0 ? (
					cards.map((card, index) => (
						<card-component
							key={card.cardId || index}
							background-color={card.backgroundColor || 'white'}
							card-data={{
								cardId: card.cardId,
								header: card.header,
								content: card.content,
								footer: card.footer,
								laneId: laneId
							}}
						/>
					))
				) : (
					<div className="empty-lane">
						<p>Drop cards here</p>
					</div>
				)}
			</div>
		</div>
	);
};

createCustomElement('example-lane', {
	renderer: {type: snabbdom},
	view,
	properties: {
		laneId: {
			default: '1',
			schema: {
				type: 'string'
			}
		},
		title: {
			default: 'Lane Title',
			schema: {
				type: 'string'
			}
		},
		cards: {
			default: [],
			schema: {
				type: 'array',
				items: {
					type: 'object',
					properties: {
						cardId: { type: 'string' },
						header: { type: 'string' },
						content: { type: 'string' },
						footer: { type: 'string' },
						lane: { type: 'string' },
						backgroundColor: { type: 'string' }
					}
				}
			}
		}
	},
	styles,
	behaviors: [{behavior: dropBehavior}],
	actionHandlers: {
		[DROPPED]({
			properties: {laneId},
			dispatch,
			action: {
				payload
			}
		}) {
			console.log('Lane DROPPED - received payload:', payload);
			console.log('Lane DROPPED - target laneId:', laneId);
			
			const nextCard = {...payload, lane: laneId};
			
			console.log('Lane DROPPED - dispatching CARD_DROPPED:', nextCard);
			
			dispatch(CARD_DROPPED, nextCard);
		}
	},
	dispatches: {
		[CARD_DROPPED]: {
			description: 'Fired when a card is dropped into this lane',
			schema: {
				type: 'object',
				properties: {
					cardId: { type: 'string' },
					lane: { type: 'string' },
					header: { type: 'string' },
					content: { type: 'string' },
					footer: { type: 'string' }
				}
			}
		}
	}
});