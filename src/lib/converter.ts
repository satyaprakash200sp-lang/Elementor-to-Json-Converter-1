import { v4 as uuidv4 } from 'uuid';

const generateId = () => uuidv4().substring(0, 7);

export const convertHtmlToElementor = (html: string, css: string = '') => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const body = doc.body;

  const processNode = (node: ChildNode): any => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent?.trim();
      if (!text) return null;
      return {
        id: generateId(),
        elType: 'widget',
        widgetType: 'text-editor',
        settings: {
          editor: text,
        },
        elements: [],
      };
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return null;
    const el = node as HTMLElement;
    const tagName = el.tagName.toLowerCase();

    // Basic style extraction
    const styles = el.style;
    const settings: any = {};
    
    if (styles.backgroundColor) settings.background_color = styles.backgroundColor;
    if (styles.color) settings.text_color = styles.color;
    if (styles.textAlign) settings.align = styles.textAlign;
    if (styles.fontSize) settings.typography_font_size = { size: parseFloat(styles.fontSize), unit: 'px' };
    if (styles.padding) settings.padding = { unit: 'px', top: parseFloat(styles.padding), right: parseFloat(styles.padding), bottom: parseFloat(styles.padding), left: parseFloat(styles.padding), isLinked: true };
    if (styles.margin) settings.margin = { unit: 'px', top: parseFloat(styles.margin), right: parseFloat(styles.margin), bottom: parseFloat(styles.margin), left: parseFloat(styles.margin), isLinked: true };

    let elType = 'widget';
    let widgetType = '';

    if (tagName === 'div' || tagName === 'section' || tagName === 'header' || tagName === 'footer' || tagName === 'main' || tagName === 'article') {
      elType = 'container';
      widgetType = '';
    } else if (tagName.match(/^h[1-6]$/)) {
      widgetType = 'heading';
      settings.title = el.innerHTML;
      settings.header_size = tagName;
    } else if (tagName === 'p' || tagName === 'span' || tagName === 'strong' || tagName === 'em' || tagName === 'b' || tagName === 'i') {
      widgetType = 'text-editor';
      settings.editor = el.outerHTML;
    } else if (tagName === 'img') {
      widgetType = 'image';
      settings.image = { url: (el as HTMLImageElement).src };
    } else if (tagName === 'a') {
      widgetType = 'button';
      settings.text = el.textContent;
      settings.link = { url: (el as HTMLAnchorElement).href };
    } else if (tagName === 'ul' || tagName === 'ol') {
      widgetType = 'icon-list';
      settings.icon_list = Array.from(el.children).map(li => ({ text: li.innerHTML }));
    } else {
      // Fallback for unknown tags, wrap in container or text-editor
      if (el.children.length > 0) {
        elType = 'container';
        widgetType = '';
      } else {
        widgetType = 'text-editor';
        settings.editor = el.outerHTML;
      }
    }

    const elementorNode: any = {
      id: generateId(),
      elType,
      settings,
      elements: [],
    };

    if (widgetType) {
      elementorNode.widgetType = widgetType;
    }

    // Only process children if it's a container, otherwise innerHTML is already captured
    if (elType === 'container') {
      Array.from(el.childNodes).forEach(child => {
        const processed = processNode(child);
        if (processed) {
          elementorNode.elements.push(processed);
        }
      });
    }

    return elementorNode;
  };

  const elements: any[] = [];
  Array.from(body.childNodes).forEach(child => {
    const processed = processNode(child);
    if (processed) {
      elements.push(processed);
    }
  });

  return {
    version: "0.4",
    title: "Converted Template",
    type: "container",
    content: elements,
  };
};
