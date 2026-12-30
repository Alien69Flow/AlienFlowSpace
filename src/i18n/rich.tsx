import React from 'react';

/**
 * Render basic emphasis in translated copy:
 * `**text**` uses the primary class, `~~text~~` the secondary class.
 */
export function richText(
  text: string,
  primaryClass: string,
  secondaryClass: string = primaryClass,
): React.ReactNode {
  const token = /(\*\*[^*]+\*\*|~~[^~]+~~)/g;
  return text
    .split(token)
    .filter((part) => part !== '')
    .map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={index} className={primaryClass}>
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('~~') && part.endsWith('~~')) {
        return (
          <strong key={index} className={secondaryClass}>
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <React.Fragment key={index}>{part}</React.Fragment>;
    });
}

/** Render copy that contains an `{email}` placeholder. */
export function richEmail(
  text: string,
  email: string,
  primaryClass = '',
  secondaryClass = primaryClass,
): React.ReactNode {
  return text.split('{email}').flatMap((part, index) => {
    const nodes: React.ReactNode[] = [];
    if (index > 0) {
      nodes.push(
        <span key={`email-${index}`} className="text-foreground">
          {email}
        </span>,
      );
    }
    nodes.push(
      <React.Fragment key={`text-${index}`}>
        {richText(part, primaryClass, secondaryClass)}
      </React.Fragment>,
    );
    return nodes;
  });
}
