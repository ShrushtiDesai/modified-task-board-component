import { createCustomElement } from "@servicenow/ui-core";
import snabbdom from "@servicenow/ui-renderer-snabbdom";
import styles from "./card.scss";
import "@servicenow/now-card";
import { dragBehavior } from "../behaviors/dragDropBehaviors";

const view = (state, { updateState, dispatch }) => {
	const { properties, isClicked } = state;
	const { backgroundColor, cardData } = properties;

	const cardHeader = (cardData && cardData.header) || "Default Header";
	const cardContent = (cardData && cardData.content) || "No content";
	const cardFooter = (cardData && cardData.footer) || "No footer";

	console.log("Background Color:", backgroundColor);
	console.log("Is Clicked:", isClicked);

	const handleCardClick = () => {
		console.log('Card clicked');
		
		updateState({
			isClicked: !isClicked
		});

		dispatch('CARD_CLICKED', {
			cardId: cardData.cardId,
			isClicked: !isClicked,
			cardData: cardData
		});
	};

	const headingObject = {
		label: cardHeader,
		size: "md",
		lines: 1,
	};

	const currentColor = isClicked ? "grey" : backgroundColor;

	return (
		<div
			className="card-wrapper"
			style={{ backgroundColor: currentColor }}
			on-click={handleCardClick}
		>
			<now-card>
				<now-card-header heading={headingObject}></now-card-header>
				<now-card-divider />
				<div style={{ backgroundColor: currentColor }}>
					<p>{cardContent}</p>
					<now-card-footer>
						{cardFooter}
					</now-card-footer>
				</div>
			</now-card>
		</div>
	);
};

createCustomElement("card-component", {
	renderer: { type: snabbdom },
	view,
	initialState: {
		isClicked: false,
	},
	properties: {
		/**
		 * Background color for the cards
		 * @type {('red'|'green'|'yellow'|'blue'|'white'|'black')}
		 * @uib.label Background Color
		 * @uib.description Apply a background color to the cards
		 * @uib.typeMetadata.choices [{"label": "Red", "value": "red"}, {"label": "Green", "value": "green"}, {"label": "Yellow", "value": "yellow"}, {"label": "Blue", "value": "blue"}, {"label": "White", "value": "white"}, {"label": "Black", "value": "black"}]
		 */
		backgroundColor: {
			default: "white",
			schema: {
				type: "string",
				enum: ["red", "green", "yellow", "blue", "white", "black"],
			},
		},
		lanes: {},
		cardData: {
			default: {
				cardId: '1',
				header: "Card Header 1",
				content: "Card Content 1",
				footer: "Card Footer 1",
				laneId: '1'
			},
			schema: {
				type: "object",
				properties: {
					cardId: {
						type: "string",
					},
					header: {
						type: "string",
					},
					content: {
						type: "string",
					},
					footer: {
						type: "string",
					},
					laneId: {
						type: "string",
					}
				},
			},
		},
	},
	styles,
	dispatches: {
		'CARD_CLICKED': {
			description: 'Dispatched when a card is clicked',
			schema: {
				type: 'object',
				properties: {
					cardId: { type: 'string' },
					isClicked: { type: 'boolean' },
					cardData: { type: 'object' }
				}
			}
		}
	},
behaviors: [
    {
        behavior: dragBehavior,
        options: {
            getData({ properties }) {
                console.log('Card getData - properties:', properties);
                return {
                    cardId: properties.cardData?.cardId || '',
                    lane: properties.cardData?.laneId || '', // FIXED: Use 'lane' key
                    header: properties.cardData?.header || '',
                    content: properties.cardData?.content || '',
                    footer: properties.cardData?.footer || ''
                };
            }
        }
    }
],
});