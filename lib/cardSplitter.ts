import { JSDOM } from 'jsdom';

export interface SplitCard {
  title: string;
  html: string;
  text: string;
  order_index: number;
}

/**
 * Split HTML content into cards based on h2 boundaries.
 * Each card starts at an h2 and ends before the next h2.
 */
export function splitIntoCards(html: string): SplitCard[] {
  const dom = new JSDOM(`<div id="root">${html}</div>`);
  const document = dom.window.document;
  const root = document.getElementById('root');
  
  if (!root) {
    return [];
  }

  const cards: SplitCard[] = [];
  let currentCard: { title: string; elements: Element[] } | null = null;
  let orderIndex = 0;

  // Iterate through all child elements
  const children = Array.from(root.children);
  
  for (const child of children) {
    if (child.tagName.toLowerCase() === 'h2') {
      // Save the previous card if it exists
      if (currentCard && currentCard.elements.length > 0) {
        const cardHtml = currentCard.elements.map(el => el.outerHTML).join('');
        const cardText = currentCard.elements.map(el => el.textContent || '').join(' ').trim();
        
        cards.push({
          title: currentCard.title,
          html: `<h2>${currentCard.title}</h2>${cardHtml}`,
          text: `${currentCard.title} ${cardText}`,
          order_index: orderIndex++,
        });
      }
      
      // Start a new card
      currentCard = {
        title: child.textContent?.trim() || `Untitled Card ${orderIndex + 1}`,
        elements: [],
      };
    } else if (currentCard) {
      // Add element to current card
      currentCard.elements.push(child);
    } else {
      // Content before the first h2 - create an intro card if substantial
      if (child.textContent?.trim()) {
        if (!currentCard) {
          currentCard = {
            title: 'Introduction',
            elements: [child],
          };
        }
      }
    }
  }

  // Don't forget the last card
  if (currentCard && currentCard.elements.length > 0) {
    const cardHtml = currentCard.elements.map(el => el.outerHTML).join('');
    const cardText = currentCard.elements.map(el => el.textContent || '').join(' ').trim();
    
    cards.push({
      title: currentCard.title,
      html: `<h2>${currentCard.title}</h2>${cardHtml}`,
      text: `${currentCard.title} ${cardText}`,
      order_index: orderIndex,
    });
  }

  // If no h2 tags found, treat entire document as one card
  if (cards.length === 0 && html.trim()) {
    const textContent = root.textContent?.trim() || '';
    cards.push({
      title: 'Document Content',
      html: html,
      text: textContent,
      order_index: 0,
    });
  }

  return cards;
}
