// Imports a dependency used by this module.
import { type JSX } from "react";

// Defines the Card helper or entry point.
export function Card({
  // Adds the next value or expression to the surrounding configuration.
  className,
  // Adds the next value or expression to the surrounding configuration.
  title,
  // Adds the next value or expression to the surrounding configuration.
  children,
  // Adds the next value or expression to the surrounding configuration.
  href,
// Adds the next value or expression to the surrounding configuration.
}: {
  // Adds the next value or expression to the surrounding configuration.
  className?: string;
  // Sets the title property in the surrounding object or type.
  title: string;
  // Sets the children property in the surrounding object or type.
  children: React.ReactNode;
  // Sets the href property in the surrounding object or type.
  href: string;
// Adds the next value or expression to the surrounding configuration.
}): JSX.Element {
// Renders a tracked anchor with caller styling, safe new-tab attributes, a title and arrow, and child content.
  return (
    <a
      className={className}
      href={`${href}?utm_source=create-turbo&utm_medium=basic&utm_campaign=create-turbo"`}
      rel="noopener noreferrer"
      target="_blank"
    >
      <h2>
        {title} <span>-&gt;</span>
      </h2>
      <p>{children}</p>
    </a>
  );
// Closes the current block, expression, or collection.
}
